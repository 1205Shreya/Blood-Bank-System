/**
 * models/BloodRequest.js — Blood request from hospital or patient
 */
const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
  patientName: {
    type    : String,
    required: [true, 'Patient name is required'],
    trim    : true
  },
  hospitalName: {
    type    : String,
    required: [true, 'Hospital name is required'],
    trim    : true
  },
  bloodGroup: {
    type    : String,
    required: [true, 'Blood group is required'],
    enum    : ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
  },
  unitsRequired: {
    type    : Number,
    required: [true, 'Number of units is required'],
    min     : [1, 'At least 1 unit is required']
  },
  urgencyLevel: {
    type    : String,
    required: [true, 'Urgency level is required'],
    enum    : ['Normal', 'Urgent', 'Critical'],
    default : 'Normal'
  },
  requestDate: {
    type   : Date,
    default: Date.now
  },
  status: {
    type   : String,
    enum   : ['Pending', 'Approved', 'Issued', 'Rejected'],
    default: 'Pending'
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref : 'User'
  },
  contactPhone: {
    type    : String,
    required: [true, 'Contact phone is required']
  },
  notes: {
    type: String
  }
});

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
