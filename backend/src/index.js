import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pkg from 'pg';

const { Pool } = pkg;

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});

app.use(cors());
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.status(200).json({ status: 'ok', timestamp: result.rows[0].now });
  } catch (err) {
    res.status(503).json({ status: 'error', message: err.message });
  }
});

app.get('/api/recebimentos', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || '';
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM recebimentos';
    const params = [];

    if (status) {
      query += ' WHERE status = $1';
      params.push(status);
    }

    query += ' ORDER BY data_recebimento DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await pool.query(query, params);

    let countQuery = 'SELECT COUNT(*) FROM recebimentos';
    const countParams = [];
    if (status) {
      countQuery += ' WHERE status = $1';
      countParams.push(status);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);
    const pages = Math.ceil(total / limit);

    res.json({
      data: result.rows,
      pagination: { page, limit, total, pages },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/recebimentos/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM recebimentos WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/recebimentos', async (req, res) => {
  try {
    const { numero_recebimento, data_recebimento, status, observacoes } = req.body;
    const result = await pool.query(
      'INSERT INTO recebimentos (numero_recebimento, data_recebimento, status, observacoes) VALUES ($1, $2, $3, $4) RETURNING *',
      [numero_recebimento, data_recebimento, status || 'pendente', observacoes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/recebimentos/:id', async (req, res) => {
  try {
    const { numero_recebimento, data_recebimento, status, observacoes } = req.body;
    const result = await pool.query(
      'UPDATE recebimentos SET numero_recebimento = $1, data_recebimento = $2, status = $3, observacoes = $4 WHERE id = $5 RETURNING *',
      [numero_recebimento, data_recebimento, status, observacoes, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/recebimentos/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM recebimentos WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recebimento não encontrado' });
    }
    res.json({ message: 'Recebimento deletado com sucesso' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Backend rodando em http://localhost:${port}`);
});
