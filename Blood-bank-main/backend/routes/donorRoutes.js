/**
 * routes/donorRoutes.js
 */
const express = require('express');
const router  = express.Router();
const {
  getAllDonors,
  getDonor,
  getMyDonorProfile,
  updateMyDonorProfile,
  createDonor,
  updateDonor,
  deleteDonor,
  searchByBloodGroup
} = require('../controllers/donorController');
const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { donorValidation } = require('../utils/validators');

// Public search (used by emergency blood finder)
router.get('/search/bloodgroup', searchByBloodGroup);
router.get('/me', protect, getMyDonorProfile);
router.put('/me', protect, updateMyDonorProfile);

router.get   ('/',    protect, authorize('admin'), getAllDonors);
router.get   ('/:id', protect, authorize('admin'), getDonor);
router.post  ('/',    protect, authorize('admin'), donorValidation, createDonor);
router.put   ('/:id', protect, authorize('admin'), updateDonor);
router.delete('/:id', protect, authorize('admin'), deleteDonor);

module.exports = router;
