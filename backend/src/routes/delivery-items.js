const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

// GET all delivery items
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT di.*, p.name as product_name, p.sku, d.id as delivery_id FROM delivery_items di JOIN products p ON di.product_id = p.id JOIN deliveries d ON di.delivery_id = d.id ORDER BY di.created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching delivery items:', error);
    res.status(500).json({ error: 'Failed to fetch delivery items' });
  }
});

// GET delivery items by delivery ID
router.get('/delivery/:delivery_id', authenticate, async (req, res) => {
  try {
    const { delivery_id } = req.params;
    const result = await db.query(
      'SELECT di.*, p.name as product_name, p.sku FROM delivery_items di JOIN products p ON di.product_id = p.id WHERE di.delivery_id = $1 ORDER BY di.created_at DESC',
      [delivery_id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching delivery items:', error);
    res.status(500).json({ error: 'Failed to fetch delivery items' });
  }
});

// GET delivery item by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'SELECT di.*, p.name as product_name, p.sku FROM delivery_items di JOIN products p ON di.product_id = p.id WHERE di.id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Delivery item not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching delivery item:', error);
    res.status(500).json({ error: 'Failed to fetch delivery item' });
  }
});

// POST create new delivery item
router.post('/', authenticate, async (req, res) => {
  try {
    const { delivery_id, product_id, quantity, unit_price } = req.body;
    
    if (!delivery_id || !product_id || !quantity || !unit_price) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const total_price = quantity * unit_price;
    
    const result = await db.query(
      'INSERT INTO delivery_items (delivery_id, product_id, quantity, unit_price, total_price) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [delivery_id, product_id, quantity, unit_price, total_price]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating delivery item:', error);
    res.status(500).json({ error: 'Failed to create delivery item' });
  }
});

// PUT update delivery item
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { delivery_id, product_id, quantity, unit_price } = req.body;
    
    let total_price = null;
    if (quantity && unit_price) {
      total_price = quantity * unit_price;
    }
    
    const result = await db.query(
      'UPDATE delivery_items SET delivery_id = COALESCE($1, delivery_id), product_id = COALESCE($2, product_id), quantity = COALESCE($3, quantity), unit_price = COALESCE($4, unit_price), total_price = COALESCE($5, total_price), updated_at = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
      [delivery_id, product_id, quantity, unit_price, total_price, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Delivery item not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating delivery item:', error);
    res.status(500).json({ error: 'Failed to update delivery item' });
  }
});

// DELETE delivery item
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM delivery_items WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Delivery item not found' });
    }
    
    res.json({ message: 'Delivery item deleted successfully' });
  } catch (error) {
    console.error('Error deleting delivery item:', error);
    res.status(500).json({ error: 'Failed to delete delivery item' });
  }
});

module.exports = router;
