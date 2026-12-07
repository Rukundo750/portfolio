const { makeCrud } = require('../services/crudService');

module.exports = makeCrud({
  table: 'education',
  label: 'Education entry',
  columns: ['qualification', 'institution', 'start_date', 'end_date', 'details'],
  orderBy: '(end_date IS NULL) DESC, end_date DESC, start_date DESC, id DESC'
});
