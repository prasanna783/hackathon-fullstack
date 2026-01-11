const express = require("express");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const db = require("../db");

const router = express.Router();

// Memory storage — no files are saved on disk
const upload = multer({ storage: multer.memoryStorage() });

/**
 * POST /projects/:projectId/documents
 * Upload document
 */
router.post(
  "/projects/:projectId/documents",
  upload.single("file"), // auth temporarily bypassed
  (req, res) => {
    try {
      const { projectId } = req.params;

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const documentId = uuidv4();

      db.run(
        `INSERT INTO documents 
        (id, project_id, filename, extracted_text, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          documentId,
          projectId,
          req.file.originalname,
          null,
          "uploaded",
          new Date().toISOString(),
        ],
        (err) => {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: "Upload failed" });
          }

          // Respond immediately after upload
          res.json({
            message: "File uploaded successfully",
            documentId,
            filename: req.file.originalname,
          });
        }
      );
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Upload failed" });
    }
  }
);

/**
 * POST /documents/:documentId/extract
 * Extract text (placeholder) and save to SQLite
 */
router.post("/:documentId/extract", (req, res) => {
  try {
    const { documentId } = req.params;

    const extractedText = "This is the extracted text"; // placeholder
    const extractedAt = new Date().toISOString();

    db.run(
      `UPDATE documents 
       SET extracted_text = ?, status = ?, extracted_at = ?
       WHERE id = ?`,
      [extractedText, "extracted", extractedAt, documentId],
      function (err) {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Extraction failed" });
        }

        if (this.changes === 0) {
          return res.status(404).json({ message: "Document not found" });
        }

        res.json({
          message: "Extraction completed successfully",
          documentId,
          extracted_text: extractedText,
        });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Extraction failed" });
  }
});

/**
 * GET /projects/:projectId/documents
 * List all documents for a project
 */
router.get("/projects/:projectId/documents", (req, res) => {
  const { projectId } = req.params;

  db.all(
    "SELECT id, filename, status, extracted_text, created_at, extracted_at FROM documents WHERE project_id = ?",
    [projectId],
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
