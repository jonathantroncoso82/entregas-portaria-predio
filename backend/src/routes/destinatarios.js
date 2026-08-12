const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/destinatarios - Listar todos os destinatários
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM destinatarios ORDER BY criado_em DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar destinatários:', error);
    res.status(500).json({ erro: 'Erro ao listar destinatários' });
  }
});

// GET /api/destinatarios/:id - Obter destinatário por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM destinatarios WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Destinatário não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter destinatário:', error);
    res.status(500).json({ erro: 'Erro ao obter destinatário' });
  }
});

// POST /api/destinatarios - Criar novo destinatário
router.post('/', verificarToken, async (req, res) => {
  try {
    const { nome, endereco, telefone, email } = req.body;

    if (!nome || !endereco) {
      return res.status(400).json({ erro: 'Nome e Endereço são obrigatórios' });
    }

    const result = await db.query(
      'INSERT INTO destinatarios (nome, endereco, telefone, email) VALUES ($1, $2, $3, $4) RETURNING *',
      [nome, endereco, telefone || null, email || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar destinatário:', error);
    res.status(500).json({ erro: 'Erro ao criar destinatário' });
  }
});

// PUT /api/destinatarios/:id - Atualizar destinatário
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, endereco, telefone, email } = req.body;

    const result = await db.query(
      `UPDATE destinatarios
       SET nome = COALESCE($1, nome),
           endereco = COALESCE($2, endereco),
           telefone = COALESCE($3, telefone),
           email = COALESCE($4, email),
           atualizado_em = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [nome, endereco, telefone, email, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Destinatário não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar destinatário:', error);
    res.status(500).json({ erro: 'Erro ao atualizar destinatário' });
  }
});

// DELETE /api/destinatarios/:id - Deletar destinatário
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM destinatarios WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Destinatário não encontrado' });
    }

    res.json({ mensagem: 'Destinatário deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar destinatário:', error);
    res.status(500).json({ erro: 'Erro ao deletar destinatário' });
  }
});

module.exports = router;
