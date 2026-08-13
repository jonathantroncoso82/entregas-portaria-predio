const pool = require('../db');

/**
 * Resumo geral de entregas (totais por status).
 */
async function getSummary({ startDate, endDate }) {
  const params = [];
  let where = '';
  if (startDate && endDate) {
    params.push(startDate, endDate);
    where = 'WHERE d.created_at::date BETWEEN $1 AND $2';
  }

  const sql = `
    SELECT
      COUNT(*)                                                        AS total,
      COUNT(*) FILTER (WHERE d.status = 'pending')                   AS pending,
      COUNT(*) FILTER (WHERE d.status = 'received')                  AS received,
      COUNT(*) FILTER (WHERE d.status = 'picked_up')                 AS picked_up,
      COUNT(*) FILTER (WHERE d.status = 'returned')                  AS returned,
      ROUND(AVG(
        EXTRACT(EPOCH FROM (d.picked_up_at - d.received_at)) / 3600
      ) FILTER (WHERE d.picked_up_at IS NOT NULL), 2)                AS avg_pickup_hours
    FROM deliveries d
    ${where}
  `;
  const { rows } = await pool.query(sql, params);
  return rows[0];
}

/**
 * Entregas agrupadas por período (dia/semana/mês).
 */
async function getByPeriod({ startDate, endDate, groupBy = 'day' }) {
  const truncMap = { day: 'day', week: 'week', month: 'month' };
  const trunc = truncMap[groupBy] || 'day';

  const params = [];
  let where = '';
  if (startDate && endDate) {
    params.push(startDate, endDate);
    where = 'WHERE d.created_at::date BETWEEN $1 AND $2';
  }

  const sql = `
    SELECT
      DATE_TRUNC('${trunc}', d.created_at)::date AS period,
      COUNT(*)                                     AS total,
      COUNT(*) FILTER (WHERE d.status = 'pending')   AS pending,
      COUNT(*) FILTER (WHERE d.status = 'picked_up') AS picked_up
    FROM deliveries d
    ${where}
    GROUP BY 1
    ORDER BY 1
  `;
  const { rows } = await pool.query(sql, params);
  return rows;
}

/**
 * Entregas agrupadas por transportadora.
 */
async function getByCarrier({ startDate, endDate }) {
  const params = [];
  let where = '';
  if (startDate && endDate) {
    params.push(startDate, endDate);
    where = 'AND d.created_at::date BETWEEN $1 AND $2';
  }

  const sql = `
    SELECT
      c.id,
      c.name                                          AS carrier_name,
      COUNT(d.id)                                     AS total,
      COUNT(d.id) FILTER (WHERE d.status = 'picked_up') AS picked_up,
      COUNT(d.id) FILTER (WHERE d.status = 'pending')   AS pending,
      ROUND(
        COUNT(d.id) FILTER (WHERE d.status = 'picked_up')::numeric
        / NULLIF(COUNT(d.id), 0) * 100, 1
      )                                               AS pickup_rate_pct
    FROM carriers c
    LEFT JOIN deliveries d ON d.carrier_id = c.id
    WHERE 1=1 ${where}
    GROUP BY c.id, c.name
    ORDER BY total DESC
  `;
  const { rows } = await pool.query(sql, params);
  return rows;
}

/**
 * Entregas agrupadas por morador.
 */
async function getByResident({ startDate, endDate }) {
  const params = [];
  let where = '';
  if (startDate && endDate) {
    params.push(startDate, endDate);
    where = 'AND d.created_at::date BETWEEN $1 AND $2';
  }

  const sql = `
    SELECT
      r.id,
      r.name                                          AS resident_name,
      r.apartment,
      COUNT(d.id)                                     AS total,
      COUNT(d.id) FILTER (WHERE d.status = 'pending')   AS pending,
      COUNT(d.id) FILTER (WHERE d.status = 'picked_up') AS picked_up
    FROM residents r
    LEFT JOIN deliveries d ON d.resident_id = r.id
    WHERE 1=1 ${where}
    GROUP BY r.id, r.name, r.apartment
    ORDER BY total DESC
  `;
  const { rows } = await pool.query(sql, params);
  return rows;
}

/**
 * Distribuição de entregas por status.
 */
async function getByStatus({ startDate, endDate }) {
  const params = [];
  let where = '';
  if (startDate && endDate) {
    params.push(startDate, endDate);
    where = 'WHERE created_at::date BETWEEN $1 AND $2';
  }

  const sql = `
    SELECT
      status,
      COUNT(*) AS total
    FROM deliveries
    ${where}
    GROUP BY status
    ORDER BY total DESC
  `;
  const { rows } = await pool.query(sql, params);
  return rows;
}

/**
 * Entregas pendentes de retirada (status = 'received').
 */
async function getPendingPickup() {
  const sql = `
    SELECT
      d.id,
      d.tracking_code,
      d.received_at,
      d.notes,
      r.name        AS resident_name,
      r.apartment,
      c.name        AS carrier_name,
      EXTRACT(EPOCH FROM (NOW() - d.received_at)) / 3600 AS waiting_hours
    FROM deliveries d
    JOIN residents r  ON r.id = d.resident_id
    JOIN carriers  c  ON c.id = d.carrier_id
    WHERE d.status = 'received'
    ORDER BY d.received_at ASC
  `;
  const { rows } = await pool.query(sql);
  return rows;
}

/**
 * Entregas em atraso (aguardando retirada além do SLA configurado).
 */
async function getOverdue() {
  const slaSql = `SELECT hours_limit FROM sla_configs ORDER BY id DESC LIMIT 1`;
  const slaRes = await pool.query(slaSql);
  const hoursLimit = slaRes.rows.length ? slaRes.rows[0].hours_limit : 48;

  const sql = `
    SELECT
      d.id,
      d.tracking_code,
      d.received_at,
      d.notes,
      r.name        AS resident_name,
      r.apartment,
      c.name        AS carrier_name,
      ROUND(EXTRACT(EPOCH FROM (NOW() - d.received_at)) / 3600, 1) AS waiting_hours,
      $1::int                                                        AS sla_hours
    FROM deliveries d
    JOIN residents r ON r.id = d.resident_id
    JOIN carriers  c ON c.id = d.carrier_id
    WHERE d.status = 'received'
      AND d.received_at < NOW() - ($1 || ' hours')::interval
    ORDER BY d.received_at ASC
  `;
  const { rows } = await pool.query(sql, [hoursLimit]);
  return rows;
}

module.exports = {
  getSummary,
  getByPeriod,
  getByCarrier,
  getByResident,
  getByStatus,
  getPendingPickup,
  getOverdue,
};
