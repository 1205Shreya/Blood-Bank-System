/**
 * models/User.js — System users (admin / staff / donor)
 */
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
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
    select   : false   // never returned in queries by default
  },
  role: {
    type   : String,
    enum   : ['admin', 'donor'],
    default: 'donor'
  },
  createdAt: {
    type   : Date,
    default: Date.now
  }
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Instance method — compare plain-text password with hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
