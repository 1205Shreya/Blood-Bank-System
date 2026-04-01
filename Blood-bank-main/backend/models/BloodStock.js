/**
 * models/BloodStock.js — Current inventory per blood group
 */
const mongoose = require('mongoose');

const bloodStockSchema = new mongoose.Schema({
  bloodGroup: {
    type    : String,
    required: true,
    enum    : ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
    unique  : true
  },
  unitsAvailable: {
    type   : Number,
    default: 0,
    min    : [0, 'Units cannot be negative']
  },
  expiryDate: {
    type: Date
  },
  lastUpdated: {
    type   : Date,
    default: Date.now
  }
});

module.exports = mongoose.model('BloodStock', bloodStockSchema);
