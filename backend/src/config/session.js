// Session configuration: sessions are stored in MySQL (table `sessions`).
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const pool = require('./database');

const isProduction = process.env.NODE_ENV === 'production';
const TWO_HOURS = 2 * 60 * 60 * 1000;

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET is missing or too short. Set a long random value in backend/.env');
}

const store = new MySQLStore(
  {
    // The table is created by database/schema.sql, so the app's database
    // user does not need CREATE privileges.
    createDatabaseTable: false,
    clearExpired: true,
    checkExpirationInterval: 15 * 60 * 1000,
    expiration: TWO_HOURS
  },
  pool
);

module.exports = session({
  name: 'pf.sid',
  secret: process.env.SESSION_SECRET,
  store,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    secure: isProduction,
    maxAge: TWO_HOURS
  }
});
