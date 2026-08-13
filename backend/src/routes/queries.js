const express = require('express');
const router = express.Router();
const db = require('../db');
const { auditLogger } = require('../middleware/auditMiddleware');

// GET /api/queries/deliveries - List all deliveries
router.get('/deliveries', auditLogger('READ', 'deliveries'), async (req, res) => {
  try {
    const { status, startDate, endDate, limit = 50, offset = 0 } = req.query;
    let query = 'SELECT d.*, COUNT(di.id) as item_count FROM deliveries d LEFT JOIN delivery_items di ON d.id = di.delivery_id WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND d.status = $' + (params.length + 1);
      params.push(status);
    }

    if (startDate) {
      query += ' AND d.delivery_date >= $' + (params.length + 1);
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND d.delivery_date <= $' + (params.length + 1);
      params.push(endDate);
    }

    query += ' GROUP BY d.id ORDER BY d.delivery_date DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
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

// GET /api/queries/receivings - List all receivings
router.get('/receivings', auditLogger('READ', 'receivings'), async (req, res) => {
  try {
    const { status, startDate, endDate, limit = 50, offset = 0 } = req.query;
    let query = 'SELECT r.*, COUNT(ri.id) as item_count FROM receivings r LEFT JOIN receiving_items ri ON r.id = ri.receiving_id WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND r.status = $' + (params.length + 1);
      params.push(status);
    }

    if (startDate) {
      query += ' AND r.receiving_date >= $' + (params.length + 1);
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND r.receiving_date <= $' + (params.length + 1);
      params.push(endDate);
    }

    query += ' GROUP BY r.id ORDER BY r.receiving_date DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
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

// GET /api/queries/deliveries/:id - Get delivery details
router.get('/deliveries/:id', auditLogger('READ', 'deliveries'), async (req, res) => {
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

module.exports = router;
