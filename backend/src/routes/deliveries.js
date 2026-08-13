'use strict';

const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/deliveries
router.get('/', auth, async (req, res, next) => {
  try {
    const { status, resident_id, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = [];
    const params = [];

    if (status) {
      params.push(status);
      conditions.push(`d.status = $${params.length}`);
    }
    if (resident_id) {
      params.push(resident_id);
      conditions.push(`d.resident_id = $${params.length}`);
    }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
    params.push(parseInt(limit));
    params.push(offset);

    const sql = `
      SELECT
        d.id, d.tracking_code, d.status, d.notes,
        d.received_at, d.collected_at, d.created_at,
        r.name AS resident_name, r.unit AS resident_unit,
        b.name AS building_name,
        c.name AS carrier_name
      FROM deliveries d
      LEFT JOIN residents r ON r.id = d.resident_id
      LEFT JOIN buildings b ON b.id = r.building_id
      LEFT JOIN carriers c ON c.id = d.carrier_id
      ${where}
      ORDER BY d.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const result = await db.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/deliveries/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT
        d.id, d.tracking_code, d.status, d.notes,
        d.received_at, d.collected_at, d.created_at,
        d.resident_id, d.carrier_id,
        r.name AS resident_name, r.unit AS resident_unit,
        b.name AS building_name, b.id AS building_id,
        c.name AS carrier_name
      FROM deliveries d
      LEFT JOIN residents r ON r.id = d.resident_id
      LEFT JOIN buildings b ON b.id = r.building_id
      LEFT JOIN carriers c ON c.id = d.carrier_id
      WHERE d.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }

    const itemsResult = await db.query(
      `SELECT id, description, quantity FROM delivery_items WHERE delivery_id = $1`,
      [id]
    );

    const delivery = result.rows[0];
    delivery.items = itemsResult.rows;
    res.json(delivery);
  } catch (err) {
    next(err);
  }
});

// POST /api/deliveries
router.post('/', auth, async (req, res, next) => {
  try {
    const { resident_id, carrier_id, tracking_code, notes, items } = req.body;

    if (!resident_id) {
      return res.status(400).json({ error: 'resident_id é obrigatório' });
    }

    const result = await db.query(
      `INSERT INTO deliveries (resident_id, carrier_id, tracking_code, notes, status, received_at)
       VALUES ($1, $2, $3, $4, 'pending', NOW())
       RETURNING *`,
      [resident_id, carrier_id || null, tracking_code || null, notes || null]
    );

    const delivery = result.rows[0];

    if (Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        await db.query(
          `INSERT INTO delivery_items (delivery_id, description, quantity) VALUES ($1, $2, $3)`,
          [delivery.id, item.description, item.quantity || 1]
        );
      }
    }

    res.status(201).json(delivery);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/deliveries/:id/status
router.patch('/:id/status', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'notified', 'collected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status inválido. Use: ${validStatuses.join(', ')}` });
    }

    const collected_at = status === 'collected' ? 'NOW()' : 'collected_at';
    const result = await db.query(
      `UPDATE deliveries
       SET status = $1, collected_at = ${status === 'collected' ? 'NOW()' : 'collected_at'}, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
