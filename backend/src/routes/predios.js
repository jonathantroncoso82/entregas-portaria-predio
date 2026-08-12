const express = require('express');
const db = require('../db');
const router = express.Router();

// GET /api/predios - Listar todos os prédios
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM predios ORDER BY data_criacao DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar prédios:', error);
    res.status(500).json({ error: 'Erro ao listar prédios' });
  }
});

// GET /api/predios/:id - Obter um prédio específico
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM predios WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter prédio:', error);
    res.status(500).json({ error: 'Erro ao obter prédio' });
  }
});

// POST /api/predios - Criar um novo prédio
router.post('/', async (req, res) => {
  try {
    const { nome, endereco, cidade, estado, cep, numero_andares, capacidade_total } = req.body;
    
    if (!nome || !endereco) {
      return res.status(400).json({ error: 'Nome e endereço são obrigatórios' });
    }

    const result = await db.query(
      'INSERT INTO predios (nome, endereco, cidade, estado, cep, numero_andares, capacidade_total) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [nome, endereco, cidade || null, estado || null, cep || null, numero_andares || null, capacidade_total || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar prédio:', error);
    res.status(500).json({ error: 'Erro ao criar prédio' });
  }
});

// PUT /api/predios/:id - Atualizar um prédio
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, endereco, cidade, estado, cep, numero_andares, capacidade_total } = req.body;

    const result = await db.query(
      'UPDATE predios SET nome = COALESCE($1, nome), endereco = COALESCE($2, endereco), cidade = COALESCE($3, cidade), estado = COALESCE($4, estado), cep = COALESCE($5, cep), numero_andares = COALESCE($6, numero_andares), capacidade_total = COALESCE($7, capacidade_total), data_atualizacao = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
      [nome, endereco, cidade, estado, cep, numero_andares, capacidade_total, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar prédio:', error);
    res.status(500).json({ error: 'Erro ao atualizar prédio' });
  }
});

// DELETE /api/predios/:id - Deletar um prédio
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM predios WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }
    res.json({ message: 'Prédio deletado com sucesso', predio: result.rows[0] });
  } catch (error) {
    console.error('Erro ao deletar prédio:', error);
    res.status(500).json({ error: 'Erro ao deletar prédio' });
  }
});

module.exports = router;
