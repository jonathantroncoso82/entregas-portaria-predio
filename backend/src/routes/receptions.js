const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET all receptions
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT r.*, b.name as building_name, u.name as responsible_user_name FROM receptions r JOIN buildings b ON r.building_id = b.id JOIN users u ON r.responsible_user_id = u.id ORDER BY r.created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching receptions:', error);
    res.status(500).json({ error: 'Failed to fetch receptions' });
  }
});

// GET reception by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT r.*, b.name as building_name, u.name as responsible_user_name FROM receptions r JOIN buildings b ON r.building_id = b.id JOIN users u ON r.responsible_user_id = u.id WHERE r.id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reception not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching reception:', error);
    res.status(500).json({ error: 'Failed to fetch reception' });
  }
});

// POST create new reception
router.post('/', authenticate, async (req, res) => {
  try {
    const { building_id, reception_date, responsible_user_id, status, notes } = req.body;
    
    if (!building_id || !reception_date || !responsible_user_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const result = await db.query(
      'INSERT INTO receptions (building_id, reception_date, responsible_user_id, status, notes) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [building_id, reception_date, responsible_user_id, status || 'pending', notes || null]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating reception:', error);
    res.status(500).json({ error: 'Failed to create reception' });
  }
});

// PUT update reception
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { building_id, reception_date, responsible_user_id, status, notes } = req.body;
    
    const result = await db.query(
      'UPDATE receptions SET building_id = COALESCE($1, building_id), reception_date = COALESCE($2, reception_date), responsible_user_id = COALESCE($3, responsible_user_id), status = COALESCE($4, status), notes = COALESCE($5, notes), updated_at = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
      [building_id, reception_date, responsible_user_id, status, notes, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reception not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating reception:', error);
    res.status(500).json({ error: 'Failed to update reception' });
  }
});

// DELETE reception
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM receptions WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reception not found' });
    }
    
    res.json({ message: 'Reception deleted successfully' });
  } catch (error) {
    console.error('Error deleting reception:', error);
    res.status(500).json({ error: 'Failed to delete reception' });
  }
});

module.exports = router;
