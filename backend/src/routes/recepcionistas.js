const express = require('express');
const db = require('../db');
const router = express.Router();

// GET /api/recepcionistas - Listar todos os recepcionistas
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM recepcionistas ORDER BY data_criacao DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar recepcionistas:', error);
    res.status(500).json({ error: 'Erro ao listar recepcionistas' });
  }
});

// GET /api/recepcionistas/:id - Obter um recepcionista específico
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM recepcionistas WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recepcionista não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter recepcionista:', error);
    res.status(500).json({ error: 'Erro ao obter recepcionista' });
  }
});

// POST /api/recepcionistas - Criar um novo recepcionista
router.post('/', async (req, res) => {
  try {
    const { nome, email, telefone, cpf, predio_id, turno, data_contratacao } = req.body;
    
    if (!nome || !predio_id) {
      return res.status(400).json({ error: 'Nome e prédio são obrigatórios' });
    }

    const result = await db.query(
      'INSERT INTO recepcionistas (nome, email, telefone, cpf, predio_id, turno, data_contratacao) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [nome, email || null, telefone || null, cpf || null, predio_id, turno || null, data_contratacao || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar recepcionista:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Email ou CPF já cadastrado' });
    }
    res.status(500).json({ error: 'Erro ao criar recepcionista' });
  }
});

// PUT /api/recepcionistas/:id - Atualizar um recepcionista
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, telefone, cpf, predio_id, turno, data_contratacao } = req.body;

    const result = await db.query(
      'UPDATE recepcionistas SET nome = COALESCE($1, nome), email = COALESCE($2, email), telefone = COALESCE($3, telefone), cpf = COALESCE($4, cpf), predio_id = COALESCE($5, predio_id), turno = COALESCE($6, turno), data_contratacao = COALESCE($7, data_contratacao), data_atualizacao = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
      [nome, email, telefone, cpf, predio_id, turno, data_contratacao, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recepcionista não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar recepcionista:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Email ou CPF já cadastrado' });
    }
    res.status(500).json({ error: 'Erro ao atualizar recepcionista' });
  }
});

// DELETE /api/recepcionistas/:id - Deletar um recepcionista
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM recepcionistas WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recepcionista não encontrado' });
    }
    res.json({ message: 'Recepcionista deletado com sucesso', recepcionista: result.rows[0] });
  } catch (error) {
    console.error('Erro ao deletar recepcionista:', error);
    res.status(500).json({ error: 'Erro ao deletar recepcionista' });
  }
});

module.exports = router;
