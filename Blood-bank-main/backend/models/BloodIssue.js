/**
 * models/BloodIssue.js — Record of blood issued against an approved request
 */
const mongoose = require('mongoose');

const bloodIssueSchema = new mongoose.Schema({
  requestId: {
    type    : mongoose.Schema.Types.ObjectId,
    ref     : 'BloodRequest',
    required: true
  },
  bloodGroup: {
    type    : String,
    required: true,
    enum    : ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
  },
  unitsIssued: {
    type    : Number,
    required: true,
    min     : [1, 'At least 1 unit must be issued']
  },
  issueDate: {
    type   : Date,
    default: Date.now
  },
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref : 'User'
  },
  notes: {
    type: String
  }
});

module.exports = mongoose.model('BloodIssue', bloodIssueSchema);
