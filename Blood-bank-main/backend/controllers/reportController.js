/**
 * controllers/reportController.js — Analytics & reporting endpoints
 */
const Donation     = require('../models/Donation');
const BloodStock   = require('../models/BloodStock');
const BloodIssue   = require('../models/BloodIssue');
const Donor        = require('../models/Donor');

// ── GET /api/stats ──────────────────────────────────────────────────────────
// Public lightweight stats used by frontend About/Dashboard module
exports.getStats = async (_req, res) => {
  try {
    const [totalDonors, stockAgg, groupsCount] = await Promise.all([
      Donor.countDocuments(),
      BloodStock.aggregate([{ $group: { _id: null, total: { $sum: '$unitsAvailable' } } }]),
      // count distinct blood groups that currently have at least one unit available
      BloodStock.countDocuments({ unitsAvailable: { $gt: 0 } })
    ]);

    const totalUnits = stockAgg.length > 0 ? stockAgg[0].total : 0;
    // Simple livesSaved derivation: 1 unit = 1 life
    const livesSaved = totalUnits;

    return res.json({
      success: true,
      totalDonors,
      totalUnits,
      livesSaved,
      bloodGroupsSupported: groupsCount
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/reports/public-stats (public homepage stats) ───────────────────
exports.getPublicStats = async (_req, res) => {
  try {
    const [totalDonors, totalDonations, stockAgg] = await Promise.all([
      Donor.countDocuments(),
      Donation.countDocuments({ screeningStatus: 'Passed' }),
      BloodStock.aggregate([{ $group: { _id: null, total: { $sum: '$unitsAvailable' } } }])
    ]);

    const totalUnits = stockAgg.length > 0 ? stockAgg[0].total : 0;
    const livesSaved = Math.floor(totalDonations * 2.7);

    res.json({ success: true, stats: { totalDonors, totalUnits, livesSaved } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/reports/dashboard ───────────────────────────────────────────────
exports.getDashboardStats = async (_req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalDonors,
      totalDonations,
      issuedToday,
      stockAgg,
      lowStockCount,
      pendingRequests,
      activeDonors,
      totalIssued
    ] = await Promise.all([
      Donor.countDocuments(),
      Donation.countDocuments({ screeningStatus: 'Passed' }),
      BloodIssue.countDocuments({ issueDate: { $gte: today } }),
      BloodStock.aggregate([{ $group: { _id: null, total: { $sum: '$unitsAvailable' } } }]),
      BloodStock.countDocuments({ unitsAvailable: { $lt: 10 } }),
      require('../models/BloodRequest').countDocuments({ status: 'Pending' }),
      Donor.countDocuments({ isEligible: true }),
      BloodIssue.countDocuments()
    ]);

    const totalUnits  = stockAgg.length > 0 ? stockAgg[0].total : 0;
    const livesSaved  = Math.floor(totalDonations * 2.7);

    res.json({
      success: true,
      stats: { 
        totalDonors, 
        totalDonations, 
        issuedToday, 
        totalUnits, 
        lowStockCount, 
        livesSaved, 
        activeDonors,
        totalIssued,
        pendingRequests
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/reports/blood-distribution ─────────────────────────────────────
exports.getBloodDistribution = async (_req, res) => {
  try {
    const distribution = await BloodStock.find({}, 'bloodGroup unitsAvailable');
    res.json({ success: true, distribution });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── GET /api/reports/monthly-donations?year=2026 ────────────────────────────
exports.getMonthlyDonations = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const monthly = await Donation.aggregate([
      {
        $match: {
          donationDate  : { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) },
          screeningStatus: 'Passed'
        }
      },
      {
        $group: {
          _id  : { $month: '$donationDate' },
          count: { $sum: 1 },
          units: { $sum: '$units' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, monthly });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── GET /api/reports/blood-usage ─────────────────────────────────────────────
exports.getBloodUsage = async (_req, res) => {
  try {
    const usage = await BloodIssue.aggregate([
      {
        $group: {
          _id        : '$bloodGroup',
          totalIssued: { $sum: '$unitsIssued' },
          count      : { $sum: 1 }
        }
      },
      { $sort: { totalIssued: -1 } }
    ]);
    res.json({ success: true, usage });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── GET /api/reports/full ─────────────────────────────────────────────────────
exports.getFullReport = async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.$gte = new Date(startDate);
      dateFilter.$lte = new Date(endDate);
    }

    const data = {};

    if (!type || type === 'donations') {
      const q = dateFilter.$gte ? { donationDate: dateFilter } : {};
      data.donations = await Donation.find(q)
        .populate('donorId', 'name bloodGroup').sort({ donationDate: -1 });
    }
    if (!type || type === 'stock') {
      data.stock = await BloodStock.find();
    }
    if (!type || type === 'issued') {
      const q = dateFilter.$gte ? { issueDate: dateFilter } : {};
      data.issued = await BloodIssue.find(q).sort({ issueDate: -1 });
    }

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
