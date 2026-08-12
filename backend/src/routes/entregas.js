const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken } = require('../middleware/auth');

// GET /api/entregas - Listar todas as entregas
router.get('/', verificarToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT e.*, 
              ent.veiculo, ent.placa,
              u.nome as entregador_nome,
              d.nome as destinatario_nome, d.endereco as destinatario_endereco
       FROM entregas e
       LEFT JOIN entregadores ent ON e.entregador_id = ent.id
       LEFT JOIN usuarios u ON ent.usuario_id = u.id
       LEFT JOIN destinatarios d ON e.destinatario_id = d.id
       ORDER BY e.criado_em DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar entregas:', error);
    res.status(500).json({ erro: 'Erro ao listar entregas' });
  }
});

// GET /api/entregas/:id - Obter entrega por ID
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT e.*, 
              ent.veiculo, ent.placa,
              u.nome as entregador_nome,
              d.nome as destinatario_nome, d.endereco as destinatario_endereco
       FROM entregas e
       LEFT JOIN entregadores ent ON e.entregador_id = ent.id
       LEFT JOIN usuarios u ON ent.usuario_id = u.id
       LEFT JOIN destinatarios d ON e.destinatario_id = d.id
       WHERE e.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Entrega não encontrada' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao obter entrega:', error);
    res.status(500).json({ erro: 'Erro ao obter entrega' });
  }
});

// GET /api/entregas/recepcao/:recepcao_id - Obter entregas por recepção
router.get('/recepcao/:recepcao_id', verificarToken, async (req, res) => {
  try {
    const { recepcao_id } = req.params;
    const result = await db.query(
      `SELECT DISTINCT e.*, 
              ent.veiculo, ent.placa,
              u.nome as entregador_nome,
              d.nome as destinatario_nome, d.endereco as destinatario_endereco
       FROM entregas e
       LEFT JOIN entregadores ent ON e.entregador_id = ent.id
       LEFT JOIN usuarios u ON ent.usuario_id = u.id
       LEFT JOIN destinatarios d ON e.destinatario_id = d.id
       INNER JOIN itens_entrega ie ON e.id = ie.entrega_id
       WHERE ie.recepcao_id = $1
       ORDER BY e.criado_em DESC`,
      [recepcao_id]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar entregas da recepção:', error);
    res.status(500).json({ erro: 'Erro ao listar entregas da recepção' });
  }
});

// POST /api/entregas - Criar nova entrega
router.post('/', verificarToken, async (req, res) => {
  try {
    const { entregador_id, destinatario_id, status, data_entrega } = req.body;
    
    if (!entregador_id || !destinatario_id) {
      return res.status(400).json({ erro: 'Entregador ID e Destinatário ID são obrigatórios' });
    }
    
    // Verificar se entregador existe
    const entregador = await db.query('SELECT id FROM entregadores WHERE id = $1', [entregador_id]);
    if (entregador.rows.length === 0) {
      return res.status(404).json({ erro: 'Entregador não encontrado' });
    }
    
    // Verificar se destinatário existe
    const destinatario = await db.query('SELECT id FROM destinatarios WHERE id = $1', [destinatario_id]);
    if (destinatario.rows.length === 0) {
      return res.status(404).json({ erro: 'Destinatário não encontrado' });
    }
    
    const result = await db.query(
      'INSERT INTO entregas (entregador_id, destinatario_id, status, data_entrega) VALUES ($1, $2, $3, $4) RETURNING *',
      [entregador_id, destinatario_id, status || 'pendente', data_entrega]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar entrega:', error);
    res.status(500).json({ erro: 'Erro ao criar entrega' });
  }
});

// PUT /api/entregas/:id - Atualizar entrega
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { entregador_id, destinatario_id, status, data_entrega } = req.body;
    
    const result = await db.query(
      `UPDATE entregas 
       SET entregador_id = COALESCE($1, entregador_id), 
           destinatario_id = COALESCE($2, destinatario_id), 
           status = COALESCE($3, status), 
           data_entrega = COALESCE($4, data_entrega),
           atualizado_em = CURRENT_TIMESTAMP 
       WHERE id = $5 
       RETURNING *`,
      [entregador_id, destinatario_id, status, data_entrega, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Entrega não encontrada' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar entrega:', error);
    res.status(500).json({ erro: 'Erro ao atualizar entrega' });
  }
});

// DELETE /api/entregas/:id - Deletar entrega
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('DELETE FROM entregas WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Entrega não encontrada' });
    }
    
    res.json({ mensagem: 'Entrega deletada com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar entrega:', error);
    res.status(500).json({ erro: 'Erro ao deletar entrega' });
  }
});

module.exports = router;
