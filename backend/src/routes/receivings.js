const express = require('express');
const router = express.Router();
const db = require('../db');
const { auditLogger } = require('../middleware/auditMiddleware');

// GET /api/receivings - List all receivings
router.get('/', auditLogger('READ', 'receivings'), async (req, res) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;
    let query = 'SELECT * FROM receivings WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = $' + (params.length + 1);
      params.push(status);
    }

    query += ' ORDER BY receiving_date DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await db.query(query, params);
    res.json({
      success: true,
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching receivings:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/receivings/:id - Get receiving by ID
router.get('/:id', auditLogger('READ', 'receivings'), async (req, res) => {
  try {
    const { id } = req.params;
    const receivingQuery = 'SELECT * FROM receivings WHERE id = $1';
    const receivingResult = await db.query(receivingQuery, [id]);

    if (receivingResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Receiving not found' });
    }

    const itemsQuery = 'SELECT ri.*, p.name, p.sku FROM receiving_items ri JOIN products p ON ri.product_id = p.id WHERE ri.receiving_id = $1';
    const itemsResult = await db.query(itemsQuery, [id]);

    res.json({
      success: true,
      data: {
        ...receivingResult.rows[0],
        items: itemsResult.rows
      }
    });
  } catch (error) {
    console.error('Error fetching receiving:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/receivings - Create new receiving
router.post('/', auditLogger('CREATE', 'receivings'), async (req, res) => {
  try {
    const { receiving_number, supplier_id, receiving_date, expected_date, status = 'pending', total_amount, notes } = req.body;

    if (!receiving_number || !receiving_date) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const result = await db.query(
      'INSERT INTO receivings (receiving_number, supplier_id, receiving_date, expected_date, status, total_amount, notes) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [receiving_number, supplier_id, receiving_date, expected_date, status, total_amount, notes]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating receiving:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/receivings/:id/items - Add item to receiving
router.post('/:id/items', auditLogger('CREATE', 'receiving_items'), async (req, res) => {
  try {
    const { id } = req.params;
    const { product_id, quantity_expected, unit_price } = req.body;

    if (!product_id || !quantity_expected || !unit_price) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const line_total = quantity_expected * unit_price;

    const result = await db.query(
      'INSERT INTO receiving_items (receiving_id, product_id, quantity_expected, unit_price, line_total) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [id, product_id, quantity_expected, unit_price, line_total]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error adding receiving item:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/receivings/:id - Update receiving
router.put('/:id', auditLogger('UPDATE', 'receivings'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, total_amount, notes } = req.body;

    const result = await db.query(
      'UPDATE receivings SET status = COALESCE($1, status), total_amount = COALESCE($2, total_amount), notes = COALESCE($3, notes), updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [status, total_amount, notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Receiving not found' });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating receiving:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
