/**
 * controllers/stockController.js — Blood inventory management
 */
const BloodStock = require('../models/BloodStock');

// ── GET /api/stock ───────────────────────────────────────────────────────────
exports.getAllStock = async (_req, res) => {
  try {
    const stock = await BloodStock.find().sort({ bloodGroup: 1 });
    res.json({ success: true, stock });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── GET /api/stock/:bloodGroup ───────────────────────────────────────────────
exports.getStockByGroup = async (req, res) => {
  try {
    const stock = await BloodStock.findOne({ bloodGroup: req.params.bloodGroup });
    if (!stock) return res.status(404).json({ success: false, message: 'Blood group not found' });
    res.json({ success: true, stock });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── PUT /api/stock/:bloodGroup ───────────────────────────────────────────────
exports.updateStock = async (req, res) => {
  try {
    const stock = await BloodStock.findOneAndUpdate(
      { bloodGroup: req.params.bloodGroup },
      { ...req.body, lastUpdated: new Date() },
      { new: true, runValidators: true }
    );
    if (!stock) return res.status(404).json({ success: false, message: 'Blood group not found' });
    res.json({ success: true, stock });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/stock/alerts/low — groups with < 10 units ──────────────────────
exports.getLowStockAlerts = async (_req, res) => {
  try {
    const lowStock = await BloodStock.find({ unitsAvailable: { $lt: 10 } });
    res.json({ success: true, count: lowStock.length, lowStock });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
