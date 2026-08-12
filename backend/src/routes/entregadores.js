'use strict';

const { Router } = require('express');
const pool = require('../db');

const router = Router();

// GET /api/entregadores
router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nome, empresa, documento, telefone, ativo, criado_em FROM entregadores WHERE ativo = true ORDER BY nome ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/entregadores
router.post('/', async (req, res, next) => {
  const { nome, empresa, documento, telefone } = req.body;

  if (!nome) {
    return res.status(400).json({ error: 'Campo obrigatório: nome' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO entregadores (nome, empresa, documento, telefone)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nome, empresa, documento, telefone, ativo, criado_em`,
      [nome, empresa || null, documento || null, telefone || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
