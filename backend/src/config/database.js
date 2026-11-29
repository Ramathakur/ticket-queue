const Database = require("better-sqlite3");
const path = require("path");

// Use test database when DB_PATH is provided;
// otherwise use the supplied assessment database.
const databasePath =
  process.env.DB_PATH ||
  path.resolve(__dirname, "../../../database/ticket-assessment-data.sqlite");

const db = new Database(databasePath);

db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

console.log("SQLite database connected successfully");

module.exports = db;
