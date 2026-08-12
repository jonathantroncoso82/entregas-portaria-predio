const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'recepcao',
  user: process.env.DB_USER || 'recepcao_user',
  password: process.env.DB_PASSWORD || 'recepcao_pass'
});

pool.on('error', (err) => {
  console.error('Erro no pool de conexão:', err);
});

module.exports = pool;
