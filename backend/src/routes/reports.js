const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');
const { buildCsv } = require('../utils/csvExporter');

// GET /api/reports/deliveries/summary
router.get('/deliveries/summary', auth, async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)                                              AS total,
        COUNT(*) FILTER (WHERE status = 'pendente')          AS pendentes,
        COUNT(*) FILTER (WHERE status = 'retirado')          AS retirados,
        COUNT(*) FILTER (WHERE status = 'devolvido')         AS devolvidos,
        COUNT(*) FILTER (
          WHERE status = 'pendente'
            AND recebido_em < NOW() - INTERVAL '3 days'
        )                                                    AS atrasados
      FROM deliveries
    `);
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/deliveries/by-period?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/deliveries/by-period', auth, async (req, res, next) => {
  try {
    const { start, end } = req.query;
    const startDate = start || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const endDate   = end   || new Date().toISOString().slice(0, 10);

    const result = await pool.query(`
      SELECT
        DATE(recebido_em)  AS dia,
        COUNT(*)           AS total,
        COUNT(*) FILTER (WHERE status = 'pendente')  AS pendentes,
        COUNT(*) FILTER (WHERE status = 'retirado')  AS retirados
      FROM deliveries
      WHERE recebido_em::date BETWEEN $1 AND $2
      GROUP BY dia
      ORDER BY dia
    `, [startDate, endDate]);

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/deliveries/by-carrier
router.get('/deliveries/by-carrier', auth, async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        c.id,
        c.name                                              AS transportadora,
        COUNT(d.id)                                         AS total,
        COUNT(d.id) FILTER (WHERE d.status = 'pendente')   AS pendentes,
        COUNT(d.id) FILTER (WHERE d.status = 'retirado')   AS retirados,
        ROUND(
          AVG(
            EXTRACT(EPOCH FROM (d.retirado_em - d.recebido_em)) / 3600
          ) FILTER (WHERE d.retirado_em IS NOT NULL),
          2
        )                                                   AS media_horas_retirada
      FROM carriers c
      LEFT JOIN deliveries d ON d.carrier_id = c.id
      GROUP BY c.id, c.name
      ORDER BY total DESC
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/deliveries/by-resident
router.get('/deliveries/by-resident', auth, async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        r.id,
        r.name                                              AS morador,
        r.apartment                                         AS apartamento,
        COUNT(d.id)                                         AS total,
        COUNT(d.id) FILTER (WHERE d.status = 'pendente')   AS pendentes,
        COUNT(d.id) FILTER (WHERE d.status = 'retirado')   AS retirados
      FROM residents r
      LEFT JOIN deliveries d ON d.resident_id = r.id
      GROUP BY r.id, r.name, r.apartment
      ORDER BY total DESC
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/deliveries/by-status
router.get('/deliveries/by-status', auth, async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        status,
        COUNT(*) AS total
      FROM deliveries
      GROUP BY status
      ORDER BY total DESC
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/deliveries/pending-pickup
router.get('/deliveries/pending-pickup', auth, async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        d.id,
        d.tracking_code,
        d.description,
        d.recebido_em,
        EXTRACT(EPOCH FROM (NOW() - d.recebido_em)) / 3600 AS horas_aguardando,
        r.name       AS morador,
        r.apartment  AS apartamento,
        c.name       AS transportadora
      FROM deliveries d
      JOIN residents r ON r.id = d.resident_id
      JOIN carriers  c ON c.id = d.carrier_id
      WHERE d.status = 'pendente'
      ORDER BY d.recebido_em ASC
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/deliveries/overdue?hours=72
router.get('/deliveries/overdue', auth, async (req, res, next) => {
  try {
    const hours = parseInt(req.query.hours || '72', 10);
    const result = await pool.query(`
      SELECT
        d.id,
        d.tracking_code,
        d.description,
        d.recebido_em,
        ROUND(
          EXTRACT(EPOCH FROM (NOW() - d.recebido_em)) / 3600,
          1
        )            AS horas_aguardando,
        r.name       AS morador,
        r.apartment  AS apartamento,
        r.email      AS email_morador,
        c.name       AS transportadora
      FROM deliveries d
      JOIN residents r ON r.id = d.resident_id
      JOIN carriers  c ON c.id = d.carrier_id
      WHERE d.status = 'pendente'
        AND d.recebido_em < NOW() - ($1 || ' hours')::INTERVAL
      ORDER BY d.recebido_em ASC
    `, [hours]);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/export/csv?type=deliveries&start=&end=
router.get('/export/csv', auth, async (req, res, next) => {
  try {
    const { type = 'deliveries', start, end } = req.query;
    const startDate = start || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const endDate   = end   || new Date().toISOString().slice(0, 10);

    let rows = [];
    let headers = [];
    let filename = 'relatorio.csv';

    if (type === 'deliveries') {
      const result = await pool.query(`
        SELECT
          d.id,
          d.tracking_code,
          d.description,
          d.status,
          d.recebido_em,
          d.retirado_em,
          r.name       AS morador,
          r.apartment  AS apartamento,
          c.name       AS transportadora
        FROM deliveries d
        JOIN residents r ON r.id = d.resident_id
        JOIN carriers  c ON c.id = d.carrier_id
        WHERE d.recebido_em::date BETWEEN $1 AND $2
        ORDER BY d.recebido_em DESC
      `, [startDate, endDate]);
      rows = result.rows;
      headers = ['id', 'tracking_code', 'description', 'status', 'recebido_em', 'retirado_em', 'morador', 'apartamento', 'transportadora'];
      filename = `entregas_${startDate}_${endDate}.csv`;
    } else if (type === 'overdue') {
      const result = await pool.query(`
        SELECT
          d.id,
          d.tracking_code,
          d.description,
          d.recebido_em,
          ROUND(EXTRACT(EPOCH FROM (NOW() - d.recebido_em)) / 3600, 1) AS horas_aguardando,
          r.name       AS morador,
          r.apartment  AS apartamento,
          r.email      AS email_morador,
          c.name       AS transportadora
        FROM deliveries d
        JOIN residents r ON r.id = d.resident_id
        JOIN carriers  c ON c.id = d.carrier_id
        WHERE d.status = 'pendente'
          AND d.recebido_em < NOW() - INTERVAL '72 hours'
        ORDER BY d.recebido_em ASC
      `);
      rows = result.rows;
      headers = ['id', 'tracking_code', 'description', 'recebido_em', 'horas_aguardando', 'morador', 'apartamento', 'email_morador', 'transportadora'];
      filename = `atrasadas_${startDate}_${endDate}.csv`;
    }

    const csv = buildCsv(headers, rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send('\uFEFF' + csv); // BOM para Excel
  } catch (err) {
    next(err);
  }
});

module.exports = router;
