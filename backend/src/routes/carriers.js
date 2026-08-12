const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/carriers
router.get('/', auth, async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, name, phone, created_at FROM carriers ORDER BY name ASC'
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/carriers
router.post('/', auth, async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Nome da transportadora é obrigatório.' });
    }
    const result = await pool.query(
      'INSERT INTO carriers (name, phone) VALUES ($1, $2) RETURNING id, name, phone, created_at',
      [name.trim(), phone ? phone.trim() : null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
