'use strict';

const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/residents
router.get('/', auth, async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT r.id, r.name, r.unit, r.phone, r.email, r.building_id,
              b.name AS building_name
       FROM residents r
       LEFT JOIN buildings b ON b.id = r.building_id
       ORDER BY r.name`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/residents
router.post('/', auth, async (req, res, next) => {
  try {
    const { name, unit, phone, email, building_id } = req.body;
    if (!name || !unit) {
      return res.status(400).json({ error: 'name e unit são obrigatórios' });
    }
    const { rows } = await db.query(
      `INSERT INTO residents (name, unit, phone, email, building_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, unit, phone || null, email || null, building_id || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/residents/:id
router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, unit, phone, email, building_id } = req.body;
    if (!name || !unit) {
      return res.status(400).json({ error: 'name e unit são obrigatórios' });
    }
    const { rows } = await db.query(
      `UPDATE residents
       SET name=$1, unit=$2, phone=$3, email=$4, building_id=$5, updated_at=NOW()
       WHERE id=$6
       RETURNING *`,
      [name, unit, phone || null, email || null, building_id || null, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Morador não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/residents/:id
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rowCount } = await db.query('DELETE FROM residents WHERE id=$1', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Morador não encontrado' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
