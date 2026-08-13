const pool = require('../db');

/**
 * Registra uma entrada no log de auditoria.
 * @param {Object} params
 * @param {number|null} params.userId
 * @param {string} params.action   - ex: 'CREATE_DELIVERY', 'UPDATE_STATUS'
 * @param {string} params.entity   - ex: 'deliveries'
 * @param {number|null} params.entityId
 * @param {Object|null} params.oldData
 * @param {Object|null} params.newData
 * @param {string|null} params.ipAddress
 */
async function logAction({ userId, action, entity, entityId, oldData, newData, ipAddress }) {
  try {
    await pool.query(
      `INSERT INTO audit_logs
         (user_id, action, entity, entity_id, old_data, new_data, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId || null,
        action,
        entity,
        entityId || null,
        oldData ? JSON.stringify(oldData) : null,
        newData ? JSON.stringify(newData) : null,
        ipAddress || null,
      ]
    );
  } catch (err) {
    console.error('[AuditService] Falha ao registrar log:', err.message);
  }
}

/**
 * Busca logs de auditoria com filtros opcionais.
 */
async function getLogs({ entity, action, userId, startDate, endDate, page, limit }) {
  const conditions = [];
  const values = [];
  let idx = 1;

  if (entity) {
    conditions.push(`al.entity = $${idx++}`);
    values.push(entity);
  }
  if (action) {
    conditions.push(`al.action ILIKE $${idx++}`);
    values.push(`%${action}%`);
  }
  if (userId) {
    conditions.push(`al.user_id = $${idx++}`);
    values.push(userId);
  }
  if (startDate) {
    conditions.push(`al.created_at >= $${idx++}`);
    values.push(startDate);
  }
  if (endDate) {
    conditions.push(`al.created_at <= $${idx++}`);
    values.push(endDate);
  }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const pageNum = parseInt(page, 10) || 1;
  const pageSize = parseInt(limit, 10) || 50;
  const offset = (pageNum - 1) * pageSize;

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM audit_logs al ${where}`,
    values
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const dataResult = await pool.query(
    `SELECT
       al.id,
       al.action,
       al.entity,
       al.entity_id,
       al.old_data,
       al.new_data,
       al.ip_address,
       al.created_at,
       u.name AS user_name,
       u.email AS user_email
     FROM audit_logs al
     LEFT JOIN users u ON u.id = al.user_id
     ${where}
     ORDER BY al.created_at DESC
     LIMIT $${idx++} OFFSET $${idx++}`,
    [...values, pageSize, offset]
  );

  return {
    data: dataResult.rows,
    pagination: {
      total,
      page: pageNum,
      limit: pageSize,
      pages: Math.ceil(total / pageSize),
    },
  };
}

/**
 * Busca um log específico pelo ID.
 */
async function getLogById(id) {
  const result = await pool.query(
    `SELECT
       al.id,
       al.action,
       al.entity,
       al.entity_id,
       al.old_data,
       al.new_data,
       al.ip_address,
       al.created_at,
       u.name AS user_name,
       u.email AS user_email
     FROM audit_logs al
     LEFT JOIN users u ON u.id = al.user_id
     WHERE al.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

module.exports = { logAction, getLogs, getLogById };
