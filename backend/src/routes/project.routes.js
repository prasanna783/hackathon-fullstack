const express = require("express");
const { v4: uuidv4 } = require("uuid");
const auth = require("../middleware/auth");
const db = require("../db");

const router = express.Router();

/**
 * POST /projects
 * Create project
 */
router.post("/", auth, (req, res) => {
  const project = {
    id: uuidv4(),
    name: req.body.name,
    userId: req.userId,
    createdAt: new Date().toISOString(),
  };

  db.run(
    "INSERT INTO projects (id, name, user_id, created_at) VALUES (?, ?, ?, ?)",
    [project.id, project.name, project.userId, project.createdAt],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Project creation failed" });
      }
      res.json(project);
    }
  );
});

/**
 * GET /projects
 * Get projects for logged-in user
 */
router.get("/", auth, (req, res) => {
  db.all(
    "SELECT id, name, created_at FROM projects WHERE user_id = ?",
    [req.userId],
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Fetch failed" });
      }
      res.json(rows);
    }
  );
});

module.exports = router;
