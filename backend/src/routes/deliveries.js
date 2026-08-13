const express = require('express');
const router = express.Router();
const db = require('../db');
const { auditLogger } = require('../middleware/auditMiddleware');

// GET /api/deliveries - List all deliveries
router.get('/', auditLogger('READ', 'deliveries'), async (req, res) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;
    let query = 'SELECT * FROM deliveries WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = $' + (params.length + 1);
      params.push(status);
    }

    query += ' ORDER BY delivery_date DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await db.query(query, params);
    res.json({
      success: true,
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching deliveries:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/deliveries/:id - Get delivery by ID
router.get('/:id', auditLogger('READ', 'deliveries'), async (req, res) => {
  try {
    const { id } = req.params;
    const deliveryQuery = 'SELECT * FROM deliveries WHERE id = $1';
    const deliveryResult = await db.query(deliveryQuery, [id]);

    if (deliveryResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Delivery not found' });
    }

    const itemsQuery = 'SELECT di.*, p.name, p.sku FROM delivery_items di JOIN products p ON di.product_id = p.id WHERE di.delivery_id = $1';
    const itemsResult = await db.query(itemsQuery, [id]);

    res.json({
      success: true,
      data: {
        ...deliveryResult.rows[0],
        items: itemsResult.rows
      }
    });
  } catch (error) {
    console.error('Error fetching delivery:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/deliveries - Create new delivery
router.post('/', auditLogger('CREATE', 'deliveries'), async (req, res) => {
  try {
    const { delivery_number, customer_id, delivery_date, expected_date, status = 'pending', total_amount, notes } = req.body;

    if (!delivery_number || !delivery_date) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const result = await db.query(
      'INSERT INTO deliveries (delivery_number, customer_id, delivery_date, expected_date, status, total_amount, notes) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [delivery_number, customer_id, delivery_date, expected_date, status, total_amount, notes]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating delivery:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/deliveries/:id/items - Add item to delivery
router.post('/:id/items', auditLogger('CREATE', 'delivery_items'), async (req, res) => {
  try {
    const { id } = req.params;
    const { product_id, quantity_ordered, unit_price } = req.body;

    if (!product_id || !quantity_ordered || !unit_price) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const line_total = quantity_ordered * unit_price;

    const result = await db.query(
      'INSERT INTO delivery_items (delivery_id, product_id, quantity_ordered, unit_price, line_total) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [id, product_id, quantity_ordered, unit_price, line_total]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error adding delivery item:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/deliveries/:id - Update delivery
router.put('/:id', auditLogger('UPDATE', 'deliveries'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, total_amount, notes } = req.body;

    const result = await db.query(
      'UPDATE deliveries SET status = COALESCE($1, status), total_amount = COALESCE($2, total_amount), notes = COALESCE($3, notes), updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [status, total_amount, notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Delivery not found' });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating delivery:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
