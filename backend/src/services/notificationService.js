const pool = require('../db');

/**
 * Busca as regras de notificação cadastradas.
 */
async function listNotificationRules() {
  const result = await pool.query(
    `SELECT id, name, trigger_event, hours_threshold, is_active, created_at
     FROM notification_rules
     ORDER BY name`
  );
  return result.rows;
}

/**
 * Cria uma nova regra de notificação.
 */
async function createNotificationRule({ name, trigger_event, hours_threshold, is_active }) {
  const result = await pool.query(
    `INSERT INTO notification_rules (name, trigger_event, hours_threshold, is_active)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, trigger_event, hours_threshold ?? 24, is_active ?? true]
  );
  return result.rows[0];
}

/**
 * Atualiza uma regra de notificação existente.
 */
async function updateNotificationRule(id, { name, trigger_event, hours_threshold, is_active }) {
  const result = await pool.query(
    `UPDATE notification_rules
     SET name = COALESCE($1, name),
         trigger_event = COALESCE($2, trigger_event),
         hours_threshold = COALESCE($3, hours_threshold),
         is_active = COALESCE($4, is_active),
         updated_at = NOW()
     WHERE id = $5
     RETURNING *`,
    [name, trigger_event, hours_threshold, is_active, id]
  );
  return result.rows[0] || null;
}

/**
 * Remove uma regra de notificação.
 */
async function deleteNotificationRule(id) {
  const result = await pool.query(
    `DELETE FROM notification_rules WHERE id = $1 RETURNING id`,
    [id]
  );
  return result.rowCount > 0;
}

/**
 * Retorna entregas que violam as regras de notificação ativas.
 */
async function getNotificationAlerts() {
  const rulesResult = await pool.query(
    `SELECT * FROM notification_rules WHERE is_active = true`
  );
  const rules = rulesResult.rows;

  const alerts = [];

  for (const rule of rules) {
    let query = '';
    const params = [rule.hours_threshold];

    if (rule.trigger_event === 'pending_pickup') {
      query = `
        SELECT d.id, d.tracking_code, d.recipient_name, d.status,
               d.received_at, d.carrier_name,
               EXTRACT(EPOCH FROM (NOW() - d.received_at)) / 3600 AS hours_elapsed,
               $2 AS rule_name, $3 AS trigger_event
        FROM deliveries d
        WHERE d.status = 'pending'
          AND EXTRACT(EPOCH FROM (NOW() - d.received_at)) / 3600 >= $1
        ORDER BY d.received_at ASC
      `;
      params.push(rule.name, rule.trigger_event);
    } else if (rule.trigger_event === 'overdue') {
      query = `
        SELECT d.id, d.tracking_code, d.recipient_name, d.status,
               d.received_at, d.carrier_name,
               EXTRACT(EPOCH FROM (NOW() - d.received_at)) / 3600 AS hours_elapsed,
               $2 AS rule_name, $3 AS trigger_event
        FROM deliveries d
        WHERE d.status IN ('pending', 'notified')
          AND EXTRACT(EPOCH FROM (NOW() - d.received_at)) / 3600 >= $1
        ORDER BY d.received_at ASC
      `;
      params.push(rule.name, rule.trigger_event);
    }

    if (query) {
      const res = await pool.query(query, params);
      alerts.push(...res.rows);
    }
  }

  return alerts;
}

module.exports = {
  listNotificationRules,
  createNotificationRule,
  updateNotificationRule,
  deleteNotificationRule,
  getNotificationAlerts,
};
