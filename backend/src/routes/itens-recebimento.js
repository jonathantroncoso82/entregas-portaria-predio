const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/itens-recebimento - Listar todos os itens de recebimento
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { recebimento_id, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM itens_recebimento WHERE 1=1';
    const params = [];

    if (recebimento_id) {
      query += ' AND recebimento_id = $' + (params.length + 1);
      params.push(recebimento_id);
    }

    if (status) {
      query += ' AND status = $' + (params.length + 1);
      params.push(status);
    }

    query += ' ORDER BY id DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await db.query(query, params);

    // Contar total de registros
    let countQuery = 'SELECT COUNT(*) FROM itens_recebimento WHERE 1=1';
    const countParams = [];

    if (recebimento_id) {
      countQuery += ' AND recebimento_id = $' + (countParams.length + 1);
      countParams.push(recebimento_id);
    }

    if (status) {
      countQuery += ' AND status = $' + (countParams.length + 1);
      countParams.push(status);
    }

    const countResult = await db.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erro ao listar itens de recebimento:', error);
    res.status(500).json({ error: 'Erro ao listar itens de recebimento' });
  }
});

// GET /api/itens-recebimento/:id - Obter detalhes de um item de recebimento
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM itens_recebimento WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item de recebimento não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter item de recebimento:', error);
    res.status(500).json({ error: 'Erro ao obter item de recebimento' });
  }
});

// POST /api/itens-recebimento - Criar novo item de recebimento
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { recebimento_id, descricao, quantidade, unidade, valor_unitario, valor_total, status = 'pendente' } = req.body;

    if (!recebimento_id || !descricao || !quantidade || !unidade) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    // Verificar se recebimento existe
    const recebimentoCheck = await db.query(
      'SELECT * FROM recebimentos WHERE id = $1',
      [recebimento_id]
    );

    if (recebimentoCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }

    const result = await db.query(
      `INSERT INTO itens_recebimento (recebimento_id, descricao, quantidade, unidade, valor_unitario, valor_total, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [recebimento_id, descricao, quantidade, unidade, valor_unitario, valor_total, status]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar item de recebimento:', error);
    res.status(500).json({ error: 'Erro ao criar item de recebimento' });
  }
});

// PUT /api/itens-recebimento/:id - Atualizar item de recebimento
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { recebimento_id, descricao, quantidade, unidade, valor_unitario, valor_total, status } = req.body;

    // Verificar se item existe
    const checkResult = await db.query(
      'SELECT * FROM itens_recebimento WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item de recebimento não encontrado' });
    }

    const result = await db.query(
      `UPDATE itens_recebimento
       SET recebimento_id = COALESCE($1, recebimento_id),
           descricao = COALESCE($2, descricao),
           quantidade = COALESCE($3, quantidade),
           unidade = COALESCE($4, unidade),
           valor_unitario = COALESCE($5, valor_unitario),
           valor_total = COALESCE($6, valor_total),
           status = COALESCE($7, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [recebimento_id, descricao, quantidade, unidade, valor_unitario, valor_total, status, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar item de recebimento:', error);
    res.status(500).json({ error: 'Erro ao atualizar item de recebimento' });
  }
});

// DELETE /api/itens-recebimento/:id - Deletar item de recebimento
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se item existe
    const checkResult = await db.query(
      'SELECT * FROM itens_recebimento WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Item de recebimento não encontrado' });
    }

    await db.query(
      'DELETE FROM itens_recebimento WHERE id = $1',
      [id]
    );

    res.json({ message: 'Item de recebimento deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar item de recebimento:', error);
    res.status(500).json({ error: 'Erro ao deletar item de recebimento' });
  }
});

module.exports = router;
