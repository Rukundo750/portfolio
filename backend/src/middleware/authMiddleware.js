const { fail } = require('../utils/respond');

// Every /api/admin route (except login) goes through this check on the server.
function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) return next();
  return fail(res, 401, 'Please sign in to continue.');
}

// CSRF defence in addition to the SameSite=Strict session cookie: state-changing
// admin requests must carry a custom header, which a cross-site form cannot send.
function requireAjaxHeader(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('X-Requested-With') === 'fetch') return next();
  return fail(res, 403, 'Request not allowed.');
}

module.exports = { requireAdmin, requireAjaxHeader };
