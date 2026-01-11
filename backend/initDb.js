const db = require("./src/db");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    password TEXT,
    created_at TEXT
  );

  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    name TEXT,
    created_at TEXT
  );

  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    project_id TEXT,
    filename TEXT,
    extracted_text TEXT,
    status TEXT,
    created_at TEXT,
    extracted_at TEXT
  );
`, (err) => {
  if (err) {
    console.error("DB init failed:", err);
  } else {
    console.log("✅ Database tables created successfully");
  }
  process.exit(0);
});
