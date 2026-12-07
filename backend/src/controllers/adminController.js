const crypto = require('crypto');
const bcrypt = require('bcrypt');
const pool = require('../config/database');
const { ok, fail, HttpError } = require('../utils/respond');
const { MESSAGE_STATUSES } = require('../utils/validators');

const PAGE_SIZE = 10;

// Compared against when the email is unknown, so a wrong email and a wrong
// password take the same time and return the same answer.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 12);

const regenerate = (req) =>
  new Promise((resolve, reject) => req.session.regenerate((e) => (e ? reject(e) : resolve())));
const save = (req) =>
  new Promise((resolve, reject) => req.session.save((e) => (e ? reject(e) : resolve())));
const destroy = (req) =>
  new Promise((resolve, reject) => req.session.destroy((e) => (e ? reject(e) : resolve())));

// POST /api/admin/login
async function login(req, res) {
  const email = String(req.body.email).trim().toLowerCase();
  const password = String(req.body.password);

  const [rows] = await pool.execute(
    'SELECT id, email, password_hash FROM admins WHERE email = ?', [email]
  );
  const admin = rows[0];
  const matches = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH);

  if (!admin || !matches) {
    return fail(res, 401, 'Incorrect email or password.');
  }

  await regenerate(req); // new session id after login (prevents session fixation)
  req.session.adminId = admin.id;
  req.session.adminEmail = admin.email;
  await save(req);
  return ok(res, { email: admin.email });
}

// POST /api/admin/logout
async function logout(req, res) {
  await destroy(req);
  res.clearCookie('pf.sid');
  return ok(res, { loggedOut: true });
}

// GET /api/admin/me
function me(req, res) {
  return ok(res, { email: req.session.adminEmail });
}

// GET /api/admin/messages?status=new&page=1
async function listMessages(req, res) {
  const status = MESSAGE_STATUSES.includes(req.query.status) ? req.query.status : null;
  const page = Math.max(1, Math.min(100000, parseInt(req.query.page, 10) || 1));
  const where = status ? 'WHERE status = ?' : '';
  const params = status ? [status] : [];

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM contact_messages ${where}`, params
  );
  const [[{ newCount }]] = await pool.query(
    "SELECT COUNT(*) AS newCount FROM contact_messages WHERE status = 'new'"
  );
  const [rows] = await pool.query(
    `SELECT id, name, email, subject, message, status, created_at
     FROM contact_messages ${where}
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, PAGE_SIZE, (page - 1) * PAGE_SIZE]
  );

  return ok(res, rows, {
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    newCount
  });
}

// PATCH /api/admin/messages/:id
async function updateMessageStatus(req, res) {
  const [result] = await pool.execute(
    'UPDATE contact_messages SET status = ? WHERE id = ?', [req.body.status, req.params.id]
  );
  if (result.affectedRows === 0) throw new HttpError(404, 'Message not found.');
  return ok(res, { id: Number(req.params.id), status: req.body.status });
}

module.exports = { login, logout, me, listMessages, updateMessageStatus };
