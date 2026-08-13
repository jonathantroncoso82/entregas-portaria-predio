'use strict';

const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', auth, async (req, res, next) => {
  try {
    const totalDeliveries = await db.query('SELECT COUNT(*) AS count FROM deliveries');
    const pendingDeliveries = await db.query(
      "SELECT COUNT(*) AS count FROM deliveries WHERE status = 'pending'"
    );
    const collectedDeliveries = await db.query(
      "SELECT COUNT(*) AS count FROM deliveries WHERE status = 'collected'"
    );
    const todayDeliveries = await db.query(
      "SELECT COUNT(*) AS count FROM deliveries WHERE DATE(received_at) = CURRENT_DATE"
    );
    const recentDeliveries = await db.query(
      `SELECT d.id, d.tracking_code, d.status, d.received_at,
              r.name AS resident_name, r.unit,
              c.name AS carrier_name
       FROM deliveries d
       LEFT JOIN residents r ON d.resident_id = r.id
       LEFT JOIN carriers c ON d.carrier_id = c.id
       ORDER BY d.received_at DESC
       LIMIT 5`
    );

    res.json({
      total: parseInt(totalDeliveries.rows[0].count, 10),
      pending: parseInt(pendingDeliveries.rows[0].count, 10),
      collected: parseInt(collectedDeliveries.rows[0].count, 10),
      today: parseInt(todayDeliveries.rows[0].count, 10),
      recent: recentDeliveries.rows,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
