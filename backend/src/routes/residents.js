const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/residents
router.get('/', auth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, apartment, block, phone, email, active, created_at FROM residents WHERE active = true ORDER BY name ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/residents/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, apartment, block, phone, email, active, created_at FROM residents WHERE id = $1',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Morador não encontrado.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/residents
router.post('/', auth, async (req, res, next) => {
  try {
    const { name, apartment, block, phone, email } = req.body;
    if (!name || !apartment) {
      return res.status(400).json({ error: 'Nome e apartamento são obrigatórios.' });
    }
    const { rows } = await pool.query(
      `INSERT INTO residents (name, apartment, block, phone, email)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, apartment, block, phone, email, active, created_at`,
      [name, apartment, block || null, phone || null, email || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/residents/:id
router.put('/:id', auth, async (req, res, next) => {
  try {
    const { name, apartment, block, phone, email, active } = req.body;
    const { rows } = await pool.query(
      `UPDATE residents
       SET name = COALESCE($1, name),
           apartment = COALESCE($2, apartment),
           block = COALESCE($3, block),
           phone = COALESCE($4, phone),
           email = COALESCE($5, email),
           active = COALESCE($6, active),
           updated_at = NOW()
       WHERE id = $7
       RETURNING id, name, apartment, block, phone, email, active, created_at, updated_at`,
      [name, apartment, block, phone, email, active, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Morador não encontrado.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/residents/:id  (soft delete)
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'UPDATE residents SET active = false, updated_at = NOW() WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Morador não encontrado.' });
    res.json({ message: 'Morador desativado com sucesso.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
