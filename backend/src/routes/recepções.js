const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET /api/recepções - Listar todas as recepções
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM recepções ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/recepções/:id - Obter recepção por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM recepções WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recepção não encontrada' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/recepções/prédio/:prédio_id - Listar recepções por prédio
router.get('/prédio/:prédio_id', authenticate, async (req, res) => {
  try {
    const { prédio_id } = req.params;
    const result = await db.query('SELECT * FROM recepções WHERE prédio_id = $1 ORDER BY created_at DESC', [prédio_id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/recepções - Criar nova recepção
router.post('/', authenticate, async (req, res) => {
  try {
    const { prédio_id, nome, localização, capacidade, horário_abertura, horário_fechamento } = req.body;
    
    if (!prédio_id || !nome) {
      return res.status(400).json({ error: 'Campos obrigatórios: prédio_id, nome' });
    }

    // Verificar se prédio existe
    const prédioCheck = await db.query('SELECT id FROM prédios WHERE id = $1', [prédio_id]);
    if (prédioCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }

    const result = await db.query(
      'INSERT INTO recepções (prédio_id, nome, localização, capacidade, horário_abertura, horário_fechamento) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [prédio_id, nome, localização, capacidade, horário_abertura, horário_fechamento]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/recepções/:id - Atualizar recepção
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, localização, capacidade, horário_abertura, horário_fechamento } = req.body;

    const result = await db.query(
      'UPDATE recepções SET nome = COALESCE($1, nome), localização = COALESCE($2, localização), capacidade = COALESCE($3, capacidade), horário_abertura = COALESCE($4, horário_abertura), horário_fechamento = COALESCE($5, horário_fechamento), updated_at = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
      [nome, localização, capacidade, horário_abertura, horário_fechamento, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recepção não encontrada' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/recepções/:id - Deletar recepção
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM recepções WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recepção não encontrada' });
    }
    res.json({ message: 'Recepção deletada com sucesso', recepção: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
