const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/produtos - Listar todos os produtos
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM produtos ORDER BY criado_em DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar produtos:', error);
    res.status(500).json({ erro: 'Erro ao listar produtos' });
  }
});

// GET /api/produtos/:id - Obter produto por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM produtos WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter produto:', error);
    res.status(500).json({ erro: 'Erro ao obter produto' });
  }
});

// POST /api/produtos - Criar novo produto
router.post('/', verificarToken, async (req, res) => {
  try {
    const { nome, descricao, preco, estoque, sku } = req.body;
    
    if (!nome) {
      return res.status(400).json({ erro: 'Nome do produto é obrigatório' });
    }
    
    const result = await db.query(
      'INSERT INTO produtos (nome, descricao, preco, estoque, sku) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [nome, descricao, preco || 0, estoque || 0, sku]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    if (error.code === '23505') {
      return res.status(400).json({ erro: 'SKU já existe' });
    }
    res.status(500).json({ erro: 'Erro ao criar produto' });
  }
});

// PUT /api/produtos/:id - Atualizar produto
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descricao, preco, estoque, sku } = req.body;
    
    const result = await db.query(
      'UPDATE produtos SET nome = COALESCE($1, nome), descricao = COALESCE($2, descricao), preco = COALESCE($3, preco), estoque = COALESCE($4, estoque), sku = COALESCE($5, sku), atualizado_em = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
      [nome, descricao, preco, estoque, sku, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    if (error.code === '23505') {
      return res.status(400).json({ erro: 'SKU já existe' });
    }
    res.status(500).json({ erro: 'Erro ao atualizar produto' });
  }
});

// DELETE /api/produtos/:id - Deletar produto
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('DELETE FROM produtos WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    
    res.json({ mensagem: 'Produto deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar produto:', error);
    res.status(500).json({ erro: 'Erro ao deletar produto' });
  }
});

module.exports = router;
