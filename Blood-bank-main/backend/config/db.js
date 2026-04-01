/**
 * config/db.js — MongoDB Atlas connection + blood stock seed
 */
const mongoose = require('mongoose');
const { execFileSync } = require('child_process');

function resolveWithPowerShell(command) {
  const candidates = [
    'powershell',
    'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe'
  ];

  let lastError;
  for (const exe of candidates) {
    try {
      return execFileSync(exe, ['-NoProfile', '-Command', command], { encoding: 'utf8' }).trim();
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

const initBloodStock = async () => {
  // Avoid circular-require at startup by requiring here
  const BloodStock = require('../models/BloodStock');
  const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  for (const bloodGroup of groups) {
    const exists = await BloodStock.findOne({ bloodGroup });
    if (!exists) {
      await BloodStock.create({ bloodGroup, unitsAvailable: 0 });
    }
  }
  console.log('✅  Blood stock groups initialised');
};

const connectDB = async () => {
  try {
    let conn;
    try {
      conn = await mongoose.connect(process.env.MONGODB_URI);
    } catch (err) {
      const shouldFallback =
        /^mongodb\+srv:\/\//i.test(process.env.MONGODB_URI || '') &&
        /querySrv|ECONNREFUSED/i.test(String(err.message));

      if (!shouldFallback) throw err;

      const fallbackUri = buildDirectUriFromSrv(process.env.MONGODB_URI);
      conn = await mongoose.connect(fallbackUri);
    }
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
    await initBloodStock();
  } catch (error) {
    console.error(`❌  Database connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
