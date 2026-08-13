const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/search/deliveries
// Query params: q, status, carrier_id, resident_id, date_from, date_to, page, limit
router.get('/deliveries', auth, async (req, res, next) => {
  try {
    const {
      q = '',
      status,
      carrier_id,
      resident_id,
      date_from,
      date_to,
      page = 1,
      limit = 20,
    } = req.query;

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const params = [];
    const conditions = [];

    if (q) {
      params.push(`%${q}%`);
      const idx = params.length;
      conditions.push(
        `(d.tracking_code ILIKE $${idx} OR d.description ILIKE $${idx} OR r.name ILIKE $${idx} OR c.name ILIKE $${idx})`
      );
    }

    if (status) {
      params.push(status);
      conditions.push(`d.status = $${params.length}`);
    }

    if (carrier_id) {
      params.push(parseInt(carrier_id, 10));
      conditions.push(`d.carrier_id = $${params.length}`);
    }

    if (resident_id) {
      params.push(parseInt(resident_id, 10));
      conditions.push(`d.resident_id = $${params.length}`);
    }

    if (date_from) {
      params.push(date_from);
      conditions.push(`d.received_at >= $${params.length}::date`);
    }

    if (date_to) {
      params.push(date_to);
      conditions.push(`d.received_at < ($${params.length}::date + interval '1 day')`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM deliveries d
       LEFT JOIN residents r ON d.resident_id = r.id
       LEFT JOIN carriers c ON d.carrier_id = c.id
       ${where}`,
      params
    );

    params.push(parseInt(limit, 10));
    params.push(offset);

    const dataResult = await pool.query(
      `SELECT
         d.id,
         d.tracking_code,
         d.description,
         d.status,
         d.received_at,
         d.picked_up_at,
         d.notes,
         r.id   AS resident_id,
         r.name AS resident_name,
         r.unit AS resident_unit,
         c.id   AS carrier_id,
         c.name AS carrier_name
       FROM deliveries d
       LEFT JOIN residents r ON d.resident_id = r.id
       LEFT JOIN carriers  c ON d.carrier_id  = c.id
       ${where}
       ORDER BY d.received_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);

    res.json({
      data: dataResult.rows,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
