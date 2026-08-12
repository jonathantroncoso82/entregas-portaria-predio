const express = require('express');
const db = require('../db');
const router = express.Router();

// GET /api/fornecedores - Listar todos os fornecedores
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM fornecedores ORDER BY data_criacao DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar fornecedores:', error);
    res.status(500).json({ error: 'Erro ao listar fornecedores' });
  }
});

// GET /api/fornecedores/:id - Obter um fornecedor específico
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM fornecedores WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Fornecedor não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter fornecedor:', error);
    res.status(500).json({ error: 'Erro ao obter fornecedor' });
  }
});

// POST /api/fornecedores - Criar um novo fornecedor
router.post('/', async (req, res) => {
  try {
    const { nome, email, telefone, cnpj, endereco, cidade, estado, cep, contato_principal } = req.body;
    
    if (!nome) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }

    const result = await db.query(
      'INSERT INTO fornecedores (nome, email, telefone, cnpj, endereco, cidade, estado, cep, contato_principal) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [nome, email || null, telefone || null, cnpj || null, endereco || null, cidade || null, estado || null, cep || null, contato_principal || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar fornecedor:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'CNPJ já cadastrado' });
    }
    res.status(500).json({ error: 'Erro ao criar fornecedor' });
  }
});

// PUT /api/fornecedores/:id - Atualizar um fornecedor
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, telefone, cnpj, endereco, cidade, estado, cep, contato_principal } = req.body;

    const result = await db.query(
      'UPDATE fornecedores SET nome = COALESCE($1, nome), email = COALESCE($2, email), telefone = COALESCE($3, telefone), cnpj = COALESCE($4, cnpj), endereco = COALESCE($5, endereco), cidade = COALESCE($6, cidade), estado = COALESCE($7, estado), cep = COALESCE($8, cep), contato_principal = COALESCE($9, contato_principal), data_atualizacao = CURRENT_TIMESTAMP WHERE id = $10 RETURNING *',
      [nome, email, telefone, cnpj, endereco, cidade, estado, cep, contato_principal, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Fornecedor não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar fornecedor:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'CNPJ já cadastrado' });
    }
    res.status(500).json({ error: 'Erro ao atualizar fornecedor' });
  }
});

// DELETE /api/fornecedores/:id - Deletar um fornecedor
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM fornecedores WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Fornecedor não encontrado' });
    }
    res.json({ message: 'Fornecedor deletado com sucesso', fornecedor: result.rows[0] });
  } catch (error) {
    console.error('Erro ao deletar fornecedor:', error);
    res.status(500).json({ error: 'Erro ao deletar fornecedor' });
  }
});

module.exports = router;
