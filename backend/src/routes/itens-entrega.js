const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET /api/itens-entrega - Listar todos os itens de entrega
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT ie.*, e.número_rastreamento, p.nome as produto_nome, p.sku FROM itens_entrega ie LEFT JOIN entregas e ON ie.entrega_id = e.id LEFT JOIN produtos p ON ie.produto_id = p.id ORDER BY ie.created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/itens-entrega/:id - Obter item de entrega por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT ie.*, e.número_rastreamento, p.nome as produto_nome, p.sku FROM itens_entrega ie LEFT JOIN entregas e ON ie.entrega_id = e.id LEFT JOIN produtos p ON ie.produto_id = p.id WHERE ie.id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item de entrega não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/itens-entrega/entrega/:entrega_id - Listar itens por entrega
router.get('/entrega/:entrega_id', authenticate, async (req, res) => {
  try {
    const { entrega_id } = req.params;
    const result = await db.query(
      'SELECT ie.*, e.número_rastreamento, p.nome as produto_nome, p.sku FROM itens_entrega ie LEFT JOIN entregas e ON ie.entrega_id = e.id LEFT JOIN produtos p ON ie.produto_id = p.id WHERE ie.entrega_id = $1 ORDER BY ie.created_at DESC',
      [entrega_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/itens-entrega - Criar novo item de entrega
router.post('/', authenticate, async (req, res) => {
  try {
    const { entrega_id, produto_id, quantidade, peso_total_kg, valor_total } = req.body;
    
    if (!entrega_id || !produto_id || !quantidade) {
      return res.status(400).json({ error: 'Campos obrigatórios: entrega_id, produto_id, quantidade' });
    }

    // Verificar se entrega e produto existem
    const entregaCheck = await db.query('SELECT id FROM entregas WHERE id = $1', [entrega_id]);
    if (entregaCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }

    const produtoCheck = await db.query('SELECT id FROM produtos WHERE id = $1', [produto_id]);
    if (produtoCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    const result = await db.query(
      'INSERT INTO itens_entrega (entrega_id, produto_id, quantidade, peso_total_kg, valor_total) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [entrega_id, produto_id, quantidade, peso_total_kg, valor_total]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/itens-entrega/:id - Atualizar item de entrega
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { quantidade, peso_total_kg, valor_total } = req.body;

    const result = await db.query(
      'UPDATE itens_entrega SET quantidade = COALESCE($1, quantidade), peso_total_kg = COALESCE($2, peso_total_kg), valor_total = COALESCE($3, valor_total), updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [quantidade, peso_total_kg, valor_total, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item de entrega não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/itens-entrega/:id - Deletar item de entrega
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM itens_entrega WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item de entrega não encontrado' });
    }
    res.json({ message: 'Item de entrega deletado com sucesso', item: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
