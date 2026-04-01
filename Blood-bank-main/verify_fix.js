const mongoose = require('mongoose');
const Donor = require('./backend/models/Donor');
const Donation = require('./backend/models/Donation');
const BloodStock = require('./backend/models/BloodStock');
const BloodRequest = require('./backend/models/BloodRequest');
const User = require('./backend/models/User');
require('dotenv').config({ path: './backend/.env' });

async function verify() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected.');

    const testEmail = 'test_donor_' + Date.now() + '@example.com';
    const bloodGroup = 'O+';

    // 1. Initial Stock check
    console.log('\n--- Step 1: Initial Stock Check ---');
    let stock = await BloodStock.findOne({ bloodGroup });
    const initialUnits = stock ? stock.unitsAvailable : 0;
    console.log(`Initial ${bloodGroup} units:`, initialUnits);

    // 2. Register Donor (via Internal Logic to mimic authController)
    console.log('\n--- Step 2: Register Donor ---');
    const user = await User.create({
      name: 'Test Donor',
      email: testEmail,
      password: 'password123',
      role: 'donor'
    });
    const donor = await Donor.create({
      userId: user._id,
      name: 'Test Donor',
      bloodGroup,
      gender: 'Male',
      age: 30,
      phone: '1234567890',
      address: 'Test Address'
    });
    console.log('Donor registered with ID:', donor._id);

    stock = await BloodStock.findOne({ bloodGroup });
    const postRegUnits = stock ? stock.unitsAvailable : 0;
    console.log(`Stock after registration: ${postRegUnits} (Expected: ${initialUnits})`);
    if (postRegUnits !== initialUnits) console.error('❌ BUG: Stock increased on registration!');
    else console.log('✅ PASS: Stock unchanged on registration.');

    // 3. Add Donation (mimic donationController)
    console.log('\n--- Step 3: Add Donation ---');
    const donation = await Donation.create({
      donorId: donor._id,
      bloodGroup,
      units: 1,
      screeningStatus: 'Passed',
      staffId: user._id // Just for test
    });
    console.log('Donation recorded.');

    // Manually trigger stock update as in controller
    stock = await BloodStock.findOne({ bloodGroup });
    if (stock) {
      stock.unitsAvailable += donation.units;
      await stock.save();
    } else {
      await BloodStock.create({ bloodGroup, unitsAvailable: donation.units });
    }

    stock = await BloodStock.findOne({ bloodGroup });
    const postDonationUnits = stock ? stock.unitsAvailable : 0;
    console.log(`Stock after donation: ${postDonationUnits} (Expected: ${initialUnits + 1})`);
    if (postDonationUnits === initialUnits + 1) console.log('✅ PASS: Stock increased on donation.');
    else console.error('❌ FAIL: Stock not increased on donation!');

    // 4. Create Blood Request
    console.log('\n--- Step 4: Create Blood Request ---');
    const request = await BloodRequest.create({
      patientName: 'Test Patient',
      hospitalName: 'Test Hospital',
      bloodGroup,
      unitsRequired: 1,
      contactPhone: '0987654321',
      status: 'Pending'
    });
    console.log('Request created.');

    // 5. Approve Request (mimic requestController)
    console.log('\n--- Step 5: Approve Request ---');
    // Update status to Approved
    const oldStatus = request.status;
    const newStatus = 'Approved';
    
    if (newStatus === 'Approved' && oldStatus !== 'Approved') {
       const s = await BloodStock.findOne({ bloodGroup: request.bloodGroup });
       if (s && s.unitsAvailable >= request.unitsRequired) {
         s.unitsAvailable -= request.unitsRequired;
         await s.save();
         request.status = newStatus;
         await request.save();
         console.log('Request approved and stock deducted.');
       } else {
         console.error('❌ FAIL: Insufficient stock or stock not found!');
       }
    }

    stock = await BloodStock.findOne({ bloodGroup });
    const postApproveUnits = stock ? stock.unitsAvailable : 0;
    console.log(`Stock after approval: ${postApproveUnits} (Expected: ${postDonationUnits - 1})`);
    if (postApproveUnits === postDonationUnits - 1) console.log('✅ PASS: Stock decreased on approval.');
    else console.error('❌ FAIL: Stock not decreased on approval!');

    // 6. Reject Approved Request (Test Restoration)
    console.log('\n--- Step 6: Reject Approved Request ---');
    if (request.status === 'Approved') {
      const s = await BloodStock.findOne({ bloodGroup: request.bloodGroup });
      s.unitsAvailable += request.unitsRequired;
      await s.save();
      request.status = 'Rejected';
      await request.save();
      console.log('Request rejected and stock restored.');
    }

    stock = await BloodStock.findOne({ bloodGroup });
    const postRejectUnits = stock ? stock.unitsAvailable : 0;
    console.log(`Stock after rejection: ${postRejectUnits} (Expected: ${postApproveUnits + 1})`);
    if (postRejectUnits === postApproveUnits + 1) console.log('✅ PASS: Stock restored on rejection.');
    else console.error('❌ FAIL: Stock not restored on rejection!');

    // Cleanup
    console.log('\nCleaning up test data...');
    await User.findByIdAndDelete(user._id);
    await Donor.findByIdAndDelete(donor._id);
    await Donation.findByIdAndDelete(donation._id);
    await BloodRequest.findByIdAndDelete(request._id);
    console.log('Done.');

    process.exit(0);
  } catch (err) {
    console.error('ERROR during verification:', err);
    process.exit(1);
  }
}

verify();
