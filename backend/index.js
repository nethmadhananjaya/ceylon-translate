const buffer = require('buffer');
if (!buffer.SlowBuffer) buffer.SlowBuffer = buffer.Buffer;

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { db } = require('./db/db');
const routes = require('./routes/routes');
const authRoutes = require('./routes/userRoutes');
const uploadRouter = require('./services/Img-2-Txt');
require('./services/textToSpeech');

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:3000,http://localhost:3001')
  .split(',').map(value => value.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error('Origin is not allowed by CORS.'));
}, credentials: false, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use('/api/translaterhistory', require('./routes/translaterHistoryRoutes'));
app.use('/auth', authRoutes);
app.use(routes);
app.use(uploadRouter);

app.use((err, req, res, next) => {
  console.error('Request error:', err.message);
  if (res.headersSent) return next(err);
  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : (err.status || 500);
  const message = status === 413 ? 'Uploaded file is too large.' : (status === 500 ? 'The request could not be processed.' : err.message);
  return res.status(status).json({ message });
});

const start = async () => {
  if (!process.env.PORT) throw new Error('PORT is missing from backend/.env');
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL is missing from backend/.env');
  require('./config').getJwtSecret();
  await db();
  app.listen(Number(process.env.PORT), () => console.log(`Ceylon Translate backend listening on port ${process.env.PORT}`));
};

start().catch(error => {
  console.error('Backend startup failed:', error.message);
  process.exit(1);
});
