/**
 * controllers/donationController.js — Blood donation recording & screening
 */
const Donation   = require('../models/Donation');
const Donor      = require('../models/Donor');
const BloodStock = require('../models/BloodStock');

// ── GET /api/donations ───────────────────────────────────────────────────────
exports.getAllDonations = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = {};
    if (status) query.screeningStatus = status;

    const [donations, total] = await Promise.all([
      Donation.find(query)
        .populate('donorId', 'name bloodGroup phone')
        .populate('staffId', 'name')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      Donation.countDocuments(query)
    ]);

    res.json({ success: true, count: donations.length, total, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/donations/:id ───────────────────────────────────────────────────
exports.getDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donorId', 'name bloodGroup phone')
      .populate('staffId', 'name');
    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found' });
    res.json({ success: true, donation });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── POST /api/donations ──────────────────────────────────────────────────────
exports.createDonation = async (req, res) => {
  try {
    const { donorId, units, screening, donationDate, notes } = req.body;

    // Donor existence check
    const donor = await Donor.findById(donorId);
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found' });

    // Inline 90-day eligibility check
    let isEligible = true;
    let reason = 'Eligible to donate';
    if (donor.lastDonationDate) {
      const diff = Date.now() - new Date(donor.lastDonationDate).getTime();
      const days = diff / (1000 * 60 * 60 * 24);
      if (days < 90) {
        isEligible = false;
        reason = `Recent donation (${Math.floor(days)} days ago). Please wait 90 days.`;
      }
    }
    if (isEligible && donor.diseases && donor.diseases.length > 0) {
      isEligible = false;
      reason = 'Medical history precludes donation: ' + donor.diseases.join(', ');
    }
    
    if (!isEligible) {
      return res.status(400).json({ success: false, message: reason });
    }

    // Determine screening pass/fail (true means the pathogen WAS detected — fail)
    const screeningFailed = screening && Object.values(screening).some(v => v === true);
    const screeningStatus = screeningFailed ? 'Failed' : 'Passed';

    const donation = await Donation.create({
      donorId,
      bloodGroup: donor.bloodGroup,
      units,
      donationDate,
      screening,
      screeningStatus,
      staffId: req.user.id,
      notes
    });

    // Inline donor update logic
    donor.lastDonationDate = donationDate || new Date();
    donor.totalDonations += 1;
    // After a donation, the donor is ineligible for 90 days
    donor.isEligible = false;
    donor.eligibilityReason = 'Recent donation (within 3 months)';
    await donor.save();

    // Inline stock update
    if (screeningStatus === 'Passed') {
      const stock = await BloodStock.findOne({ bloodGroup: donor.bloodGroup });
      if (stock) {
        stock.unitsAvailable += units;
        await stock.save();
      } else {
        await BloodStock.create({ bloodGroup: donor.bloodGroup, unitsAvailable: units });
      }
    }

    res.status(201).json({ success: true, donation });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── PUT /api/donations/:id/screening — update screening result ───────────────
exports.updateScreening = async (req, res) => {
  try {
    const { screening } = req.body;
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found' });

    const screeningFailed  = Object.values(screening).some(v => v === true);
    const newStatus        = screeningFailed ? 'Failed' : 'Passed';
    const oldStatus        = donation.screeningStatus;

    donation.screening       = screening;
    donation.screeningStatus = newStatus;
    await donation.save();

    // Inline stock adjustment
    if (oldStatus !== 'Passed' && newStatus === 'Passed') {
      const stock = await BloodStock.findOne({ bloodGroup: donation.bloodGroup });
      if (stock) {
        stock.unitsAvailable += donation.units;
        await stock.save();
      } else {
        await BloodStock.create({ bloodGroup: donation.bloodGroup, unitsAvailable: donation.units });
      }
    } else if (oldStatus === 'Passed' && newStatus === 'Failed') {
      const stock = await BloodStock.findOne({ bloodGroup: donation.bloodGroup });
      if (stock) {
        stock.unitsAvailable -= donation.units;
        await stock.save();
      }
    }
    res.json({ success: true, donation });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/donations/donor/:donorId ────────────────────────────────────────
exports.getDonationsByDonor = async (req, res) => {
  try {
    const donations = await Donation.find({ donorId: req.params.donorId })
      .sort({ donationDate: -1 });
    res.json({ success: true, count: donations.length, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
