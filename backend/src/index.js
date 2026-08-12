const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const residentsRoutes = require('./routes/residents');
const carriersRoutes = require('./routes/carriers');
const deliveriesRoutes = require('./routes/deliveries');
const prédiosRoutes = require('./routes/prédios');
const recepçõesRoutes = require('./routes/recepções');
const produtosRoutes = require('./routes/produtos');
const entregasRoutes = require('./routes/entregas');
const itensEntregaRoutes = require('./routes/itens-entrega');
const recebimentosRoutes = require('./routes/recebimentos');
const itensRecebimentoRoutes = require('./routes/itens-recebimento');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/residents', residentsRoutes);
app.use('/api/carriers', carriersRoutes);
app.use('/api/deliveries', deliveriesRoutes);
app.use('/api/prédios', prédiosRoutes);
app.use('/api/recepções', recepçõesRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/entregas', entregasRoutes);
app.use('/api/itens-entrega', itensEntregaRoutes);
app.use('/api/recebimentos', recebimentosRoutes);
app.use('/api/itens-recebimento', itensRecebimentoRoutes);

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
