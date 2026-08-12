const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/entregadores - Listar todos os entregadores
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT e.*, u.nome as usuario_nome, u.email
       FROM entregadores e
       LEFT JOIN usuarios u ON e.usuario_id = u.id
       ORDER BY e.criado_em DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar entregadores:', error);
    res.status(500).json({ erro: 'Erro ao listar entregadores' });
  }
});

// GET /api/entregadores/:id - Obter entregador por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT e.*, u.nome as usuario_nome, u.email
       FROM entregadores e
       LEFT JOIN usuarios u ON e.usuario_id = u.id
       WHERE e.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Entregador não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter entregador:', error);
    res.status(500).json({ erro: 'Erro ao obter entregador' });
  }
});

// POST /api/entregadores - Criar novo entregador
router.post('/', verificarToken, async (req, res) => {
  try {
    const { usuario_id, veiculo, placa } = req.body;

    if (!usuario_id || !veiculo || !placa) {
      return res.status(400).json({ erro: 'Usuário ID, Veículo e Placa são obrigatórios' });
    }

    // Verificar se usuário existe
    const usuario = await db.query('SELECT id FROM usuarios WHERE id = $1', [usuario_id]);
    if (usuario.rows.length === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    const result = await db.query(
      'INSERT INTO entregadores (usuario_id, veiculo, placa) VALUES ($1, $2, $3) RETURNING *',
      [usuario_id, veiculo, placa]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar entregador:', error);
    res.status(500).json({ erro: 'Erro ao criar entregador' });
  }
});

// PUT /api/entregadores/:id - Atualizar entregador
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { usuario_id, veiculo, placa } = req.body;

    const result = await db.query(
      `UPDATE entregadores
       SET usuario_id = COALESCE($1, usuario_id),
           veiculo = COALESCE($2, veiculo),
           placa = COALESCE($3, placa),
           atualizado_em = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [usuario_id, veiculo, placa, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Entregador não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar entregador:', error);
    res.status(500).json({ erro: 'Erro ao atualizar entregador' });
  }
});

// DELETE /api/entregadores/:id - Deletar entregador
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM entregadores WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Entregador não encontrado' });
    }

    res.json({ mensagem: 'Entregador deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar entregador:', error);
    res.status(500).json({ erro: 'Erro ao deletar entregador' });
  }
});

module.exports = router;
