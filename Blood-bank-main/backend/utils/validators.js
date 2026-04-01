/**
 * utils/validators.js — Reusable express-validator chains
 */
const { body } = require('express-validator');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

exports.registerValidation = [
  body('name')
    .trim()
    .isLength({ min: 3 }).withMessage('Name must be at least 3 characters')
    .matches(/^[A-Za-z ]+$/).withMessage('Name must contain only alphabets and spaces'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('bloodGroup').isIn(BLOOD_GROUPS).withMessage('Invalid blood group'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Invalid gender'),
  body('age').isInt({ min: 18, max: 65 }).withMessage('Age must be between 18 and 65'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Phone must be exactly 10 digits'),
  body('address').trim().notEmpty().withMessage('Address is required')
];

exports.donorValidation = [
  body('name')
    .trim()
    .isLength({ min: 3 }).withMessage('Name must be at least 3 characters')
    .matches(/^[A-Za-z ]+$/).withMessage('Name must contain only alphabets and spaces'),
  body('bloodGroup').isIn(BLOOD_GROUPS).withMessage('Invalid blood group'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Invalid gender'),
  body('age').isInt({ min: 18, max: 65 }).withMessage('Age must be between 18 and 65'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Phone must be exactly 10 digits'),
  body('address').trim().notEmpty().withMessage('Address is required')
];

exports.bloodRequestValidation = [
  body('patientName').trim().notEmpty().withMessage('Patient name is required'),
  body('hospitalName').trim().notEmpty().withMessage('Hospital name is required'),
  body('bloodGroup').isIn(BLOOD_GROUPS).withMessage('Invalid blood group'),
  body('unitsRequired').isInt({ min: 1 }).withMessage('Units required must be a positive integer'),
  body('urgencyLevel').isIn(['Normal', 'Urgent', 'Critical']).withMessage('Invalid urgency level')
];
