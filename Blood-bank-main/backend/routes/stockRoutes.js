/**
 * routes/stockRoutes.js
 */
const express = require('express');
const router  = express.Router();
const {
  getAllStock,
  getStockByGroup,
  updateStock,
  getLowStockAlerts
} = require('../controllers/stockController');
const { protect }   = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Public — used by Emergency Blood Finder
router.get('/', getAllStock);

router.get('/alerts/low', protect, authorize('admin', 'staff'), getLowStockAlerts);
router.get('/:bloodGroup', getStockByGroup);
router.put('/:bloodGroup', protect, authorize('admin'), updateStock);

module.exports = router;
