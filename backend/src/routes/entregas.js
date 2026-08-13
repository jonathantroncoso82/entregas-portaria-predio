const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET /api/entregas - Listar todas as entregas
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT e.*, p.nome as prédio_nome, c.company_name as carrier_name, r.name as resident_name FROM entregas e LEFT JOIN prédios p ON e.prédio_id = p.id LEFT JOIN carriers c ON e.carrier_id = c.id LEFT JOIN residents r ON e.resident_id = r.id ORDER BY e.created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/entregas/:id - Obter entrega por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT e.*, p.nome as prédio_nome, c.company_name as carrier_name, r.name as resident_name FROM entregas e LEFT JOIN prédios p ON e.prédio_id = p.id LEFT JOIN carriers c ON e.carrier_id = c.id LEFT JOIN residents r ON e.resident_id = r.id WHERE e.id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/entregas/prédio/:prédio_id - Listar entregas por prédio
router.get('/prédio/:prédio_id', authenticate, async (req, res) => {
  try {
    const { prédio_id } = req.params;
    const result = await db.query(
      'SELECT e.*, p.nome as prédio_nome, c.company_name as carrier_name, r.name as resident_name FROM entregas e LEFT JOIN prédios p ON e.prédio_id = p.id LEFT JOIN carriers c ON e.carrier_id = c.id LEFT JOIN residents r ON e.resident_id = r.id WHERE e.prédio_id = $1 ORDER BY e.created_at DESC',
      [prédio_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/entregas - Criar nova entrega
router.post('/', authenticate, async (req, res) => {
  try {
    const { prédio_id, carrier_id, resident_id, número_rastreamento, status, data_entrega, observações } = req.body;
    
    if (!prédio_id || !carrier_id) {
      return res.status(400).json({ error: 'Campos obrigatórios: prédio_id, carrier_id' });
    }

    // Verificar se prédio e carrier existem
    const prédioCheck = await db.query('SELECT id FROM prédios WHERE id = $1', [prédio_id]);
    if (prédioCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Prédio não encontrado' });
    }

    const carrierCheck = await db.query('SELECT id FROM carriers WHERE id = $1', [carrier_id]);
    if (carrierCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Transportadora não encontrada' });
    }

    const result = await db.query(
      'INSERT INTO entregas (prédio_id, carrier_id, resident_id, número_rastreamento, status, data_entrega, observações) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [prédio_id, carrier_id, resident_id, número_rastreamento, status || 'pendente', data_entrega, observações]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Número de rastreamento já existe' });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/entregas/:id - Atualizar entrega
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, data_recebimento, observações } = req.body;

    const result = await db.query(
      'UPDATE entregas SET status = COALESCE($1, status), data_recebimento = COALESCE($2, data_recebimento), observações = COALESCE($3, observações), updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [status, data_recebimento, observações, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/entregas/:id - Deletar entrega
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM entregas WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }
    res.json({ message: 'Entrega deletada com sucesso', entrega: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
