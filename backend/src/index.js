const express = require('express');
const cors = require('cors');
const entregasRoutes = require('./routes/entregas');
const destinatariosRoutes = require('./routes/destinatarios');
const entregadoresRoutes = require('./routes/entregadores');
const produtosRoutes = require('./routes/produtos');
const prediosRoutes = require('./routes/predios');
const recepcionistasRoutes = require('./routes/recepcionistas');
const fornecedoresRoutes = require('./routes/fornecedores');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rotas
app.use('/api/entregas', entregasRoutes);
app.use('/api/destinatarios', destinatariosRoutes);
app.use('/api/entregadores', entregadoresRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/predios', prediosRoutes);
app.use('/api/recepcionistas', recepcionistasRoutes);
app.use('/api/fornecedores', fornecedoresRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
