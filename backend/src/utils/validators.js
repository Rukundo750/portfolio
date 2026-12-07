// Reusable express-validator chains. Every rule here runs on the server,
// regardless of what the browser has already checked.
const { body, param } = require('express-validator');

const PROJECT_STATUSES = ['proposal', 'in_progress', 'prototype', 'completed'];
const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'];

const optional = (field) => body(field).optional({ values: 'falsy' });

const requiredText = (field, label, max) =>
  body(field)
    .isString().withMessage(`${label} is required.`)
    .trim()
    .notEmpty().withMessage(`${label} is required.`)
    .isLength({ max }).withMessage(`${label} must be ${max} characters or fewer.`);

const optionalText = (field, label, max) =>
  optional(field)
    .isString().withMessage(`${label} must be text.`)
    .trim()
    .isLength({ max }).withMessage(`${label} must be ${max} characters or fewer.`);

const optionalDate = (field, label) =>
  optional(field)
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage(`${label} must be a valid date (YYYY-MM-DD).`);

const optionalInt = (field, label) =>
  optional(field)
    .isInt({ min: 0, max: 100000 }).withMessage(`${label} must be a whole number.`)
    .toInt();

const optionalBool = (field, label) =>
  body(field).optional()
    .isBoolean().withMessage(`${label} must be true or false.`)
    .toBoolean();

const optionalHttpsUrl = (field, label) =>
  optional(field)
    .isString().trim()
    .isLength({ max: 500 }).withMessage(`${label} must be 500 characters or fewer.`)
    .isURL({ protocols: ['https'], require_protocol: true })
    .withMessage(`${label} must be a full https:// link.`);

const email = (field = 'email') =>
  body(field)
    .isString().withMessage('Please provide a valid email address.')
    .trim()
    .isLength({ max: 190 }).withMessage('Email must be 190 characters or fewer.')
    .isEmail().withMessage('Please provide a valid email address.');

const idParam = param('id').isInt({ min: 1 }).withMessage('Invalid id.').toInt();

const endAfterStart = body('end_date').custom((end, { req }) => {
  if (end && req.body.start_date && end < req.body.start_date) {
    throw new Error('End date cannot be before the start date.');
  }
  return true;
});

const rules = {
  contact: [
    requiredText('name', 'Name', 120),
    email('email'),
    requiredText('subject', 'Subject', 180),
    requiredText('message', 'Message', 5000)
      .isLength({ min: 10 }).withMessage('Message must be at least 10 characters.')
  ],

  login: [
    email('email'),
    body('password')
      .isString().withMessage('Password is required.')
      .isLength({ min: 1, max: 200 }).withMessage('Password is required.')
  ],

  messageStatus: [
    idParam,
    body('status').isIn(MESSAGE_STATUSES)
      .withMessage(`Status must be one of: ${MESSAGE_STATUSES.join(', ')}.`)
  ],

  experience: [
    requiredText('job_title', 'Job title', 180),
    requiredText('organization', 'Organization', 180),
    optionalText('location', 'Location', 150),
    optionalDate('start_date', 'Start date'),
    optionalDate('end_date', 'End date'),
    endAfterStart,
    optionalText('description', 'Description', 5000),
    optionalInt('sort_order', 'Sort order')
  ],

  education: [
    requiredText('qualification', 'Qualification', 180),
    requiredText('institution', 'Institution', 180),
    optionalDate('start_date', 'Start date'),
    optionalDate('end_date', 'End date'),
    endAfterStart,
    optionalText('details', 'Details', 5000)
  ],

  skill: [
    requiredText('category', 'Category', 100),
    requiredText('skill_name', 'Skill name', 120),
    optionalInt('display_order', 'Display order')
  ],

  project: [
    requiredText('title', 'Title', 180),
    optional('slug')
      .isString().trim()
      .isLength({ max: 200 }).withMessage('Slug must be 200 characters or fewer.')
      .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .withMessage('Slug may only contain lowercase letters, numbers and hyphens.'),
    requiredText('summary', 'Summary', 500),
    optionalText('problem', 'Problem', 5000),
    optionalText('solution', 'Solution', 5000),
    optionalText('role', 'Role', 5000),
    body('technologies').optional()
      .isArray({ max: 20 }).withMessage('Technologies must be a list of up to 20 tags.'),
    body('technologies.*')
      .isString().withMessage('Each technology must be text.')
      .trim()
      .isLength({ min: 1, max: 40 }).withMessage('Each technology must be 1–40 characters.'),
    body('status').optional()
      .isIn(PROJECT_STATUSES)
      .withMessage(`Status must be one of: ${PROJECT_STATUSES.join(', ')}.`),
    optional('image_path')
      .isString().trim()
      .isLength({ max: 255 })
      .matches(/^\/assets\/images\/[A-Za-z0-9_\-/]+\.(webp|jpe?g|png)$/)
      .withMessage('Image path must look like /assets/images/projects/name.webp (webp, jpg or png).'),
    optionalHttpsUrl('repository_url', 'Repository link'),
    optionalHttpsUrl('demo_url', 'Live link'),
    optionalBool('featured', 'Featured'),
    optionalBool('is_published', 'Published')
  ],

  profile: [
    requiredText('full_name', 'Full name', 150),
    requiredText('headline', 'Headline', 200),
    requiredText('summary', 'Summary', 5000),
    optionalText('location_public', 'Public location', 150),
    optional('email_public')
      .isString().trim()
      .isLength({ max: 190 })
      .isEmail().withMessage('Public email must be a valid email address.'),
    optional('phone_public')
      .isString().trim()
      .matches(/^[0-9+()\-\s]{6,40}$/).withMessage('Public phone number is not valid.'),
    optional('cv_path')
      .isString().trim()
      .isLength({ max: 255 })
      .matches(/^\/assets\/cv\/[A-Za-z0-9_\-]+\.pdf$/)
      .withMessage('CV path must look like /assets/cv/file-name.pdf')
  ]
};

module.exports = { rules, idParam, PROJECT_STATUSES, MESSAGE_STATUSES };
