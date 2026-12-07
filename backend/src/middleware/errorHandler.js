const path = require('path');
const { fail } = require('../utils/respond');

const FRONTEND_DIR = path.join(__dirname, '..', '..', '..', 'frontend');

// Unknown routes: JSON for the API, a friendly page for everything else.
function notFound(req, res) {
  if (req.path.startsWith('/api')) {
    return fail(res, 404, 'Not found.');
  }
  return res.status(404).sendFile(path.join(FRONTEND_DIR, '404.html'));
}

// Centralised error handler. Details are logged on the server only; visitors
// never see stack traces or database errors.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return fail(res, 400, 'The request body is not valid JSON.');
  }
  if (err.type === 'entity.too.large') {
    return fail(res, 413, 'The request is too large.');
  }
  if (err.expose && err.status) {
    return fail(res, err.status, err.message);
  }

  console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
  return fail(res, 500, 'Something went wrong on our side. Please try again later.');
}

module.exports = { notFound, errorHandler };
