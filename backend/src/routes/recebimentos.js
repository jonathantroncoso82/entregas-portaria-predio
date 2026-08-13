const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/recebimentos - Listar todos os recebimentos
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { building_id, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM recebimentos WHERE 1=1';
    const params = [];

    if (building_id) {
      query += ' AND building_id = $' + (params.length + 1);
      params.push(building_id);
    }

    if (status) {
      query += ' AND status = $' + (params.length + 1);
      params.push(status);
    }

    query += ' ORDER BY data_recebimento DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await db.query(query, params);

    // Contar total de registros
    let countQuery = 'SELECT COUNT(*) FROM recebimentos WHERE 1=1';
    const countParams = [];

    if (building_id) {
      countQuery += ' AND building_id = $' + (countParams.length + 1);
      countParams.push(building_id);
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
    console.error('Erro ao listar recebimentos:', error);
    res.status(500).json({ error: 'Erro ao listar recebimentos' });
  }
});

// GET /api/recebimentos/:id - Obter detalhes de um recebimento
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM recebimentos WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }

    // Buscar itens do recebimento
    const itensResult = await db.query(
      'SELECT * FROM itens_recebimento WHERE recebimento_id = $1 ORDER BY id',
      [id]
    );

    res.json({
      ...result.rows[0],
      itens: itensResult.rows
    });
  } catch (error) {
    console.error('Erro ao obter recebimento:', error);
    res.status(500).json({ error: 'Erro ao obter recebimento' });
  }
});

// POST /api/recebimentos - Criar novo recebimento
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { numero_recebimento, data_recebimento, building_id, fornecedor_id, status = 'pendente', observacoes } = req.body;

    if (!numero_recebimento || !data_recebimento || !building_id) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const result = await db.query(
      `INSERT INTO recebimentos (numero_recebimento, data_recebimento, building_id, fornecedor_id, status, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [numero_recebimento, data_recebimento, building_id, fornecedor_id, status, observacoes]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar recebimento:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Número de recebimento já existe' });
    }
    res.status(500).json({ error: 'Erro ao criar recebimento' });
  }
});

// PUT /api/recebimentos/:id - Atualizar recebimento
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { numero_recebimento, data_recebimento, building_id, fornecedor_id, status, observacoes } = req.body;

    // Verificar se recebimento existe
    const checkResult = await db.query(
      'SELECT * FROM recebimentos WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }

    const result = await db.query(
      `UPDATE recebimentos
       SET numero_recebimento = COALESCE($1, numero_recebimento),
           data_recebimento = COALESCE($2, data_recebimento),
           building_id = COALESCE($3, building_id),
           fornecedor_id = COALESCE($4, fornecedor_id),
           status = COALESCE($5, status),
           observacoes = COALESCE($6, observacoes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [numero_recebimento, data_recebimento, building_id, fornecedor_id, status, observacoes, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar recebimento:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Número de recebimento já existe' });
    }
    res.status(500).json({ error: 'Erro ao atualizar recebimento' });
  }
});

// DELETE /api/recebimentos/:id - Deletar recebimento
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se recebimento existe
    const checkResult = await db.query(
      'SELECT * FROM recebimentos WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }

    // Deletar itens primeiro (por causa da FK)
    await db.query(
      'DELETE FROM itens_recebimento WHERE recebimento_id = $1',
      [id]
    );

    // Deletar recebimento
    await db.query(
      'DELETE FROM recebimentos WHERE id = $1',
      [id]
    );

    res.json({ message: 'Recebimento deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar recebimento:', error);
    res.status(500).json({ error: 'Erro ao deletar recebimento' });
  }
});

module.exports = router;
