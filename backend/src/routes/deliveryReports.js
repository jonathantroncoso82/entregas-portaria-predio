const express = require('express');
const router = express.Router();
const db = require('../db');
const { auditLogger } = require('../middleware/auditMiddleware');
const { exportToCSV } = require('../utils/csvExporter');

// GET /api/reports/deliveries/by-product - Deliveries grouped by product
router.get('/deliveries/by-product', auditLogger('READ', 'reports'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let query = `
      SELECT 
        p.id,
        p.name,
        p.sku,
        COUNT(DISTINCT d.id) as delivery_count,
        SUM(di.quantity_delivered) as total_quantity_delivered,
        SUM(di.line_total) as total_amount,
        AVG(di.unit_price) as avg_unit_price
      FROM products p
      LEFT JOIN delivery_items di ON p.id = di.product_id
      LEFT JOIN deliveries d ON di.delivery_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      query += ' AND d.delivery_date >= $' + (params.length + 1);
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND d.delivery_date <= $' + (params.length + 1);
      params.push(endDate);
    }

    query += ' GROUP BY p.id, p.name, p.sku ORDER BY total_amount DESC';

    const result = await db.query(query, params);
    res.json({
      success: true,
      data: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error generating product delivery report:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/reports/deliveries/export/csv - Export deliveries to CSV
router.get('/deliveries/export/csv', auditLogger('EXPORT', 'deliveries'), async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    let query = `
      SELECT 
        d.id,
        d.delivery_number,
        d.customer_id,
        d.delivery_date,
        d.expected_date,
        d.status,
        d.total_amount,
        d.notes,
        COUNT(di.id) as item_count,
        STRING_AGG(DISTINCT p.name, ', ') as products
      FROM deliveries d
      LEFT JOIN delivery_items di ON d.id = di.delivery_id
      LEFT JOIN products p ON di.product_id = p.id
      WHERE 1=1
    `;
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

    query += ' GROUP BY d.id ORDER BY d.delivery_date DESC';

    const result = await db.query(query, params);
    const csv = exportToCSV(result.rows, [
      'id',
      'delivery_number',
      'customer_id',
      'delivery_date',
      'expected_date',
      'status',
      'total_amount',
      'item_count',
      'products'
    ]);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="deliveries_' + new Date().toISOString().split('T')[0] + '.csv"');
    res.send(csv);
  } catch (error) {
    console.error('Error exporting deliveries to CSV:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
