/**
 * routes/requestRoutes.js
 */
const express = require('express');
const router  = express.Router();
const {
  createRequest,
  getAllRequests,
  getRequest,
  updateRequestStatus,
  issueBlood,
  getAllIssues
} = require('../controllers/requestController');
const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', createRequest); // Public or semi-public
router.get ('/', protect, authorize('admin', 'staff'), getAllRequests);
router.get ('/issues/all', protect, authorize('admin', 'staff'), getAllIssues);
router.get ('/:id', protect, authorize('admin', 'staff'), getRequest);
router.put ('/:id/status', protect, authorize('admin', 'staff'), updateRequestStatus);
router.post('/:id/issue',  protect, authorize('admin', 'staff'), issueBlood);

module.exports = router;
