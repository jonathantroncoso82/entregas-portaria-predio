'use strict';

const { Router } = require('express');
const pool = require('../db');

const router = Router();

// GET /api/entregas
router.get('/', async (req, res, next) => {
  try {
    const { status, destinatario_id, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    let query = `
      SELECT
        e.id,
        e.codigo_rastreio,
        e.descricao,
        e.observacoes,
        e.status,
        e.recebido_em,
        e.retirado_em,
        e.criado_em,
        d.id   AS destinatario_id,
        d.nome AS destinatario_nome,
        d.apartamento,
        d.bloco,
        d.telefone AS destinatario_telefone,
        en.id   AS entregador_id,
        en.nome AS entregador_nome,
        en.empresa AS entregador_empresa,
        p.id          AS produto_id,
        p.descricao   AS produto_descricao,
        p.quantidade,
        p.peso_kg,
        p.fragil
      FROM entregas e
      JOIN destinatarios d  ON d.id = e.destinatario_id
      LEFT JOIN entregadores en ON en.id = e.entregador_id
      LEFT JOIN produtos p ON p.entrega_id = e.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      params.push(status);
      query += ` AND e.status = $${params.length}`;
    }
    if (destinatario_id) {
      params.push(destinatario_id);
      query += ` AND e.destinatario_id = $${params.length}`;
    }

    query += ` ORDER BY e.criado_em DESC`;
    params.push(parseInt(limit, 10));
    query += ` LIMIT $${params.length}`;
    params.push(offset);
    query += ` OFFSET $${params.length}`;

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/entregas/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT
        e.id,
        e.codigo_rastreio,
        e.descricao,
        e.observacoes,
        e.status,
        e.recebido_em,
        e.retirado_em,
        e.criado_em,
        d.id   AS destinatario_id,
        d.nome AS destinatario_nome,
        d.apartamento,
        d.bloco,
        d.telefone AS destinatario_telefone,
        en.id   AS entregador_id,
        en.nome AS entregador_nome,
        en.empresa AS entregador_empresa,
        p.id          AS produto_id,
        p.descricao   AS produto_descricao,
        p.quantidade,
        p.peso_kg,
        p.fragil
      FROM entregas e
      JOIN destinatarios d  ON d.id = e.destinatario_id
      LEFT JOIN entregadores en ON en.id = e.entregador_id
      LEFT JOIN produtos p ON p.entrega_id = e.id
      WHERE e.id = $1`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/entregas
router.post('/', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const {
      destinatario_id,
      entregador_id,
      codigo_rastreio,
      descricao,
      observacoes,
      produto,
    } = req.body;

    if (!destinatario_id) {
      return res.status(400).json({ error: 'Campo obrigatório: destinatario_id' });
    }

    await client.query('BEGIN');

    const { rows: entregaRows } = await client.query(
      `INSERT INTO entregas (destinatario_id, entregador_id, codigo_rastreio, descricao, observacoes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, destinatario_id, entregador_id, codigo_rastreio, descricao, observacoes, status, recebido_em, criado_em`,
      [
        destinatario_id,
        entregador_id || null,
        codigo_rastreio || null,
        descricao || null,
        observacoes || null,
      ]
    );

    const entrega = entregaRows[0];

    let produtoRow = null;
    if (produto) {
      const { rows: pRows } = await client.query(
        `INSERT INTO produtos (entrega_id, descricao, quantidade, peso_kg, fragil)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, entrega_id, descricao, quantidade, peso_kg, fragil`,
        [
          entrega.id,
          produto.descricao || null,
          produto.quantidade || 1,
          produto.peso_kg || null,
          produto.fragil || false,
        ]
      );
      produtoRow = pRows[0];
    }

    // Registrar histórico de status inicial
    await client.query(
      `INSERT INTO status_entrega (entrega_id, status, observacao)
       VALUES ($1, 'aguardando_retirada', 'Entrega registrada na recepção')`,
      [entrega.id]
    );

    await client.query('COMMIT');

    res.status(201).json({ ...entrega, produto: produtoRow });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

// PATCH /api/entregas/:id/status
router.patch('/:id/status', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { status, observacao } = req.body;

    const statusValidos = ['aguardando_retirada', 'retirada', 'devolvida', 'extraviada'];
    if (!status || !statusValidos.includes(status)) {
      return res.status(400).json({
        error: `Status inválido. Valores aceitos: ${statusValidos.join(', ')}`,
      });
    }

    await client.query('BEGIN');

    const updateFields = { status };
    if (status === 'retirada') {
      updateFields.retirado_em = new Date();
    }

    const { rows } = await client.query(
      `UPDATE entregas
       SET status = $1, retirado_em = CASE WHEN $1 = 'retirada' THEN NOW() ELSE retirado_em END
       WHERE id = $2
       RETURNING id, status, retirado_em, criado_em`,
      [status, id]
    );

    if (rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Entrega não encontrada' });
    }

    await client.query(
      `INSERT INTO status_entrega (entrega_id, status, observacao)
       VALUES ($1, $2, $3)`,
      [id, status, observacao || null]
    );

    await client.query('COMMIT');
    res.json(rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

module.exports = router;
