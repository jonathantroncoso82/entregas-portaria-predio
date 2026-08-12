const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/deliveries/stats  — must be declared BEFORE /:id
router.get('/stats', auth, async (req, res, next) => {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM deliveries');
    const pending = await pool.query("SELECT COUNT(*) FROM deliveries WHERE status = 'pending'");
    const pickedUp = await pool.query("SELECT COUNT(*) FROM deliveries WHERE status = 'picked_up'");
    const today = await pool.query(
      "SELECT COUNT(*) FROM deliveries WHERE DATE(received_at) = CURRENT_DATE"
    );
    res.json({
      total: parseInt(total.rows[0].count, 10),
      pending: parseInt(pending.rows[0].count, 10),
      picked_up: parseInt(pickedUp.rows[0].count, 10),
      today: parseInt(today.rows[0].count, 10),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/deliveries
router.get('/', auth, async (req, res, next) => {
  try {
    const { status, resident_id } = req.query;
    let query = `
      SELECT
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
        r.phone AS resident_phone,
        c.id   AS carrier_id,
        c.name AS carrier_name,
        u.name AS received_by_name
      FROM deliveries d
      JOIN residents r ON d.resident_id = r.id
      LEFT JOIN carriers c ON d.carrier_id = c.id
      LEFT JOIN users u ON d.received_by = u.id
    `;
    const params = [];
    const conditions = [];

    if (status) {
      params.push(status);
      conditions.push(`d.status = $${params.length}`);
    }
    if (resident_id) {
      params.push(resident_id);
      conditions.push(`d.resident_id = $${params.length}`);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY d.received_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/deliveries
router.post('/', auth, async (req, res, next) => {
  try {
    const { resident_id, carrier_id, tracking_code, description, notes } = req.body;
    if (!resident_id) {
      return res.status(400).json({ error: 'Morador (resident_id) é obrigatório.' });
    }

    const residentCheck = await pool.query('SELECT id FROM residents WHERE id = $1', [resident_id]);
    if (residentCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Morador não encontrado.' });
    }

    const result = await pool.query(
      `INSERT INTO deliveries (resident_id, carrier_id, tracking_code, description, notes, received_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, resident_id, carrier_id, tracking_code, description, status, received_at, notes`,
      [
        resident_id,
        carrier_id || null,
        tracking_code ? tracking_code.trim() : null,
        description ? description.trim() : null,
        notes ? notes.trim() : null,
        req.user.id,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /api/deliveries/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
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
        r.phone AS resident_phone,
        c.id   AS carrier_id,
        c.name AS carrier_name,
        u.name AS received_by_name
      FROM deliveries d
      JOIN residents r ON d.resident_id = r.id
      LEFT JOIN carriers c ON d.carrier_id = c.id
      LEFT JOIN users u ON d.received_by = u.id
      WHERE d.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/deliveries/:id/pickup
router.put('/:id/pickup', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const check = await pool.query('SELECT id, status FROM deliveries WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada.' });
    }
    if (check.rows[0].status === 'picked_up') {
      return res.status(409).json({ error: 'Entrega já foi retirada.' });
    }
    const result = await pool.query(
      `UPDATE deliveries
       SET status = 'picked_up', picked_up_at = NOW()
       WHERE id = $1
       RETURNING id, status, picked_up_at`,
      [id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
