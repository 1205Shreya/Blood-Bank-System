/* eslint-disable no-console */
require('dotenv').config();
const mongoose = require('mongoose');
const { execFileSync } = require('child_process');

const User = require('../models/User');
const Donor = require('../models/Donor');
const Donation = require('../models/Donation');
const BloodStock = require('../models/BloodStock');
const BloodIssue = require('../models/BloodIssue');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const DEMO_TAG = '[DEMO-SEED]';

function resolveWithPowerShell(command) {
  const candidates = [
    'powershell',
    'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe'
  ];

  let lastError;
  for (const exe of candidates) {
    try {
      return execFileSync(
        exe,
        ['-NoProfile', '-Command', command],
        { encoding: 'utf8' }
      ).trim();
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError;
}

function buildDirectUriFromSrv(srvUri) {
  const uriForUrl = srvUri.replace(/^mongodb\+srv:\/\//i, 'mongodb://');
  const parsed = new URL(uriForUrl);
  const clusterHost = parsed.host;
  const dbName = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname.slice(1) : 'test';

  const srvQuery = `_mongodb._tcp.${clusterHost}`;
  const hostsRaw = resolveWithPowerShell(`(Resolve-DnsName -Type SRV ${srvQuery} -ErrorAction SilentlyContinue | Where-Object { $_.NameTarget } | Select-Object -ExpandProperty NameTarget) -join ','`);
  const hosts = hostsRaw
    .split(',')
    .map((h) => h.trim().replace(/\.$/, ''))
    .filter(Boolean)
    .map((h) => `${h}:27017`)
    .join(',');

  const txtRaw = resolveWithPowerShell(`(Resolve-DnsName -Type TXT ${clusterHost} | Where-Object { $_.Strings } | Select-Object -First 1 -ExpandProperty Strings)`);
  const query = new URLSearchParams(txtRaw || '');
  parsed.searchParams.forEach((value, key) => query.set(key, value));

  if (!query.has('tls')) query.set('tls', 'true');
  if (!query.has('retryWrites')) query.set('retryWrites', 'true');
  if (!query.has('w')) query.set('w', 'majority');

  const username = parsed.username ? encodeURIComponent(decodeURIComponent(parsed.username)) : '';
  const password = parsed.password ? encodeURIComponent(decodeURIComponent(parsed.password)) : '';
  const authPart = username ? `${username}:${password}@` : '';

  return `mongodb://${authPart}${hosts}/${dbName}?${query.toString()}`;
}

async function connectWithFallback(uri) {
  try {
    await mongoose.connect(uri);
    return;
  } catch (err) {
    const shouldFallback = /^mongodb\+srv:\/\//i.test(uri) && /querySrv|ECONNREFUSED/i.test(String(err.message));
    if (!shouldFallback) throw err;

    const fallbackUri = buildDirectUriFromSrv(uri);
    await mongoose.connect(fallbackUri);
  }
}

function slugFromBloodGroup(bg) {
  return bg.replace('+', 'pos').replace('-', 'neg').toLowerCase();
}

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function getOrCreateUser({ name, email, role, password = 'Demo@123' }) {
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({ name, email, role, password });
  }
  return user;
}

async function seed() {
  await connectWithFallback(process.env.MONGODB_URI);
  console.log('Connected to MongoDB for dummy data seeding.');

  const admin = await getOrCreateUser({
    name: 'Demo Admin',
    email: 'admin@lifeflow.com',
    role: 'admin'
  });

  const staff = await getOrCreateUser({
    name: 'Demo Staff',
    email: 'staff@lifeflow.com',
    role: 'staff'
  });

  const donorDocs = [];
  for (let i = 0; i < BLOOD_GROUPS.length; i += 1) {
    const bloodGroup = BLOOD_GROUPS[i];
    const slug = slugFromBloodGroup(bloodGroup);

    const donorUser = await getOrCreateUser({
      name: `Donor ${bloodGroup}`,
      email: `donor.${slug}@lifeflow.com`,
      role: 'donor'
    });

    let donor = await Donor.findOne({ userId: donorUser._id });
    if (!donor) {
      donor = await Donor.create({
        userId: donorUser._id,
        name: `Donor ${bloodGroup}`,
        bloodGroup,
        gender: i % 2 === 0 ? 'Male' : 'Female',
        age: 24 + i,
        phone: `90000000${(10 + i).toString().slice(-2)}`,
        address: `Demo Address ${i + 1}, LifeFlow City`,
        lastDonationDate: daysAgo(120 + i),
        isEligible: true,
        totalDonations: 0
      });
    } else {
      donor.name = `Donor ${bloodGroup}`;
      donor.bloodGroup = bloodGroup;
      donor.isEligible = true;
      donor.lastDonationDate = daysAgo(120 + i);
      if (!donor.phone) donor.phone = `90000000${(10 + i).toString().slice(-2)}`;
      if (!donor.address) donor.address = `Demo Address ${i + 1}, LifeFlow City`;
      await donor.save();
    }

    donorDocs.push(donor);
  }

  await Donation.deleteMany({ notes: { $regex: DEMO_TAG } });
  await BloodIssue.deleteMany({ notes: { $regex: DEMO_TAG } });

  const createdDonations = [];
  for (let i = 0; i < donorDocs.length; i += 1) {
    const donor = donorDocs[i];

    const passedDonation = await Donation.create({
      donorId: donor._id,
      bloodGroup: donor.bloodGroup,
      units: (i % 2) + 1,
      donationDate: daysAgo(20 + i),
      screening: {
        HIV: false,
        HepatitisB: false,
        HepatitisC: false,
        Malaria: false,
        Syphilis: false
      },
      screeningStatus: 'Passed',
      staffId: staff._id,
      notes: `${DEMO_TAG} Passed donation for ${donor.bloodGroup}`
    });
    createdDonations.push(passedDonation);

    if (i % 3 === 0) {
      const failedDonation = await Donation.create({
        donorId: donor._id,
        bloodGroup: donor.bloodGroup,
        units: 1,
        donationDate: daysAgo(10 + i),
        screening: {
          HIV: false,
          HepatitisB: i % 2 === 0,
          HepatitisC: false,
          Malaria: false,
          Syphilis: false
        },
        screeningStatus: 'Failed',
        staffId: staff._id,
        notes: `${DEMO_TAG} Failed donation for ${donor.bloodGroup}`
      });
      createdDonations.push(failedDonation);
    }
  }

  for (let i = 0; i < donorDocs.length; i += 1) {
    const donor = donorDocs[i];
    const donationCount = await Donation.countDocuments({ donorId: donor._id });
    donor.totalDonations = donationCount;
    donor.lastDonationDate = daysAgo(20 + i);
    donor.isEligible = false;
    await donor.save();
  }

  for (let i = 0; i < BLOOD_GROUPS.length; i += 1) {
    const bloodGroup = BLOOD_GROUPS[i];
    await BloodStock.findOneAndUpdate(
      { bloodGroup },
      {
        bloodGroup,
        unitsAvailable: 12 + i,
        expiryDate: daysAgo(-30 + i),
        lastUpdated: new Date()
      },
      { upsert: true, new: true }
    );
  }

  let createdIssuesCount = 0;
  for (let i = 0; i < BLOOD_GROUPS.length; i += 1) {
    if (i % 2 === 0) {
      const bg = BLOOD_GROUPS[i];
      
      // Create a request first
      const request = await require('../models/BloodRequest').create({
        patientName: `Patient ${bg}`,
        hospitalName: `City Hospital ${i + 1}`,
        bloodGroup: bg,
        unitsRequired: 1,
        urgencyLevel: i % 4 === 0 ? 'Critical' : 'Normal',
        status: 'Issued',
        contactPhone: '9876543210',
        notes: `${DEMO_TAG} Request for ${bg}`
      });

      await BloodIssue.create({
        requestId: request._id,
        bloodGroup: bg,
        unitsIssued: 1,
        issueDate: daysAgo(2 + i),
        issuedBy: staff._id,
        notes: `${DEMO_TAG} Direct issue for ${bg}`
      });
      createdIssuesCount += 1;
    }
  }

  // Also create some pending requests
  for (let i = 0; i < 3; i++) {
    const bg = BLOOD_GROUPS[i + 1];
    await require('../models/BloodRequest').create({
      patientName: `Pending Patient ${i + 1}`,
      hospitalName: `General Hospital`,
      bloodGroup: bg,
      unitsRequired: 2,
      urgencyLevel: 'Urgent',
      status: 'Pending',
      contactPhone: '9988776655',
      notes: `${DEMO_TAG} Pending request`
    });
  }

  const summary = {
    users: await User.countDocuments({ email: { $regex: '@lifeflow\\.com$' } }),
    donors: await Donor.countDocuments({ name: { $regex: '^Donor ' } }),
    donationsCreatedThisRun: createdDonations.length,
    stockGroups: await BloodStock.countDocuments({ bloodGroup: { $in: BLOOD_GROUPS } }),
    issuesCreatedThisRun: createdIssuesCount,
    pendingRequests: await require('../models/BloodRequest').countDocuments({ status: 'Pending' })
  };

  console.log('Dummy data seeded successfully.');
  console.table(summary);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('Dummy data seeding failed:', err.message);
    await mongoose.disconnect();
    process.exit(1);
  });
