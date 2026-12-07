// Runs after express-validator chains and rejects the request with a 400
// if any rule failed.
const { validationResult } = require('express-validator');
const { fail } = require('../utils/respond');

function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  // Keep the first message per field.
  const seen = new Set();
  const errors = [];
  for (const e of result.array()) {
    const field = e.path || 'request';
    if (seen.has(field)) continue;
    seen.add(field);
    errors.push({ field, message: e.msg });
  }
  return fail(res, 400, errors[0].message, errors);
}

module.exports = validateRequest;
