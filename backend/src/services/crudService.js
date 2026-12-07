// Small factory that builds list/create/update/delete handlers for a simple
// table. Table and column names come from code (never from the request);
// every value is passed as a query parameter.
const { matchedData } = require('express-validator');
const pool = require('../config/database');
const { ok, created, HttpError } = require('../utils/respond');

// Read validated fields from the request; empty values become NULL (or a default).
function readFields(req, columns, defaults = {}) {
  const data = matchedData(req, { locations: ['body'], includeOptionals: true });
  return columns.map((col) => {
    const value = data[col];
    if (value === undefined || value === null || value === '') {
      return col in defaults ? defaults[col] : null;
    }
    return value;
  });
}

function makeCrud({ table, columns, orderBy, label, defaults }) {
  const columnList = columns.join(', ');

  async function findById(id) {
    const [rows] = await pool.execute(
      `SELECT id, ${columnList} FROM ${table} WHERE id = ?`, [id]
    );
    return rows[0];
  }

  return {
    async list(req, res) {
      const [rows] = await pool.query(
        `SELECT id, ${columnList} FROM ${table} ORDER BY ${orderBy}`
      );
      ok(res, rows);
    },

    async create(req, res) {
      const values = readFields(req, columns, defaults);
      const placeholders = columns.map(() => '?').join(', ');
      const [result] = await pool.execute(
        `INSERT INTO ${table} (${columnList}) VALUES (${placeholders})`, values
      );
      created(res, await findById(result.insertId));
    },

    async update(req, res) {
      const values = readFields(req, columns, defaults);
      const assignments = columns.map((c) => `${c} = ?`).join(', ');
      const [result] = await pool.execute(
        `UPDATE ${table} SET ${assignments} WHERE id = ?`, [...values, req.params.id]
      );
      if (result.affectedRows === 0) throw new HttpError(404, `${label} not found.`);
      ok(res, await findById(req.params.id));
    },

    async remove(req, res) {
      const [result] = await pool.execute(`DELETE FROM ${table} WHERE id = ?`, [req.params.id]);
      if (result.affectedRows === 0) throw new HttpError(404, `${label} not found.`);
      ok(res, { id: Number(req.params.id) });
    }
  };
}

module.exports = { makeCrud, readFields };
