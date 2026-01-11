const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "database.sqlite");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("DB error:", err.message);
  } else {
    console.log("SQLite connected");
  }
});
db.all(
  "SELECT name FROM sqlite_master WHERE type='table'",
  (err, rows) => console.log("Tables:", rows)
);


module.exports = db;
