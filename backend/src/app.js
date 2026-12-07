const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const sessionMiddleware = require('./config/session');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 5000);
const FRONTEND_DIR = path.join(__dirname, '..', '..', 'frontend');
const MODULES_DIR = path.join(__dirname, '..', 'node_modules');

const app = express();
app.disable('x-powered-by');
if (isProduction) app.set('trust proxy', 1); // needed for secure cookies behind a proxy

// Security headers. Everything (scripts, styles, fonts) is served from this
// site, so the Content Security Policy can stay strict.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: isProduction ? [] : null
    }
  }
}));

// ---------- API ----------
app.use('/api', cors({
  origin: process.env.FRONTEND_URL || `http://localhost:${PORT}`,
  credentials: true
}));
app.use('/api', express.json({ limit: '50kb' }));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.body === undefined) req.body = {};
  next();
});
app.use('/api/admin', sessionMiddleware, adminRoutes);
app.use('/api', publicRoutes);

// ---------- Frontend ----------
// Bootstrap is served from node_modules so no external CDN is needed.
app.use('/vendor/bootstrap', express.static(path.join(MODULES_DIR, 'bootstrap', 'dist')));
app.use('/vendor/bootstrap-icons', express.static(path.join(MODULES_DIR, 'bootstrap-icons', 'font')));
app.get('/admin', (req, res) => res.redirect('/admin/login.html'));
app.use(express.static(FRONTEND_DIR, { extensions: ['html'] }));

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Portfolio running at http://localhost:${PORT}`);
});
