const express = require('express');
const rateLimit = require('express-rate-limit');

const pool = require('../config/database');
const validateRequest = require('../middleware/validateRequest');
const { rules } = require('../utils/validators');
const { ok } = require('../utils/respond');

const profile = require('../controllers/profileController');
const experiences = require('../controllers/experienceController');
const education = require('../controllers/educationController');
const skills = require('../controllers/skillController');
const projects = require('../controllers/projectController');
const contact = require('../controllers/contactController');

const router = express.Router();

// At most 5 contact messages per 15 minutes from one address.
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages sent. Please try again in a few minutes.' }
});

router.get('/health', async (req, res) => {
  await pool.query('SELECT 1');
  ok(res, { status: 'ok' });
});

router.get('/profile', profile.getProfile);
router.get('/experiences', experiences.list);
router.get('/education', education.list);
router.get('/skills', skills.list);
router.get('/projects', projects.listPublished);
router.get('/projects/:slug', projects.getPublishedBySlug);

router.post('/contact', contactLimiter, rules.contact, validateRequest, contact.submitMessage);

module.exports = router;
