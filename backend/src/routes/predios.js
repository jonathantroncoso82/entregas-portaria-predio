const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/predios - Listar todos os prédios
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM predios ORDER BY criado_em DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar prédios:', error);
    res.status(500).json({ erro: 'Erro ao listar prédios' });
  }
});

// GET /api/predios/:id - Obter prédio por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM predios WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Prédio não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter prédio:', error);
    res.status(500).json({ erro: 'Erro ao obter prédio' });
  }
});

// POST /api/predios - Criar novo prédio
router.post('/', verificarToken, async (req, res) => {
  try {
    const { nome, endereco, cidade, estado, cep } = req.body;
    
    if (!nome || !endereco) {
      return res.status(400).json({ erro: 'Nome e endereço são obrigatórios' });
    }
    
    const result = await db.query(
      'INSERT INTO predios (nome, endereco, cidade, estado, cep) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [nome, endereco, cidade, estado, cep]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar prédio:', error);
    res.status(500).json({ erro: 'Erro ao criar prédio' });
  }
});

// PUT /api/predios/:id - Atualizar prédio
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, endereco, cidade, estado, cep } = req.body;
    
    const result = await db.query(
      'UPDATE predios SET nome = COALESCE($1, nome), endereco = COALESCE($2, endereco), cidade = COALESCE($3, cidade), estado = COALESCE($4, estado), cep = COALESCE($5, cep), atualizado_em = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
      [nome, endereco, cidade, estado, cep, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Prédio não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar prédio:', error);
    res.status(500).json({ erro: 'Erro ao atualizar prédio' });
  }
});

// DELETE /api/predios/:id - Deletar prédio
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('DELETE FROM predios WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Prédio não encontrado' });
    }
    
    res.json({ mensagem: 'Prédio deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar prédio:', error);
    res.status(500).json({ erro: 'Erro ao deletar prédio' });
  }
});

module.exports = router;
