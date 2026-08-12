const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/recepcoes - Listar todas as recepções
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT r.*, u.nome as usuario_nome
       FROM recepcoes r
       LEFT JOIN usuarios u ON r.usuario_id = u.id
       ORDER BY r.criado_em DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar recepções:', error);
    res.status(500).json({ erro: 'Erro ao listar recepções' });
  }
});

// GET /api/recepcoes/:id - Obter recepção por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT r.*, u.nome as usuario_nome
       FROM recepcoes r
       LEFT JOIN usuarios u ON r.usuario_id = u.id
       WHERE r.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Recepção não encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter recepção:', error);
    res.status(500).json({ erro: 'Erro ao obter recepção' });
  }
});

// POST /api/recepcoes - Criar nova recepção
router.post('/', verificarToken, async (req, res) => {
  try {
    const { usuario_id, descricao } = req.body;

    if (!usuario_id) {
      return res.status(400).json({ erro: 'Usuário ID é obrigatório' });
    }

    // Verificar se usuário existe
    const usuario = await db.query('SELECT id FROM usuarios WHERE id = $1', [usuario_id]);
    if (usuario.rows.length === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    const result = await db.query(
      'INSERT INTO recepcoes (usuario_id, descricao) VALUES ($1, $2) RETURNING *',
      [usuario_id, descricao || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar recepção:', error);
    res.status(500).json({ erro: 'Erro ao criar recepção' });
  }
});

// PUT /api/recepcoes/:id - Atualizar recepção
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { usuario_id, descricao, status } = req.body;

    const result = await db.query(
      `UPDATE recepcoes
       SET usuario_id = COALESCE($1, usuario_id),
           descricao = COALESCE($2, descricao),
           status = COALESCE($3, status),
           atualizado_em = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [usuario_id, descricao, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Recepção não encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar recepção:', error);
    res.status(500).json({ erro: 'Erro ao atualizar recepção' });
  }
});

// DELETE /api/recepcoes/:id - Deletar recepção
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM recepcoes WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Recepção não encontrada' });
    }

    res.json({ mensagem: 'Recepção deletada com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar recepção:', error);
    res.status(500).json({ erro: 'Erro ao deletar recepção' });
  }
});

module.module = router;
