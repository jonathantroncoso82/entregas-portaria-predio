const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// GET /api/compliance/sla
// Retorna métricas de SLA: entregas dentro e fora do prazo configurado
router.get('/sla', auth, async (req, res, next) => {
  try {
    const { days = 3 } = req.query;
    const slaHours = parseInt(days, 10) * 24;

    const result = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'retirada') AS total_retiradas,
         COUNT(*) FILTER (
           WHERE status = 'retirada'
             AND EXTRACT(EPOCH FROM (updated_at - created_at))/3600 <= $1
         ) AS dentro_sla,
         COUNT(*) FILTER (
           WHERE status = 'retirada'
             AND EXTRACT(EPOCH FROM (updated_at - created_at))/3600 > $1
         ) AS fora_sla,
         COUNT(*) FILTER (
           WHERE status != 'retirada'
             AND EXTRACT(EPOCH FROM (NOW() - created_at))/3600 > $1
         ) AS pendentes_vencidas,
         COUNT(*) FILTER (WHERE status != 'retirada') AS pendentes_total,
         ROUND(
           100.0 * COUNT(*) FILTER (
             WHERE status = 'retirada'
               AND EXTRACT(EPOCH FROM (updated_at - created_at))/3600 <= $1
           ) / NULLIF(COUNT(*) FILTER (WHERE status = 'retirada'), 0),
           2
         ) AS percentual_sla
       FROM deliveries`,
      [slaHours]
    );

    const row = result.rows[0];
    res.json({
      sla_horas: slaHours,
      total_retiradas: parseInt(row.total_retiradas, 10),
      dentro_sla: parseInt(row.dentro_sla, 10),
      fora_sla: parseInt(row.fora_sla, 10),
      pendentes_total: parseInt(row.pendentes_total, 10),
      pendentes_vencidas: parseInt(row.pendentes_vencidas, 10),
      percentual_sla: parseFloat(row.percentual_sla) || 0,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/compliance/notifications
// Lista regras de notificação e entregas que as disparam
router.get('/notifications', auth, async (req, res, next) => {
  try {
    const rulesResult = await pool.query(
      `SELECT id, name, hours_threshold, is_active, created_at
       FROM notification_rules
       WHERE is_active = true
       ORDER BY hours_threshold ASC`
    );

    const rules = rulesResult.rows;

    const enriched = await Promise.all(
      rules.map(async (rule) => {
        const affected = await pool.query(
          `SELECT d.id, d.tracking_code, d.recipient_name, d.status,
                  d.created_at,
                  ROUND(EXTRACT(EPOCH FROM (NOW() - d.created_at))/3600, 1) AS horas_aguardando
           FROM deliveries d
           WHERE d.status NOT IN ('retirada', 'devolvida')
             AND EXTRACT(EPOCH FROM (NOW() - d.created_at))/3600 >= $1
           ORDER BY d.created_at ASC
           LIMIT 50`,
          [rule.hours_threshold]
        );
        return {
          ...rule,
          entregas_afetadas: affected.rows,
          total_afetadas: affected.rowCount,
        };
      })
    );

    res.json({ rules: enriched });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
