/**
 * routes/reportRoutes.js
 */
const express = require('express');
const router  = express.Router();
const {
  getPublicStats,
  getStats,
  getDashboardStats,
  getBloodDistribution,
  getMonthlyDonations,
  getBloodUsage,
  getFullReport
} = require('../controllers/reportController');
const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/public-stats',       getPublicStats);
router.get('/stats',              getStats);
router.get('/dashboard',          protect, authorize('admin', 'staff'), getDashboardStats);
router.get('/blood-distribution', protect, authorize('admin', 'staff'), getBloodDistribution);
router.get('/monthly-donations',  protect, authorize('admin', 'staff'), getMonthlyDonations);
router.get('/blood-usage',        protect, authorize('admin', 'staff'), getBloodUsage);
router.get('/full',               protect, authorize('admin', 'staff'), getFullReport);

module.exports = router;
