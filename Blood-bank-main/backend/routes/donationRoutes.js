/**
 * routes/donationRoutes.js
 */
const express = require('express');
const router  = express.Router();
const {
  getAllDonations,
  getDonation,
  createDonation,
  updateScreening,
  getDonationsByDonor
} = require('../controllers/donationController');
const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/',                  protect, authorize('admin', 'staff'), getAllDonations);
router.get('/donor/:donorId',    protect, getDonationsByDonor);
router.get('/:id',               protect, authorize('admin', 'staff'), getDonation);
router.post('/',                 protect, authorize('admin', 'staff'), createDonation);
router.put('/:id/screening',     protect, authorize('admin', 'staff'), updateScreening);

module.exports = router;
