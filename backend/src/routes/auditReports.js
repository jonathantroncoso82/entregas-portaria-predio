const express = require('express');
const router = express.Router();
const db = require('../db');
const { auditLogger } = require('../middleware/auditMiddleware');

// GET /api/reports/audit-logs - Get audit logs
router.get('/audit-logs', auditLogger('READ', 'audit_logs'), async (req, res) => {
  try {
    const { startDate, endDate, action, entityType, limit = 100, offset = 0 } = req.query;
    let query = 'SELECT * FROM audit_logs WHERE 1=1';
    const params = [];

    if (startDate) {
      query += ' AND timestamp >= $' + (params.length + 1);
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND timestamp <= $' + (params.length + 1);
      params.push(endDate);
    }

    if (action) {
      query += ' AND action = $' + (params.length + 1);
      params.push(action);
    }

    if (entityType) {
      query += ' AND entity_type = $' + (params.length + 1);
      params.push(entityType);
    }

    query += ' ORDER BY timestamp DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await db.query(query, params);
    const countResult = await db.query('SELECT COUNT(*) as total FROM audit_logs WHERE 1=1' + (startDate ? ' AND timestamp >= $1' : '') + (endDate ? ' AND timestamp <= $' + (startDate ? 2 : 1) : ''));

    res.json({
      success: true,
      data: result.rows,
      total: parseInt(countResult.rows[0].total),
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
