/**
 * controllers/requestController.js
 */
const BloodRequest = require('../models/BloodRequest');
const BloodStock   = require('../models/BloodStock');
const BloodIssue   = require('../models/BloodIssue');

// ── POST /api/requests ───────────────────────────────────────────────────────
exports.createRequest = async (req, res) => {
  try {
    const request = await BloodRequest.create(req.body);
    res.status(201).json({ success: true, request });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Bad request', error: err.message });
  }
};

// ── GET /api/requests ────────────────────────────────────────────────────────
exports.getAllRequests = async (req, res) => {
  try {
    const { status, limit = 100 } = req.query;
    const query = status ? { status } : {};
    const requests = await BloodRequest.find(query).sort({ requestDate: -1 }).limit(parseInt(limit));
    res.json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── GET /api/requests/:id ────────────────────────────────────────────────────
exports.getRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ── PUT /api/requests/:id/status ──────────────────────────────────────────────
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const oldStatus = request.status;

    // Logic for Stock Deduction on Approval
    if (status === 'Approved' && oldStatus !== 'Approved' && oldStatus !== 'Issued') {
      const stock = await BloodStock.findOne({ bloodGroup: request.bloodGroup });
      if (!stock || stock.unitsAvailable < request.unitsRequired) {
        return res.status(400).json({ success: false, message: 'Insufficient stock to approve this request' });
      }
      stock.unitsAvailable -= request.unitsRequired;
      await stock.save();
    }

    // Logic for Stock Restoration if an Approved request is later Rejected
    if (status === 'Rejected' && oldStatus === 'Approved') {
      const stock = await BloodStock.findOne({ bloodGroup: request.bloodGroup });
      if (stock) {
        stock.unitsAvailable += request.unitsRequired;
        await stock.save();
      }
    }

    request.status = status;
    await request.save();
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── POST /api/requests/:id/issue ──────────────────────────────────────────────
exports.issueBlood = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    
    // Status Issued is also acceptable if we want to allow re-issuing (unlikely but safe)
    if (request.status !== 'Approved') 
      return res.status(400).json({ success: false, message: 'Only approved requests can be issued' });

    // Stock deduction now happens at Approval stage.
    // We just create the issue record and update status.

    // Create BloodIssue record
    await BloodIssue.create({
      requestId: request._id,
      patientName: request.patientName,
      hospitalName: request.hospitalName,
      bloodGroup: request.bloodGroup,
      unitsIssued: request.unitsRequired,
      issuedBy: req.user.id,
      notes: `Issued against request ${request._id}`
    });

    // Update request status
    request.status = 'Issued';
    await request.save();

    res.json({ success: true, message: 'Blood issued successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ── GET /api/requests/issues/all ──────────────────────────────────────────────
exports.getAllIssues = async (req, res) => {
  try {
    const issues = await BloodIssue.find()
      .populate('requestId')
      .populate('issuedBy', 'name')
      .sort({ issueDate: -1 });
    res.json({ success: true, count: issues.length, issues });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
