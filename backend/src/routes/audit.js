const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/audit/logs
router.get('/logs', auth, async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 50,
      entity_type,
      entity_id,
      action,
      user_id,
      date_from,
      date_to,
    } = req.query;

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const conditions = [];
    const params = [];
    let idx = 1;

    if (entity_type) { conditions.push(`entity_type = $${idx++}`); params.push(entity_type); }
    if (entity_id)   { conditions.push(`entity_id = $${idx++}`);   params.push(entity_id); }
    if (action)      { conditions.push(`action = $${idx++}`);      params.push(action); }
    if (user_id)     { conditions.push(`user_id = $${idx++}`);     params.push(user_id); }
    if (date_from)   { conditions.push(`created_at >= $${idx++}`); params.push(date_from); }
    if (date_to)     { conditions.push(`created_at <= $${idx++}`); params.push(date_to); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM audit_logs ${where}`,
      params
    );
    const total = parseInt(countResult.rows[0].count, 10);

    params.push(parseInt(limit, 10));
    params.push(offset);

    const result = await pool.query(
      `SELECT
         al.id,
         al.entity_type,
         al.entity_id,
         al.action,
         al.old_data,
         al.new_data,
         al.ip_address,
         al.user_agent,
         al.created_at,
         u.name  AS user_name,
         u.email AS user_email
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id
       ${where}
       ORDER BY al.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      params
    );

    res.json({
      data: result.rows,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/audit/logs/:id
router.get('/logs/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT
         al.*,
         u.name  AS user_name,
         u.email AS user_email
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id
       WHERE al.id = $1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Log de auditoria não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
