/**
 * routes/staffRoutes.js — Staff login, dashboard and requests
 */
const express = require('express');
const router  = express.Router();
const { register, login, getDashboardData, updateRequestStatus } = require('../controllers/staffController');
const { protect }    = require('../middleware/authMiddleware');
const { authorize }  = require('../middleware/roleMiddleware');

// Public routes
router.post('/login',    login);
router.post('/register', register);

// Protected routes (Only staff and admin can access dashboard and update status)
router.get ('/dashboard',            protect, authorize('staff', 'admin'), getDashboardData);
router.put ('/requests/:id/status', protect, authorize('staff', 'admin'), updateRequestStatus);

module.exports = router;
