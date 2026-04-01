/**
 * models/Donor.js — Blood donor profile
 */
const mongoose = require('mongoose');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const donorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref : 'User'
  },
  name: {
    type     : String,
    required : [true, 'Donor name is required'],
    trim     : true
  },
  bloodGroup: {
    type    : String,
    required: [true, 'Blood group is required'],
    enum    : BLOOD_GROUPS
  },
  gender: {
    type    : String,
    required: [true, 'Gender is required'],
    enum    : ['Male', 'Female', 'Other']
  },
  age: {
    type    : Number,
    required: [true, 'Age is required'],
    min     : [18, 'Donor must be at least 18 years old'],
    max     : [65, 'Donor must be under 65 years old']
  },
  phone: {
    type    : String,
    required: [true, 'Phone number is required'],
    match   : [/^[0-9]{7,15}$/, 'Please enter a valid phone number']
  },
  address: {
    type    : String,
    required: [true, 'Address is required']
  },
  lastDonationDate: {
    type   : Date,
    default: null
  },
  isEligible: {
    type   : Boolean,
    default: true
  },
  eligibilityReason: {
    type: String,
    default: ''
  },
  diseases: {
    type: [String],
    default: []
  },
  totalDonations: {
    type   : Number,
    default: 0
  },
  createdAt: {
    type   : Date,
    default: Date.now
  }
});

// Virtual — true if 90 days have passed since last donation
donorSchema.virtual('canDonateNow').get(function () {
  if (!this.lastDonationDate) return true;
  const daysSince = (Date.now() - this.lastDonationDate) / (1000 * 60 * 60 * 24);
  return daysSince >= 90;
});

donorSchema.set('toObject', { virtuals: true });
donorSchema.set('toJSON',   { virtuals: true });

module.exports = mongoose.model('Donor', donorSchema);
