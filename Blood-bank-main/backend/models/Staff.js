/**
 * models/Staff.js — Dedicated collection for staff members
 */
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const staffSchema = new mongoose.Schema({
  name: {
    type     : String,
    required : [true, 'Name is required'],
    trim     : true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type     : String,
    required : [true, 'Email is required'],
    unique   : true,
    lowercase: true,
    match    : [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type     : String,
    required : [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select   : false
  },
  role: {
    type   : String,
    default: 'staff'
  },
  createdAt: {
    type   : Date,
    default: Date.now
  }
});

// Hash password before save
staffSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Instance method — compare plain-text password with hash
staffSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Staff', staffSchema);
