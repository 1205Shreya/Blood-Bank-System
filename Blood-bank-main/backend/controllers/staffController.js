/**
 * controllers/staffController.js — Login, dashboard data fetching
 */
const jwt              = require('jsonwebtoken');
const Staff            = require('../models/Staff');
const Donor            = require('../models/Donor');
const BloodRequest     = require('../models/BloodRequest');
const BloodStock       = require('../models/BloodStock');
const Donation         = require('../models/Donation');

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// ── POST /api/staff/register ──────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Check if staff already exists
    const existingStaff = await Staff.findOne({ email });
    if (existingStaff) {
      return res.status(400).json({ success: false, message: 'Staff with this email already registered' });
    }

    // Create new staff
    const staff = await Staff.create({ name, email, password });

    const token = signToken(staff._id, 'staff');

    res.status(201).json({
      success: true,
      message: 'Staff registered successfully',
      token,
      user: { id: staff._id, name: staff.name, email: staff.email, role: 'staff' }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── POST /api/staff/login ────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    // Check staff collection
    const staff = await Staff.findOne({ email }).select('+password');
    if (!staff) {
      return res.status(401).json({ success: false, message: 'Staff not registered. Please register first.' });
    }
    
    if (!(await staff.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = signToken(staff._id, 'staff');

    res.json({
      success: true,
      token,
      user: { id: staff._id, name: staff.name, email: staff.email, role: 'staff' }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/staff/dashboard ──────────────────────────────────────────────────
exports.getDashboardData = async (req, res) => {
  try {
    const [
      totalDonors,
      activeDonors,
      pendingRequests,
      stock,
      recentRequests,
      donors
    ] = await Promise.all([
      Donor.countDocuments(),
      Donor.countDocuments({ isEligible: true }),
      BloodRequest.countDocuments({ status: 'Pending' }),
      BloodStock.find().sort({ bloodGroup: 1 }),
      BloodRequest.find().sort({ requestDate: -1 }).limit(5),
      Donor.find().sort({ createdAt: -1 }).limit(5)
    ]);

    const stats = {
      totalDonors,
      activeDonors,
      pendingRequests,
      totalUnits: stock.reduce((sum, s) => sum + s.unitsAvailable, 0)
    };

    res.json({ success: true, stats, recentRequests, donors, stock });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── PUT /api/staff/requests/:id/status ──────────────────────────────────────
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const request = await BloodRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
