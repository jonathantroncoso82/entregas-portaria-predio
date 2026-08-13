const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET /api/produtos - Listar todos os produtos
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM produtos ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/produtos/:id - Obter produto por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM produtos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/produtos - Criar novo produto
router.post('/', authenticate, async (req, res) => {
  try {
    const { nome, descrição, sku, categoria, peso_kg, dimensões, valor_unitário } = req.body;
    
    if (!nome || !sku) {
      return res.status(400).json({ error: 'Campos obrigatórios: nome, sku' });
    }

    const result = await db.query(
      'INSERT INTO produtos (nome, descrição, sku, categoria, peso_kg, dimensões, valor_unitário) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [nome, descrição, sku, categoria, peso_kg, dimensões, valor_unitário]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'SKU já existe' });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/produtos/:id - Atualizar produto
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descrição, sku, categoria, peso_kg, dimensões, valor_unitário } = req.body;

    const result = await db.query(
      'UPDATE produtos SET nome = COALESCE($1, nome), descrição = COALESCE($2, descrição), sku = COALESCE($3, sku), categoria = COALESCE($4, categoria), peso_kg = COALESCE($5, peso_kg), dimensões = COALESCE($6, dimensões), valor_unitário = COALESCE($7, valor_unitário), updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
      [nome, descrição, sku, categoria, peso_kg, dimensões, valor_unitário, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'SKU já existe' });
    }
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/produtos/:id - Deletar produto
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM produtos WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json({ message: 'Produto deletado com sucesso', produto: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
