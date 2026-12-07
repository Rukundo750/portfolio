-- Rukundo Ishimwe François – portfolio database schema
-- Works on MySQL 8 and MariaDB 10.4+ (XAMPP).
-- Run once:  mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS rukundo_portfolio
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE rukundo_portfolio;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profile (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  headline VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  location_public VARCHAR(150),
  email_public VARCHAR(190),
  phone_public VARCHAR(40),
  cv_path VARCHAR(255),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS experiences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_title VARCHAR(180) NOT NULL,
  organization VARCHAR(180) NOT NULL,
  location VARCHAR(150),
  start_date DATE,
  end_date DATE NULL,            -- NULL means "Present"
  description TEXT,              -- one responsibility per line
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS education (
  id INT AUTO_INCREMENT PRIMARY KEY,
  qualification VARCHAR(180) NOT NULL,
  institution VARCHAR(180) NOT NULL,
  start_date DATE,
  end_date DATE NULL,
  details TEXT
);

CREATE TABLE IF NOT EXISTS skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  skill_name VARCHAR(120) NOT NULL,
  display_order INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  summary VARCHAR(500) NOT NULL,
  problem TEXT,
  solution TEXT,
  role TEXT,
  technologies JSON,
  status ENUM('proposal','in_progress','prototype','completed') DEFAULT 'in_progress',
  image_path VARCHAR(255),
  repository_url VARCHAR(500),
  demo_url VARCHAR(500),
  featured BOOLEAN DEFAULT FALSE,
  is_published BOOLEAN DEFAULT FALSE,   -- drafts stay visible in the admin area only
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_projects_published (is_published, featured)
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new','read','replied','archived') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_messages_status_date (status, created_at)
);

-- Administrator sessions (used by express-mysql-session).
CREATE TABLE IF NOT EXISTS sessions (
  session_id VARCHAR(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  expires INT UNSIGNED NOT NULL,
  data MEDIUMTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
  PRIMARY KEY (session_id)
);
