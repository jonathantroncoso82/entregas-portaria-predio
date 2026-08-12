const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/entregadores', require('./routes/entregadores'));
app.use('/api/destinatarios', require('./routes/destinatarios'));
app.use('/api/entregas', require('./routes/entregas'));
app.use('/api/recepcoes', require('./routes/recepcoes'));
app.use('/api/itens-entrega', require('./routes/itensEntrega'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

module.exports = app;
