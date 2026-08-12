const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET /api/prédios - Listar todos os prédios
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM prédios ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/prédios/:id - Obter prédio por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM prédios WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/prédios - Criar novo prédio
router.post('/', authenticate, async (req, res) => {
  try {
    const { nome, endereço, cidade, estado, cep, telefone, gerente_nome, gerente_email, gerente_telefone } = req.body;
    
    if (!nome || !endereço || !cidade || !estado) {
      return res.status(400).json({ error: 'Campos obrigatórios: nome, endereço, cidade, estado' });
    }

    const result = await db.query(
      'INSERT INTO prédios (nome, endereço, cidade, estado, cep, telefone, gerente_nome, gerente_email, gerente_telefone) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [nome, endereço, cidade, estado, cep, telefone, gerente_nome, gerente_email, gerente_telefone]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/prédios/:id - Atualizar prédio
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, endereço, cidade, estado, cep, telefone, gerente_nome, gerente_email, gerente_telefone } = req.body;

    const result = await db.query(
      'UPDATE prédios SET nome = COALESCE($1, nome), endereço = COALESCE($2, endereço), cidade = COALESCE($3, cidade), estado = COALESCE($4, estado), cep = COALESCE($5, cep), telefone = COALESCE($6, telefone), gerente_nome = COALESCE($7, gerente_nome), gerente_email = COALESCE($8, gerente_email), gerente_telefone = COALESCE($9, gerente_telefone), updated_at = CURRENT_TIMESTAMP WHERE id = $10 RETURNING *',
      [nome, endereço, cidade, estado, cep, telefone, gerente_nome, gerente_email, gerente_telefone, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/prédios/:id - Deletar prédio
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM prédios WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }
    res.json({ message: 'Prédio deletado com sucesso', prédio: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
