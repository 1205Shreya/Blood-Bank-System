/**
 * server.js — LifeFlow Express application entry point
 */
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');
require('dotenv').config();

const connectDB  = require('./config/db');

// ── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB();

const app = express();

// ── Security headers ─────────────────────────────────────────────────────────
app.use(helmet());

// ── CORS ─────────────────────────────────────────────────────────────────────
// Read allowed origins from env (comma-separated). Fallback to sensible
// development defaults if not provided.
const rawOrigins = process.env.ALLOWED_ORIGINS || '';
let allowedOrigins = [];
let allowAllOrigins = false;
if (rawOrigins.trim()) {
  allowedOrigins = rawOrigins.split(',').map(s => s.trim()).filter(Boolean);
  if (allowedOrigins.includes('*')) allowAllOrigins = true;
} else {
  allowedOrigins = [
    'http://localhost:5501',
    'http://127.0.0.1:5501',
    'http://localhost:3000',
    'null'
  ];
}

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowAllOrigins) return cb(null, true);

    // In development allow any localhost / 127.0.0.1 origin regardless of port
    if (process.env.NODE_ENV === 'development') {
      try {
        const parsed = new URL(origin);
        const host = parsed.hostname;
        if (host === 'localhost' || host === '127.0.0.1') return cb(null, true);
      } catch (_e) {
        // ignore parse errors and fall through to exact match
      }
    }

    if (allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ── Rate limiting ─────────────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs : 15 * 60 * 1000,  // 15 minutes
  max      : 200,
  message  : { success: false, message: 'Too many requests, please try again later.' }
});
app.use('/api/', apiLimiter);

// ── Body parser ────────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── HTTP logger ────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/donors',    require('./routes/donorRoutes'));
app.use('/api/donations', require('./routes/donationRoutes'));
app.use('/api/stock',     require('./routes/stockRoutes'));
app.use('/api/requests',  require('./routes/requestRoutes'));
app.use('/api/reports',   require('./routes/reportRoutes'));
app.use('/api/staff',     require('./routes/staffRoutes'));

// Lightweight public stats endpoint used by frontend About/Dashboard
// Provides: totalDonors, totalUnits, livesSaved, bloodGroupsSupported
const { getStats } = require('./controllers/reportController');
app.get('/api/stats', getStats);

// ── Health check ───────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'LifeFlow API is running', timestamp: new Date() });
});

// ── 404 ────────────────────────────────────────────────────────────────────────
app.use('*', (_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// ── Global error handler ───────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success : false,
    message : err.message || 'Internal server error'
  });
});

// ── Start server ───────────────────────────────────────────────────────────────
const PORT = Number(process.env.PORT) || 5000;
let bindRetries = 0;
const MAX_BIND_RETRIES = 3;

async function startServer() {
  if (process.env.NODE_ENV === 'development') {
    // In dev, clear any stale process on the same port before binding.
    try {
      // Keep dynamic import/require so production install without devDeps still works.
      // eslint-disable-next-line global-require
      const killPort = require('kill-port');
      await killPort(PORT);
    } catch (_err) {
      // Ignore cleanup failures; app.listen will still surface real bind errors.
    }
  }

  const server = app.listen(PORT, () => {
    bindRetries = 0;
    console.log(`\n🩸  LifeFlow server running on port ${PORT}  [${process.env.NODE_ENV}]`);
  });

  server.on('error', async (err) => {
    if (
      err &&
      err.code === 'EADDRINUSE' &&
      process.env.NODE_ENV === 'development' &&
      bindRetries < MAX_BIND_RETRIES
    ) {
      bindRetries += 1;
      console.warn(`⚠️  Port ${PORT} busy, retrying (${bindRetries}/${MAX_BIND_RETRIES})...`);
      try {
        // eslint-disable-next-line global-require
        const killPort = require('kill-port');
        await killPort(PORT);
      } catch (_e) {
        // Continue retrying even if kill-port cannot terminate the owner.
      }
      setTimeout(startServer, 400);
      return;
    }

    console.error(`❌  Server failed to bind on port ${PORT}: ${err.message}`);
    process.exit(1);
  });
}

startServer();

module.exports = app;
