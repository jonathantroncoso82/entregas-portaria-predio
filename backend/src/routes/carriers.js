'use strict';

const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/carriers
router.get('/', auth, async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, name, cnpj, phone, email, created_at FROM carriers ORDER BY name ASC'
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/carriers
router.post('/', auth, async (req, res, next) => {
  try {
    const { name, cnpj, phone, email } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Nome da transportadora é obrigatório' });
    }
    const result = await db.query(
      `INSERT INTO carriers (name, cnpj, phone, email)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, cnpj, phone, email, created_at`,
      [name, cnpj || null, phone || null, email || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/carriers/:id
router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, cnpj, phone, email } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Nome da transportadora é obrigatório' });
    }
    const result = await db.query(
      `UPDATE carriers SET name=$1, cnpj=$2, phone=$3, email=$4, updated_at=NOW()
       WHERE id=$5
       RETURNING id, name, cnpj, phone, email, created_at, updated_at`,
      [name, cnpj || null, phone || null, email || null, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Transportadora não encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/carriers/:id
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM carriers WHERE id=$1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Transportadora não encontrada' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
