const { matchedData } = require('express-validator');
const pool = require('../config/database');
const { created } = require('../utils/respond');

// POST /api/contact
async function submitMessage(req, res) {
  // Honeypot: real visitors never see or fill the "website" field. Bots that do
  // get a normal-looking answer, but nothing is stored.
  if (typeof req.body.website === 'string' && req.body.website.trim() !== '') {
    return created(res, { received: true });
  }

  const { name, email, subject, message } = matchedData(req, { locations: ['body'] });
  // No IP address or other visitor metadata is stored.
  await pool.execute(
    'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
    [name, email, subject, message]
  );
  return created(res, { received: true });
}

module.exports = { submitMessage };
