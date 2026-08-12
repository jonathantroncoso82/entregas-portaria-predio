'use strict';

const { Router } = require('express');
const pool = require('../db');

const router = Router();

// GET /api/destinatarios
router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nome, apartamento, bloco, telefone, email, ativo, criado_em FROM destinatarios WHERE ativo = true ORDER BY nome ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/destinatarios
router.post('/', async (req, res, next) => {
  const { nome, apartamento, bloco, telefone, email } = req.body;

  if (!nome || !apartamento) {
    return res.status(400).json({ error: 'Campos obrigatórios: nome, apartamento' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO destinatarios (nome, apartamento, bloco, telefone, email)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nome, apartamento, bloco, telefone, email, ativo, criado_em`,
      [nome, apartamento, bloco || null, telefone || null, email || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
