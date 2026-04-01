/**
 * routes/authRoutes.js
 */
const express = require('express');
const router  = express.Router();
const { register, login, getMe, getAllUsers } = require('../controllers/authController');
const { protect }    = require('../middleware/authMiddleware');
const { authorize }  = require('../middleware/roleMiddleware');
const { registerValidation } = require('../utils/validators');

router.post('/register',      registerValidation, register);
router.post('/login',         login);
router.get ('/me',            protect, getMe);
router.get ('/users',         protect, authorize('admin'), getAllUsers);
// Staff role removed; admin-managed user creation available via admin UI or scripts

module.exports = router;
