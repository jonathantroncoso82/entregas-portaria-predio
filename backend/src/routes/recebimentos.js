const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET /api/recebimentos - Listar todos os recebimentos
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT r.*, e.número_rastreamento, rec.nome as recepção_nome FROM recebimentos r LEFT JOIN entregas e ON r.entrega_id = e.id LEFT JOIN recepções rec ON r.recepção_id = rec.id ORDER BY r.created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/recebimentos/:id - Obter recebimento por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT r.*, e.número_rastreamento, rec.nome as recepção_nome FROM recebimentos r LEFT JOIN entregas e ON r.entrega_id = e.id LEFT JOIN recepções rec ON r.recepção_id = rec.id WHERE r.id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/recebimentos/entrega/:entrega_id - Listar recebimentos por entrega
router.get('/entrega/:entrega_id', authenticate, async (req, res) => {
  try {
    const { entrega_id } = req.params;
    const result = await db.query(
      'SELECT r.*, e.número_rastreamento, rec.nome as recepção_nome FROM recebimentos r LEFT JOIN entregas e ON r.entrega_id = e.id LEFT JOIN recepções rec ON r.recepção_id = rec.id WHERE r.entrega_id = $1 ORDER BY r.created_at DESC',
      [entrega_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/recebimentos - Criar novo recebimento
router.post('/', authenticate, async (req, res) => {
  try {
    const { entrega_id, recepção_id, responsável_nome, responsável_email, assinatura_digital, observações } = req.body;
    
    if (!entrega_id || !recepção_id) {
      return res.status(400).json({ error: 'Campos obrigatórios: entrega_id, recepção_id' });
    }

    // Verificar se entrega e recepção existem
    const entregaCheck = await db.query('SELECT id FROM entregas WHERE id = $1', [entrega_id]);
    if (entregaCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }

    const recepçãoCheck = await db.query('SELECT id FROM recepções WHERE id = $1', [recepção_id]);
    if (recepçãoCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Recepção não encontrada' });
    }

    const result = await db.query(
      'INSERT INTO recebimentos (entrega_id, recepção_id, responsável_nome, responsável_email, assinatura_digital, observações) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [entrega_id, recepção_id, responsável_nome, responsável_email, assinatura_digital, observações]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/recebimentos/:id - Atualizar recebimento
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { responsável_nome, responsável_email, assinatura_digital, observações } = req.body;

    const result = await db.query(
      'UPDATE recebimentos SET responsável_nome = COALESCE($1, responsável_nome), responsável_email = COALESCE($2, responsável_email), assinatura_digital = COALESCE($3, assinatura_digital), observações = COALESCE($4, observações), updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
      [responsável_nome, responsável_email, assinatura_digital, observações, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/recebimentos/:id - Deletar recebimento
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM recebimentos WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }
    res.json({ message: 'Recebimento deletado com sucesso', recebimento: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
