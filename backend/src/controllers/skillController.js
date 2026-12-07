const { makeCrud } = require('../services/crudService');

module.exports = makeCrud({
  table: 'skills',
  label: 'Skill',
  columns: ['category', 'skill_name', 'display_order'],
  defaults: { display_order: 0 },
  orderBy: 'display_order ASC, id ASC'
});
