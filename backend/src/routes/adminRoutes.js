const express = require('express');
const rateLimit = require('express-rate-limit');

const validateRequest = require('../middleware/validateRequest');
const { requireAdmin, requireAjaxHeader } = require('../middleware/authMiddleware');
const { rules, idParam } = require('../utils/validators');

const admin = require('../controllers/adminController');
const profile = require('../controllers/profileController');
const projects = require('../controllers/projectController');
const experiences = require('../controllers/experienceController');
const education = require('../controllers/educationController');
const skills = require('../controllers/skillController');

const router = express.Router();

// At most 10 sign-in attempts per 15 minutes from one address.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many sign-in attempts. Please try again later.' }
});

router.use(requireAjaxHeader);

// The only admin route that does not need a session.
router.post('/login', loginLimiter, rules.login, validateRequest, admin.login);

// Everything below requires a signed-in administrator.
router.use(requireAdmin);

router.post('/logout', admin.logout);
router.get('/me', admin.me);

router.get('/messages', admin.listMessages);
router.patch('/messages/:id', rules.messageStatus, validateRequest, admin.updateMessageStatus);

router.put('/profile', rules.profile, validateRequest, profile.updateProfile);

router.get('/projects', projects.listAll);
router.post('/projects', rules.project, validateRequest, projects.create);
router.put('/projects/:id', idParam, rules.project, validateRequest, projects.update);
router.delete('/projects/:id', idParam, validateRequest, projects.remove);

// Experiences, education and skills share the same create/update/delete shape.
function crudRoutes(path, controller, rule) {
  router.post(path, rule, validateRequest, controller.create);
  router.put(`${path}/:id`, idParam, rule, validateRequest, controller.update);
  router.delete(`${path}/:id`, idParam, validateRequest, controller.remove);
}
crudRoutes('/experiences', experiences, rules.experience);
crudRoutes('/education', education, rules.education);
crudRoutes('/skills', skills, rules.skill);

module.exports = router;
