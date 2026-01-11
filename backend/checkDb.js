const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database.db", (err) => {
  if (err) {
    console.error("❌ Failed to open DB", err);
  } else {
    console.log("✅ Connected to database");
  }
});

db.all("SELECT * FROM documents", [], (err, rows) => {
  if (err) {
    console.error("❌ Query error", err);
  } else {
    console.log("📄 Documents table data:");
    console.table(rows);
  }
  db.close();
});
