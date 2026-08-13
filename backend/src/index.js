const express = require('express');
const cors = require('cors');
const db = require('./db');
const reportsRouter = require('./routes/reports');
const auditRouter = require('./routes/audit');
const searchRouter = require('./routes/search');
const complianceRouter = require('./routes/compliance');
const queriesRouter = require('./routes/queries');
const deliveryReportsRouter = require('./routes/deliveryReports');
const auditReportsRouter = require('./routes/auditReports');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/reports', reportsRouter);
app.use('/api/audit', auditRouter);
app.use('/api/search', searchRouter);
app.use('/api/compliance', complianceRouter);
app.use('/api/queries', queriesRouter);
app.use('/api/reports', deliveryReportsRouter);
app.use('/api/reports', auditReportsRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

module.exports = app;
