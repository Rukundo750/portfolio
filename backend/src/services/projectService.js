// Helpers shared by the public and admin project handlers.

// "Patient Alert & Vital Monitoring" -> "patient-alert-vital-monitoring"
function slugify(text) {
  return String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 200);
}

// The JSON column comes back as an array from MySQL and as a string from MariaDB.
function parseTechnologies(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapProject(row) {
  if (!row) return row;
  const project = { ...row, technologies: parseTechnologies(row.technologies) };
  if ('featured' in project) project.featured = Boolean(project.featured);
  if ('is_published' in project) project.is_published = Boolean(project.is_published);
  return project;
}

module.exports = { slugify, mapProject };
