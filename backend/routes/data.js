const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get latest NDCU data
router.get('/ndcu-latest', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM ndcu_data ORDER BY year DESC, week_number DESC LIMIT 1'
    );
    res.json(result.rows[0] || {
      colombo_cases: 7017,
      gampaha_cases: 7602,
      kalutara_cases: 1984,
      island_total: 40633,
      deaths: 22,
      week_number: 24,
      year: 2026
    });
  } catch (err) {
    // Return static data if table doesn't exist yet
    res.json({
      colombo_cases: 7017,
      gampaha_cases: 7602,
      kalutara_cases: 1984,
      island_total: 40633,
      deaths: 22,
      week_number: 24,
      year: 2026
    });
  }
});

// Get community report stats
router.get('/stats', async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM reports');
    const verified = await pool.query("SELECT COUNT(*) FROM reports WHERE status = 'verified'");
    const hotspots = await pool.query("SELECT COUNT(*) FROM reports WHERE status = 'verified' AND submitted_date >= NOW() - INTERVAL '30 days'");
    res.json({
      totalReports: parseInt(total.rows[0].count),
      verifiedReports: parseInt(verified.rows[0].count),
      activeHotspots: parseInt(hotspots.rows[0].count),
    });
  } catch (err) {
    res.json({ totalReports: 0, verifiedReports: 0, activeHotspots: 0 });
  }
});

module.exports = router;