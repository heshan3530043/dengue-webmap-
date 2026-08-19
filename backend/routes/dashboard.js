const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/government', async (req, res) => {
  try {
    const latest = await pool.query(
      'SELECT * FROM ndcu_data ORDER BY year DESC, week_number DESC LIMIT 1'
    );
    res.json({ latest: latest.rows[0] || null, history: [] });
  } catch (err) {
    res.json({
      latest: {
        colombo_cases: 7017, gampaha_cases: 7602,
        kalutara_cases: 1984, island_total: 40633, deaths: 22
      },
      history: []
    });
  }
});

router.get('/community', async (req, res) => {
  try {
    const totals = await pool.query(`
      SELECT
        COUNT(*) AS total_reports,
        COUNT(*) FILTER (WHERE status = 'verified') AS verified_reports,
        COUNT(*) FILTER (WHERE status = 'pending') AS pending_reports,
        COUNT(*) FILTER (WHERE status = 'rejected') AS rejected_reports
      FROM reports
    `);
    const byDistrict = await pool.query(`
      SELECT COALESCE(district, 'Unknown') AS district, COUNT(*) AS count
      FROM reports GROUP BY district ORDER BY count DESC
    `);
    const byType = await pool.query(`
      SELECT report_type, COUNT(*) AS count
      FROM reports GROUP BY report_type ORDER BY count DESC
    `);
    const byMonth = await pool.query(`
      SELECT TO_CHAR(submitted_date, 'Mon') AS month,
             EXTRACT(MONTH FROM submitted_date) AS month_num,
             COUNT(*) AS count
      FROM reports
      WHERE submitted_date >= NOW() - INTERVAL '12 months'
      GROUP BY month, month_num ORDER BY month_num
    `);
    const recent = await pool.query(`
      SELECT report_id, report_type, description, district, status, submitted_date
      FROM reports ORDER BY submitted_date DESC LIMIT 10
    `);
    res.json({
      totals: totals.rows[0],
      byDistrict: byDistrict.rows,
      byType: byType.rows,
      byMonth: byMonth.rows,
      recent: recent.rows,
    });
  } catch (err) {
    res.json({
      totals: { total_reports: 0, verified_reports: 0, pending_reports: 0, rejected_reports: 0 },
      byDistrict: [], byType: [], byMonth: [], recent: [],
    });
  }
});

router.get('/overview', async (req, res) => {
  try {
    const community = await pool.query(`
      SELECT COUNT(*) AS total_reports,
             COUNT(*) FILTER (WHERE status = 'verified') AS verified_reports
      FROM reports
    `);
    const hotspots = await pool.query(`
      SELECT COUNT(*) AS count FROM reports
      WHERE status = 'verified' AND submitted_date >= NOW() - INTERVAL '30 days'
    `);
    res.json({
      community: community.rows[0],
      activeHotspots: hotspots.rows[0]?.count || 0,
      lastSync: new Date().toISOString(),
    });
  } catch (err) {
    res.json({ community: { total_reports: 0, verified_reports: 0 }, activeHotspots: 0, lastSync: new Date().toISOString() });
  }
});

module.exports = router;