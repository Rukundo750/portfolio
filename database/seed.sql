-- Initial portfolio content. Run ONCE, after schema.sql:
--   mysql -u root -p --default-character-set=utf8mb4 < database/seed.sql
-- Everything here can be changed afterwards from the admin dashboard.

SET NAMES utf8mb4;
USE rukundo_portfolio;

-- ---------------------------------------------------------------- Profile
-- email_public, phone_public and cv_path are left empty on purpose: the owner
-- decides what becomes public (Admin > Profile).
INSERT INTO profile (full_name, headline, summary, location_public, email_public, phone_public, cv_path)
VALUES (
  'Rukundo Ishimwe François',
  'Full-Stack Developer | IT Technician | ICT Support | Systems and Network Support',
  'I am a full-stack developer and IT professional based in Kigali. I build web applications from the database to the browser, and I have practical experience supporting ICT devices, users, systems and operational records. I enjoy solving technical problems, learning new technologies and building practical digital solutions.',
  'Kigali, Rwanda',
  NULL, NULL, NULL
);

-- ------------------------------------------------------------- Experience
INSERT INTO experiences (job_title, organization, location, start_date, end_date, description, sort_order) VALUES
(
  'IT Support Technician – ICT in Education Department',
  'Rwanda Basic Education Board (REB)',
  'Kigali, Rwanda',
  '2024-11-01', NULL,
  'Configure and manage ICT devices using Microsoft Intune.\nSupport the ICTE-MIS system and keep its data accurate.\nContribute to web development work on the CoreMIS platform.\nProvide day-to-day technical support to users.\nMaintain ICT asset documentation.',
  0
),
(
  'IT Technician Intern',
  'District of Muhanga',
  'Muhanga, Rwanda',
  '2024-09-01', '2024-11-30',
  'Assisted with server performance checks and network connectivity.\nSupported backups and device setup.\nHelped troubleshoot user issues and maintain ICT records.',
  0
),
(
  'Marketing Assistant',
  'Grace Supermarket',
  'Kibagabaga, Kigali',
  '2024-06-01', '2024-08-31',
  'Supported product arrangement and stock management.\nEngaged with customers and helped run promotions.\nTracked products and sales activity.',
  0
),
(
  'Network & Software Support Intern',
  'BDF Muhanga Branch',
  'Muhanga, Rwanda',
  '2019-08-01', '2019-10-31',
  'Installed and updated software.\nSupported internal network operations and user troubleshooting.',
  0
);

-- -------------------------------------------------------------- Education
INSERT INTO education (qualification, institution, start_date, end_date, details) VALUES
('Advanced Diploma in Information Technology', 'IPRC Kigali', '2022-01-01', '2025-12-31', NULL),
('A2 Diploma in Software Development', 'Ecole Secondaire Rubengera', '2019-01-01', '2022-12-31', NULL);

-- ----------------------------------------------------------------- Skills
INSERT INTO skills (category, skill_name, display_order) VALUES
('Full-stack development', 'JavaScript', 10),
('Full-stack development', 'Node.js', 11),
('Full-stack development', 'Express.js', 12),
('Full-stack development', 'MySQL', 13),
('Full-stack development', 'HTML5 and CSS3', 14),
('Full-stack development', 'Bootstrap', 15),
('Full-stack development', 'REST API development', 16),
('ICT support', 'ICT device configuration and support', 20),
('ICT support', 'Microsoft Intune device management', 21),
('ICT support', 'System troubleshooting', 22),
('ICT support', 'User support', 23),
('Systems and networks', 'Network support', 30),
('Systems and networks', 'Software installation and updates', 31),
('Systems and networks', 'Backups and device setup', 32),
('Operations', 'Inventory, asset and record management', 40),
('Operations', 'Reporting and workplace organization', 41),
('Operations', 'Battery and equipment handling', 42),
('Operations', 'Safety and operational compliance', 43),
('Communication', 'Customer service', 50),
('Communication', 'Clear written and spoken communication', 51),
('Languages', 'Kinyarwanda – Fluent', 60),
('Languages', 'English – Proficient', 61),
('Languages', 'French – Basic', 62);

-- --------------------------------------------------------------- Projects
-- NOTE FOR THE OWNER: the problem / solution / technology details of CoreMIS
-- and Sokoni are intentionally short. Complete them in Admin > Projects with
-- what you actually built.
INSERT INTO projects
  (title, slug, summary, problem, solution, role, technologies, status, repository_url, demo_url, featured, is_published)
VALUES
(
  'CoreMIS – Rwanda Basic Education Board',
  'coremis-reb',
  'A management information system for Rwanda Basic Education Board (REB), live at coremis.reb.rw. I worked on it as a full-stack developer.',
  NULL,
  NULL,
  'Full-stack developer – worked on both the frontend and the backend of the platform.',
  '[]',
  'completed',
  NULL, 'https://coremis.reb.rw/', TRUE, TRUE
),
(
  'Sokoni – Online Marketplace',
  'sokoni-online-marketplace',
  'An online marketplace for buying and selling products and finding local stores, live at sokoni.rw. I worked on it as a full-stack developer.',
  NULL,
  NULL,
  'Full-stack developer – worked on both the frontend and the backend of the platform.',
  '[]',
  'completed',
  NULL, 'https://sokoni.rw', TRUE, TRUE
),
(
  'Patient Alert and Vital Monitoring System',
  'patient-alert-vital-monitoring-system',
  'A prototype that monitors patient vital signs with sensors and lets a patient call for help with an alert button, with a dashboard and notifications for caregivers.',
  'Caregivers cannot watch every patient all the time, so a change in condition or a call for help can be noticed late.',
  'An ESP32-based device reads sensors and an alert button, then sends the readings to a web dashboard that shows them and raises notifications. The prototype runs on simulated and demo data; it is not a certified medical device and makes no claim of clinical accuracy.',
  'Designed and built the prototype, covering both the device side and the dashboard.',
  '["ESP32", "Sensors", "Web dashboard", "Notifications"]',
  'prototype',
  NULL, NULL, TRUE, TRUE
),
(
  'Smart Medical Reminder System',
  'smart-medical-reminder-system',
  'A reminder system proposed for GoodLife Clinics to manage medicine schedules, send reminders and track missed doses.',
  'Patients forget to take medicine on time, and clinic staff have no simple way to see which reminders were missed.',
  'Medicine schedule management, a reminder workflow, missed-reminder tracking and administrator functions. No real patient data is used.',
  NULL,
  '["JavaScript", "Node.js", "Express.js", "MySQL"]',
  'proposal',
  NULL, NULL, FALSE, TRUE
),
(
  'IoT Environmental Monitoring System',
  'iot-environmental-monitoring-system',
  'Temperature and humidity monitoring with warning indicators for a controlled environment.',
  NULL, NULL, NULL,
  '[]',
  'prototype',
  NULL, NULL, FALSE, FALSE
);
