// MySQL connection pool (mysql2/promise). All queries go through this pool.
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

// Hosted databases usually require an encrypted connection: set DB_SSL=true.
// If the provider uses its own certificate authority, paste the CA certificate
// (PEM text) into DB_SSL_CA.
const ssl = process.env.DB_SSL === 'true'
  ? { rejectUnauthorized: true, ca: process.env.DB_SSL_CA || undefined }
  : undefined;

const pool = mysql.createPool({
  ssl,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  // Return DATE columns as 'YYYY-MM-DD' strings so time zones never shift them.
  dateStrings: ['DATE']
});

module.exports = pool;
