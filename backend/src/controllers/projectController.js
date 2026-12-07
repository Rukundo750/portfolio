const { matchedData } = require('express-validator');
const pool = require('../config/database');
const { ok, created, HttpError } = require('../utils/respond');
const { slugify, mapProject } = require('../services/projectService');

const CARD_COLUMNS =
  'id, title, slug, summary, status, technologies, image_path, repository_url, demo_url, featured';
const ALL_COLUMNS =
  `${CARD_COLUMNS}, problem, solution, role, is_published, created_at, updated_at`;
const ORDER = 'featured DESC, id ASC';

const WRITE_COLUMNS = [
  'title', 'slug', 'summary', 'problem', 'solution', 'role', 'technologies', 'status',
  'image_path', 'repository_url', 'demo_url', 'featured', 'is_published'
];

// ---------- Public ----------

// GET /api/projects            (only published projects)
// GET /api/projects?featured=1 (only featured ones)
async function listPublished(req, res) {
  const featuredOnly = req.query.featured === '1' || req.query.featured === 'true';
  const [rows] = await pool.query(
    `SELECT ${CARD_COLUMNS} FROM projects
     WHERE is_published = 1 ${featuredOnly ? 'AND featured = 1' : ''}
     ORDER BY ${ORDER}`
  );
  ok(res, rows.map(mapProject));
}

// GET /api/projects/:slug
async function getPublishedBySlug(req, res) {
  const [rows] = await pool.execute(
    `SELECT ${CARD_COLUMNS}, problem, solution, role FROM projects
     WHERE slug = ? AND is_published = 1`,
    [String(req.params.slug).slice(0, 200)]
  );
  if (!rows[0]) throw new HttpError(404, 'Project not found.');
  ok(res, mapProject(rows[0]));
}

// ---------- Admin ----------

async function findById(id) {
  const [rows] = await pool.execute(`SELECT ${ALL_COLUMNS} FROM projects WHERE id = ?`, [id]);
  return mapProject(rows[0]);
}

// GET /api/admin/projects (includes drafts)
async function listAll(req, res) {
  const [rows] = await pool.query(`SELECT ${ALL_COLUMNS} FROM projects ORDER BY ${ORDER}`);
  ok(res, rows.map(mapProject));
}

function readProject(req) {
  const data = matchedData(req, { locations: ['body'], includeOptionals: true });
  const text = (v) => (v === undefined || v === null || v === '' ? null : v);

  const slug = data.slug || slugify(data.title);
  if (!slug) throw new HttpError(400, 'Please provide a slug using letters or numbers.');

  return [
    data.title,
    slug,
    data.summary,
    text(data.problem),
    text(data.solution),
    text(data.role),
    JSON.stringify(Array.isArray(data.technologies) ? data.technologies : []),
    data.status || 'in_progress',
    text(data.image_path),
    text(data.repository_url),
    text(data.demo_url),
    data.featured ? 1 : 0,
    data.is_published ? 1 : 0
  ];
}

function rethrowDuplicateSlug(err) {
  if (err && err.code === 'ER_DUP_ENTRY') {
    throw new HttpError(400, 'Another project already uses this slug. Choose a different one.');
  }
  throw err;
}

// POST /api/admin/projects
async function create(req, res) {
  const values = readProject(req);
  try {
    const [result] = await pool.execute(
      `INSERT INTO projects (${WRITE_COLUMNS.join(', ')})
       VALUES (${WRITE_COLUMNS.map(() => '?').join(', ')})`,
      values
    );
    created(res, await findById(result.insertId));
  } catch (err) {
    rethrowDuplicateSlug(err);
  }
}

// PUT /api/admin/projects/:id
async function update(req, res) {
  const values = readProject(req);
  try {
    const [result] = await pool.execute(
      `UPDATE projects SET ${WRITE_COLUMNS.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...values, req.params.id]
    );
    if (result.affectedRows === 0) throw new HttpError(404, 'Project not found.');
    ok(res, await findById(req.params.id));
  } catch (err) {
    rethrowDuplicateSlug(err);
  }
}

// DELETE /api/admin/projects/:id
async function remove(req, res) {
  const [result] = await pool.execute('DELETE FROM projects WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) throw new HttpError(404, 'Project not found.');
  ok(res, { id: Number(req.params.id) });
}

module.exports = { listPublished, getPublishedBySlug, listAll, create, update, remove };
