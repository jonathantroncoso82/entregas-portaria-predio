const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/itens-entrega - Listar todos os itens de entrega
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT ie.*, e.id as entrega_id, r.id as recepcao_id
       FROM itens_entrega ie
       LEFT JOIN entregas e ON ie.entrega_id = e.id
       LEFT JOIN recepcoes r ON ie.recepcao_id = r.id
       ORDER BY ie.criado_em DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar itens de entrega:', error);
    res.status(500).json({ erro: 'Erro ao listar itens de entrega' });
  }
});

// GET /api/itens-entrega/:id - Obter item de entrega por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT ie.*, e.id as entrega_id, r.id as recepcao_id
       FROM itens_entrega ie
       LEFT JOIN entregas e ON ie.entrega_id = e.id
       LEFT JOIN recepcoes r ON ie.recepcao_id = r.id
       WHERE ie.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Item de entrega não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter item de entrega:', error);
    res.status(500).json({ erro: 'Erro ao obter item de entrega' });
  }
});

// POST /api/itens-entrega - Criar novo item de entrega
router.post('/', verificarToken, async (req, res) => {
  try {
    const { entrega_id, recepcao_id, descricao, quantidade } = req.body;

    if (!entrega_id || !recepcao_id) {
      return res.status(400).json({ erro: 'Entrega ID e Recepção ID são obrigatórios' });
    }

    // Verificar se entrega existe
    const entrega = await db.query('SELECT id FROM entregas WHERE id = $1', [entrega_id]);
    if (entrega.rows.length === 0) {
      return res.status(404).json({ erro: 'Entrega não encontrada' });
    }

    // Verificar se recepção existe
    const recepcao = await db.query('SELECT id FROM recepcoes WHERE id = $1', [recepcao_id]);
    if (recepcao.rows.length === 0) {
      return res.status(404).json({ erro: 'Recepção não encontrada' });
    }

    const result = await db.query(
      'INSERT INTO itens_entrega (entrega_id, recepcao_id, descricao, quantidade) VALUES ($1, $2, $3, $4) RETURNING *',
      [entrega_id, recepcao_id, descricao || null, quantidade || 1]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar item de entrega:', error);
    res.status(500).json({ erro: 'Erro ao criar item de entrega' });
  }
});

// PUT /api/itens-entrega/:id - Atualizar item de entrega
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { entrega_id, recepcao_id, descricao, quantidade } = req.body;

    const result = await db.query(
      `UPDATE itens_entrega
       SET entrega_id = COALESCE($1, entrega_id),
           recepcao_id = COALESCE($2, recepcao_id),
           descricao = COALESCE($3, descricao),
           quantidade = COALESCE($4, quantidade),
           atualizado_em = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [entrega_id, recepcao_id, descricao, quantidade, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Item de entrega não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar item de entrega:', error);
    res.status(500).json({ erro: 'Erro ao atualizar item de entrega' });
  }
});

// DELETE /api/itens-entrega/:id - Deletar item de entrega
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM itens_entrega WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Item de entrega não encontrado' });
    }

    res.json({ mensagem: 'Item de entrega deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar item de entrega:', error);
    res.status(500).json({ erro: 'Erro ao deletar item de entrega' });
  }
});

module.exports = router;
