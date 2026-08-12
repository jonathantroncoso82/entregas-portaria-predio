const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/recepoes - Listar todas as recepções
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT r.*, p.nome as predio_nome FROM recepoes r LEFT JOIN predios p ON r.predio_id = p.id ORDER BY r.criado_em DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar recepções:', error);
    res.status(500).json({ erro: 'Erro ao listar recepções' });
  }
});

// GET /api/recepoes/:id - Obter recepção por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT r.*, p.nome as predio_nome FROM recepoes r LEFT JOIN predios p ON r.predio_id = p.id WHERE r.id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Recepção não encontrada' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter recepção:', error);
    res.status(500).json({ erro: 'Erro ao obter recepção' });
  }
});

// GET /api/recepoes/predio/:predio_id - Obter recepções por prédio
router.get('/predio/:predio_id', verificarToken, async (req, res) => {
  try {
    const { predio_id } = req.params;
    const result = await db.query(
      'SELECT r.*, p.nome as predio_nome FROM recepoes r LEFT JOIN predios p ON r.predio_id = p.id WHERE r.predio_id = $1 ORDER BY r.criado_em DESC',
      [predio_id]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar recepções do prédio:', error);
    res.status(500).json({ erro: 'Erro ao listar recepções do prédio' });
  }
});

// POST /api/recepoes - Criar nova recepção
router.post('/', verificarToken, async (req, res) => {
  try {
    const { predio_id, responsavel, email, telefone, horario_funcionamento } = req.body;
    
    if (!predio_id || !responsavel) {
      return res.status(400).json({ erro: 'Prédio ID e responsável são obrigatórios' });
    }
    
    // Verificar se o prédio existe
    const predio = await db.query('SELECT id FROM predios WHERE id = $1', [predio_id]);
    if (predio.rows.length === 0) {
      return res.status(404).json({ erro: 'Prédio não encontrado' });
    }
    
    const result = await db.query(
      'INSERT INTO recepoes (predio_id, responsavel, email, telefone, horario_funcionamento) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [predio_id, responsavel, email, telefone, horario_funcionamento]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar recepção:', error);
    res.status(500).json({ erro: 'Erro ao criar recepção' });
  }
});

// PUT /api/recepoes/:id - Atualizar recepção
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { predio_id, responsavel, email, telefone, horario_funcionamento } = req.body;
    
    const result = await db.query(
      'UPDATE recepoes SET predio_id = COALESCE($1, predio_id), responsavel = COALESCE($2, responsavel), email = COALESCE($3, email), telefone = COALESCE($4, telefone), horario_funcionamento = COALESCE($5, horario_funcionamento), atualizado_em = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
      [predio_id, responsavel, email, telefone, horario_funcionamento, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Recepção não encontrada' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar recepção:', error);
    res.status(500).json({ erro: 'Erro ao atualizar recepção' });
  }
});

// DELETE /api/recepoes/:id - Deletar recepção
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('DELETE FROM recepoes WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Recepção não encontrada' });
    }
    
    res.json({ mensagem: 'Recepção deletada com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar recepção:', error);
    res.status(500).json({ erro: 'Erro ao deletar recepção' });
  }
});

module.exports = router;
