const express = require('express');
const router = express.Router();
const db = require('../db');
const { auditLogger } = require('../middleware/auditMiddleware');

// GET /api/products - List all products
router.get('/', auditLogger('READ', 'products'), async (req, res) => {
  try {
    const { active = true, limit = 100, offset = 0 } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (active !== undefined) {
      query += ' AND active = $' + (params.length + 1);
      params.push(active === 'true');
    }

    query += ' ORDER BY name ASC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await db.query(query, params);
    res.json({
      success: true,
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/products/:id - Get product by ID
router.get('/:id', auditLogger('READ', 'products'), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM products WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/products - Create new product
router.post('/', auditLogger('CREATE', 'products'), async (req, res) => {
  try {
    const { name, sku, description, unit_price, category, active = true } = req.body;

    if (!name || !sku || !unit_price) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const result = await db.query(
      'INSERT INTO products (name, sku, description, unit_price, category, active) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [name, sku, description, unit_price, category, active]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', auditLogger('UPDATE', 'products'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, description, unit_price, category, active } = req.body;

    const result = await db.query(
      'UPDATE products SET name = COALESCE($1, name), sku = COALESCE($2, sku), description = COALESCE($3, description), unit_price = COALESCE($4, unit_price), category = COALESCE($5, category), active = COALESCE($6, active), updated_at = CURRENT_TIMESTAMP WHERE id = $7 RETURNING *',
      [name, sku, description, unit_price, category, active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
