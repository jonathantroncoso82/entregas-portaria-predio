'use strict';

const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/buildings
router.get('/', auth, async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, name, address, created_at FROM buildings ORDER BY name ASC'
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/buildings
router.post('/', auth, async (req, res, next) => {
  try {
    const { name, address } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Nome do prédio é obrigatório' });
    }
    const result = await db.query(
      'INSERT INTO buildings (name, address) VALUES ($1, $2) RETURNING id, name, address, created_at',
      [name, address || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/buildings/:id
router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, address } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Nome do prédio é obrigatório' });
    }
    const result = await db.query(
      'UPDATE buildings SET name=$1, address=$2 WHERE id=$3 RETURNING id, name, address, created_at',
      [name, address || null, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/buildings/:id
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM buildings WHERE id=$1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
