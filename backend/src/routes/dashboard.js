'use strict';

const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/dashboard/resumo
router.get('/resumo', auth, async (req, res) => {
  try {
    const totalEntregas = await pool.query('SELECT COUNT(*) AS total FROM entregas');
    const pendentes = await pool.query(
      "SELECT COUNT(*) AS total FROM entregas WHERE status = 'pendente'"
    );
    const retiradas = await pool.query(
      "SELECT COUNT(*) AS total FROM entregas WHERE status = 'retirado'"
    );
    const hoje = await pool.query(
      "SELECT COUNT(*) AS total FROM entregas WHERE DATE(recebido_em) = CURRENT_DATE"
    );

    res.json({
      total_entregas: parseInt(totalEntregas.rows[0].total, 10),
      pendentes: parseInt(pendentes.rows[0].total, 10),
      retiradas: parseInt(retiradas.rows[0].total, 10),
      recebidas_hoje: parseInt(hoje.rows[0].total, 10),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar resumo.' });
  }
});

module.exports = router;
