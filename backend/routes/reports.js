const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ── Western Province boundary check ──
const WP = { minLat: 6.32, maxLat: 7.33, minLng: 79.81, maxLng: 80.39 };
const inWP = (lat, lng) =>
  lat >= WP.minLat && lat <= WP.maxLat &&
  lng >= WP.minLng && lng <= WP.maxLng;

// ── File upload setup ──
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /jpeg|jpg|png|webp/i.test(file.mimetype)),
});

const uploadFields = upload.fields([
  { name: 'image_0', maxCount: 1 },
  { name: 'image_1', maxCount: 1 },
  { name: 'image_2', maxCount: 1 },
  { name: 'image_3', maxCount: 1 },
  { name: 'image_4', maxCount: 1 },
]);

// ════════════════════════════════════════════════
// GET /api/reports  — live map markers
// ════════════════════════════════════════════════
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        report_id, report_type, description,
        district, status, image_url, submitted_date,
        COALESCE(latitude,  ST_Y(location::geometry)) AS lat,
        COALESCE(longitude, ST_X(location::geometry)) AS lng
      FROM reports
      ORDER BY submitted_date DESC
      LIMIT 200
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('GET /reports error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════════════
// POST /api/reports  — submit new community report
// ════════════════════════════════════════════════
router.post('/', (req, res) => {
  uploadFields(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    try {
      const {
        report_type, description, latitude, longitude,
        district, reporter_name, reporter_contact,
      } = req.body;

      if (!report_type || !latitude || !longitude) {
        return res.status(400).json({ error: 'report_type, latitude and longitude are required' });
      }

      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);

      if (isNaN(lat) || isNaN(lng)) {
        return res.status(400).json({ error: 'Invalid coordinates' });
      }
      if (!inWP(lat, lng)) {
        return res.status(400).json({
          error: 'Location must be within Western Province (Colombo, Gampaha or Kalutara)',
        });
      }

      // Collect uploaded photo URLs
      const imageUrls = [];
      for (let i = 0; i < 5; i++) {
        const f = req.files?.[`image_${i}`];
        if (f?.[0]) imageUrls.push(`/uploads/${f[0].filename}`);
      }
      const image_url = imageUrls.length > 0 ? imageUrls.join(',') : null;

      const result = await pool.query(`
        INSERT INTO reports
          (report_type, description, image_url, location,
           latitude, longitude, district, status,
           photo_count, reporter_name, reporter_contact, submitted_date)
        VALUES
          ($1, $2, $3,
           ST_SetSRID(ST_MakePoint($4, $5), 4326),
           $5, $4,
           $6, 'pending', $7, $8, $9, NOW())
        RETURNING report_id, submitted_date
      `, [
        report_type, description, image_url,
        lng, lat,
        district, imageUrls.length,
        reporter_name || null, reporter_contact || null,
      ]);

      console.log(`✅ New report #${result.rows[0].report_id} — ${report_type} in ${district} (${lat}, ${lng})`);
      res.status(201).json({
        success: true,
        report_id: result.rows[0].report_id,
        submitted_date: result.rows[0].submitted_date,
        photo_count: imageUrls.length,
        message: 'Report submitted successfully',
      });
    } catch (err) {
      console.error('POST /reports error:', err.message);
      res.status(500).json({ error: err.message });
    }
  });
});

// ════════════════════════════════════════════════
// GET /api/admin/reports  — admin panel list
// IMPORTANT: this route must come BEFORE /:id routes
// ════════════════════════════════════════════════
router.get('/admin/all', async (req, res) => {
  try {
    const { status, district, page = '1', limit = '15' } = req.query;
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const offset   = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }
    if (district && district !== 'all') {
      params.push(district);
      conditions.push(`district = $${params.length}`);
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    // Total count
    const countRes = await pool.query(
      `SELECT COUNT(*) FROM reports ${where}`,
      params
    );
    const total = parseInt(countRes.rows[0].count);

    // Paginated rows
    const rowParams = [...params, limitNum, offset];
    const dataRes = await pool.query(`
      SELECT
        report_id, report_type, description,
        image_url, district, status,
        submitted_date, verified_at,
        reporter_name, reporter_contact,
        photo_count,
        COALESCE(latitude,  ST_Y(location::geometry)) AS lat,
        COALESCE(longitude, ST_X(location::geometry)) AS lng
      FROM reports
      ${where}
      ORDER BY submitted_date DESC
      LIMIT $${rowParams.length - 1} OFFSET $${rowParams.length}
    `, rowParams);

    res.json({
      reports: dataRes.rows,
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    console.error('GET /admin/all error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════════════
// PATCH /api/admin/reports/:id/status  — verify / reject
// ════════════════════════════════════════════════
router.patch('/admin/:id/status', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (!['pending', 'verified', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'status must be pending, verified or rejected' });
    }

    const result = await pool.query(`
      UPDATE reports
      SET
        status = $1,
        verified_at = CASE WHEN $1 = 'verified' THEN NOW() ELSE NULL END
      WHERE report_id = $2
      RETURNING report_id, status, verified_at
    `, [status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Report #${id} not found` });
    }

    console.log(`✅ Report #${id} status → ${status}`);
    res.json({ success: true, report: result.rows[0] });
  } catch (err) {
    console.error('PATCH /admin/:id/status error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════════════
// DELETE /api/admin/reports/:id  — delete report
// ════════════════════════════════════════════════
router.delete('/admin/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pool.query(
      'DELETE FROM reports WHERE report_id = $1 RETURNING report_id',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: `Report #${id} not found` });
    }
    console.log(`🗑️  Report #${id} deleted`);
    res.json({ success: true, deleted_id: id });
  } catch (err) {
    console.error('DELETE /admin/:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;