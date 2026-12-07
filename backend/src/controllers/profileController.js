const pool = require('../config/database');
const { readFields } = require('../services/crudService');
const { ok, HttpError } = require('../utils/respond');

const COLUMNS = ['full_name', 'headline', 'summary', 'location_public', 'email_public', 'phone_public', 'cv_path'];

async function getProfileRow() {
  const [rows] = await pool.query(
    `SELECT id, ${COLUMNS.join(', ')} FROM profile ORDER BY id ASC LIMIT 1`
  );
  return rows[0];
}

// GET /api/profile
async function getProfile(req, res) {
  const profile = await getProfileRow();
  if (!profile) throw new HttpError(404, 'Profile has not been set up yet.');
  ok(res, profile);
}

// PUT /api/admin/profile
async function updateProfile(req, res) {
  const values = readFields(req, COLUMNS);
  const existing = await getProfileRow();
  if (existing) {
    await pool.execute(
      `UPDATE profile SET ${COLUMNS.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...values, existing.id]
    );
  } else {
    await pool.execute(
      `INSERT INTO profile (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`,
      values
    );
  }
  ok(res, await getProfileRow());
}

module.exports = { getProfile, updateProfile };
