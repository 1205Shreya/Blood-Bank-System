/**
 * scripts/seedStaff.js — Seed a default staff user
 */
const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const Staff    = require('../models/Staff');
const connectDB = require('../config/db');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedStaff = async () => {
  try {
    await connectDB();

    const email = 'staff@lifeflow.com';
    const exists = await Staff.findOne({ email });

    if (exists) {
      console.log('ℹ️  Staff user already exists');
      process.exit(0);
    }

    await Staff.create({
      name: 'LifeFlow Staff',
      email: email,
      password: 'Demo@123',
      role: 'staff'
    });

    console.log('✅  Staff user seeded: staff@lifeflow.com / Demo@123');
    process.exit(0);
  } catch (err) {
    console.error(`❌  Seeding failed: ${err.message}`);
    process.exit(1);
  }
};

seedStaff();
