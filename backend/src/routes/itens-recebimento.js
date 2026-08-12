const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET /api/itens-recebimento - Listar todos os itens de recebimento
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT ir.*, r.id as recebimento_id, ie.id as item_entrega_id, p.nome as produto_nome FROM itens_recebimento ir LEFT JOIN recebimentos r ON ir.recebimento_id = r.id LEFT JOIN itens_entrega ie ON ir.item_entrega_id = ie.id LEFT JOIN produtos p ON ie.produto_id = p.id ORDER BY ir.created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/itens-recebimento/:id - Obter item de recebimento por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT ir.*, r.id as recebimento_id, ie.id as item_entrega_id, p.nome as produto_nome FROM itens_recebimento ir LEFT JOIN recebimentos r ON ir.recebimento_id = r.id LEFT JOIN itens_entrega ie ON ir.item_entrega_id = ie.id LEFT JOIN produtos p ON ie.produto_id = p.id WHERE ir.id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item de recebimento não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/itens-recebimento/recebimento/:recebimento_id - Listar itens por recebimento
router.get('/recebimento/:recebimento_id', authenticate, async (req, res) => {
  try {
    const { recebimento_id } = req.params;
    const result = await db.query(
      'SELECT ir.*, r.id as recebimento_id, ie.id as item_entrega_id, p.nome as produto_nome FROM itens_recebimento ir LEFT JOIN recebimentos r ON ir.recebimento_id = r.id LEFT JOIN itens_entrega ie ON ir.item_entrega_id = ie.id LEFT JOIN produtos p ON ie.produto_id = p.id WHERE ir.recebimento_id = $1 ORDER BY ir.created_at DESC',
      [recebimento_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/itens-recebimento - Criar novo item de recebimento
router.post('/', authenticate, async (req, res) => {
  try {
    const { recebimento_id, item_entrega_id, quantidade_recebida, quantidade_danificada, observações } = req.body;
    
    if (!recebimento_id || !item_entrega_id || !quantidade_recebida) {
      return res.status(400).json({ error: 'Campos obrigatórios: recebimento_id, item_entrega_id, quantidade_recebida' });
    }

    // Verificar se recebimento e item_entrega existem
    const recebimentoCheck = await db.query('SELECT id FROM recebimentos WHERE id = $1', [recebimento_id]);
    if (recebimentoCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }

    const itemEntregaCheck = await db.query('SELECT id FROM itens_entrega WHERE id = $1', [item_entrega_id]);
    if (itemEntregaCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Item de entrega não encontrado' });
    }

    const result = await db.query(
      'INSERT INTO itens_recebimento (recebimento_id, item_entrega_id, quantidade_recebida, quantidade_danificada, observações) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [recebimento_id, item_entrega_id, quantidade_recebida, quantidade_danificada || 0, observações]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/itens-recebimento/:id - Atualizar item de recebimento
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { quantidade_recebida, quantidade_danificada, observações } = req.body;

    const result = await db.query(
      'UPDATE itens_recebimento SET quantidade_recebida = COALESCE($1, quantidade_recebida), quantidade_danificada = COALESCE($2, quantidade_danificada), observações = COALESCE($3, observações), updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [quantidade_recebida, quantidade_danificada, observações, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item de recebimento não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/itens-recebimento/:id - Deletar item de recebimento
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM itens_recebimento WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item de recebimento não encontrado' });
    }
    res.json({ message: 'Item de recebimento deletado com sucesso', item: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
