const { makeCrud } = require('../services/crudService');

module.exports = makeCrud({
  table: 'experiences',
  label: 'Experience entry',
  columns: ['job_title', 'organization', 'location', 'start_date', 'end_date', 'description', 'sort_order'],
  defaults: { sort_order: 0 },
  // Manual order first, then current roles, then most recent.
  orderBy: 'sort_order ASC, (end_date IS NULL) DESC, end_date DESC, start_date DESC, id DESC'
});
