const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET all buildings
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM buildings ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching buildings:', error);
    res.status(500).json({ error: 'Failed to fetch buildings' });
  }
});

// GET building by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM buildings WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Building not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching building:', error);
    res.status(500).json({ error: 'Failed to fetch building' });
  }
});

// POST create new building
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, address, city, state, zip_code, phone, email } = req.body;
    
    if (!name || !address || !city || !state) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const result = await db.query(
      'INSERT INTO buildings (name, address, city, state, zip_code, phone, email) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, address, city, state, zip_code || null, phone || null, email || null]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating building:', error);
    res.status(500).json({ error: 'Failed to create building' });
  }
});

// PUT update building
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, city, state, zip_code, phone, email } = req.body;
    
    const result = await db.query(
      'UPDATE buildings SET name = COALESCE($1, name), address = COALESCE($2, address), city = COALESCE($3, city), state = COALESCE($4, state), zip_code = COALESCE($5, zip_code), phone = COALESCE($6, phone), email = COALESCE($7, email), updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
      [name, address, city, state, zip_code, phone, email, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Building not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating building:', error);
    res.status(500).json({ error: 'Failed to update building' });
  }
});

// DELETE building
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM buildings WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Building not found' });
    }
    
    res.json({ message: 'Building deleted successfully' });
  } catch (error) {
    console.error('Error deleting building:', error);
    res.status(500).json({ error: 'Failed to delete building' });
  }
});

module.exports = router;
