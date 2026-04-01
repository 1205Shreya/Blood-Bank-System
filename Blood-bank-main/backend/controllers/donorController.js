/**
 * controllers/donorController.js — CRUD + search for blood donors
 */
const { validationResult } = require('express-validator');
const Donor = require('../models/Donor');
const BloodStock = require('../models/BloodStock');
 Elisa: 

// ── GET /api/donors/me ───────────────────────────────────────────────────────
exports.getMyDonorProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({ userId: req.user.id });
    if (!donor) return res.status(404).json({ success: false, message: 'Donor profile not found' });
    res.json({ success: true, donor });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── PUT /api/donors/me ───────────────────────────────────────────────────────
exports.updateMyDonorProfile = async (req, res) => {
  try {
    const allowed = ['name', 'gender', 'age', 'phone', 'address'];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const donor = await Donor.findOneAndUpdate(
      { userId: req.user.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!donor) return res.status(404).json({ success: false, message: 'Donor profile not found' });
    res.json({ success: true, donor });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/donors ──────────────────────────────────────────────────────────
exports.getAllDonors = async (req, res) => {
  try {
    const { bloodGroup, search, userId, page = 1, limit = 20 } = req.query;
    const query = {};
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (userId) query.userId = userId;
    if (search) {
      query.$or = [
        { name  : { $regex: search, $options: 'i' } },
        { phone : { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }

    const [donors, total] = await Promise.all([
      Donor.find(query).sort({ createdAt: -1 })
        .skip((page - 1) * limit).limit(parseInt(limit)),
      Donor.countDocuments(query)
    ]);

    res.json({ success: true, count: donors.length, total, donors });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/donors/:id ──────────────────────────────────────────────────────
exports.getDonor = async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found' });
    res.json({ success: true, donor });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── POST /api/donors ─────────────────────────────────────────────────────────
exports.createDonor = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });

    const donor = await Donor.create(req.body);

    res.status(201).json({ success: true, donor });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── PUT /api/donors/:id ──────────────────────────────────────────────────────
exports.updateDonor = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, {
      new           : true,
      runValidators : true
    });
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found' });
    res.json({ success: true, donor });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── DELETE /api/donors/:id ───────────────────────────────────────────────────
exports.deleteDonor = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndDelete(req.params.id);
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found' });
    res.json({ success: true, message: 'Donor deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── GET /api/donors/search/bloodgroup?bloodGroup=A+ ──────────────────────────
exports.searchByBloodGroup = async (req, res) => {
  try {
    const { bloodGroup } = req.query;
    if (!bloodGroup)
      return res.status(400).json({ success: false, message: 'bloodGroup query param required' });

    const donors = await Donor.find({ bloodGroup, isEligible: true });
    res.json({ success: true, count: donors.length, donors });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
