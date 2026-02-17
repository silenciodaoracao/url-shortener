import express from "express";
import cors from "cors";
import { nanoid } from "nanoid";
import pool from "./db.js";

const app = express();
const PORT = process.env.API_PORT || 3001;

app.use(cors());
app.use(express.json());

// Shorten a URL
app.post("/api/shorten", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: "Invalid URL" });
  }

  const shortCode = nanoid(7);

  try {
    const result = await pool.query(
      "INSERT INTO urls (original_url, short_code) VALUES ($1, $2) RETURNING *",
      [url, shortCode]
    );
    const row = result.rows[0];
    res.status(201).json({
      id: row.id,
      originalUrl: row.original_url,
      shortCode: row.short_code,
      shortUrl: `http://localhost:${PORT}/${row.short_code}`,
      clicks: row.clicks,
      createdAt: row.created_at,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to shorten URL" });
  }
});

// List all URLs
app.get("/api/urls", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM urls ORDER BY created_at DESC"
    );
    res.json(
      result.rows.map((row) => ({
        id: row.id,
        originalUrl: row.original_url,
        shortCode: row.short_code,
        shortUrl: `http://localhost:${PORT}/${row.short_code}`,
        clicks: row.clicks,
        createdAt: row.created_at,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch URLs" });
  }
});

// Redirect
app.get("/:code", async (req, res) => {
  const { code } = req.params;

  try {
    const result = await pool.query(
      "UPDATE urls SET clicks = clicks + 1 WHERE short_code = $1 RETURNING original_url",
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "URL not found" });
    }

    res.redirect(301, result.rows[0].original_url);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
