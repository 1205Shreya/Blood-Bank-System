/**
 * models/Donation.js — A single blood donation event with screening results
 */
const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donorId: {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'Donor',
    required: [true, 'Donor ID is required']
  },
  bloodGroup: {
    type    : String,
    required: true,
    enum    : ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
  },
  units: {
    type    : Number,
    required: true,
    min     : [1, 'Minimum 1 unit required'],
    max     : [2, 'Maximum 2 units per donation']
  },
  donationDate: {
    type   : Date,
    default: Date.now
  },
  // Screening tests — true = detected (fail)
  screening: {
    HIV       : { type: Boolean, default: false },
    HepatitisB: { type: Boolean, default: false },
    HepatitisC: { type: Boolean, default: false },
    Malaria   : { type: Boolean, default: false },
    Syphilis  : { type: Boolean, default: false }
  },
  screeningStatus: {
    type   : String,
    enum   : ['Pending', 'Passed', 'Failed'],
    default: 'Pending'
  },
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref : 'User'
  },
  notes: {
    type     : String,
    maxlength: 500
  },
  createdAt: {
    type   : Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Donation', donationSchema);
