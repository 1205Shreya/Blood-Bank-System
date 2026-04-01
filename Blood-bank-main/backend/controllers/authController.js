/**
 * controllers/authController.js — Register, login, profile
 */
const jwt              = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User             = require('../models/User');
const Donor            = require('../models/Donor');
const BloodStock       = require('../models/BloodStock');

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// ── POST /api/auth/register ──────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });

    const {
      name,
      email,
      password,
      role,
      bloodGroup,
      gender,
      age,
      phone,
      address,
      diseases = []
    } = req.body;

    // Inline eligibility logic
    let isEligible = true;
    let eligibilityReason = 'Eligible to donate';
    if (diseases && diseases.length > 0) {
      isEligible = false;
      eligibilityReason = 'Medical history: ' + diseases.join(', ');
    }

    // Only existing admins can create admin accounts
    const safeRole = role === 'admin' ? 'donor' : (role || 'donor');

    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const user  = await User.create({ name, email, password, role: safeRole });

    if (safeRole === 'donor') {
      // Register page submits donor profile fields; create profile atomically with user.
      try {
        await Donor.create({
          userId: user._id,
          name,
          bloodGroup,
          gender,
          age,
          phone,
          address,
          diseases,
          isEligible,
          eligibilityReason
        });
      } catch (donorErr) {
        await User.findByIdAndDelete(user._id);
        return res.status(400).json({
          success: false,
          message: donorErr.message || 'Invalid donor profile information'
        });
      }
    }
    const token = signToken(user._id, user.role);

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const token = signToken(user._id, user.role);

    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── GET /api/auth/users  (admin only) ────────────────────────────────────────
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── POST /api/auth/create-staff  (admin only) ────────────────────────────────
// Note: staff role removed — admin creates other users via admin tooling.
