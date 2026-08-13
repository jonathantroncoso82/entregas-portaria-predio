CREATE TABLE IF NOT EXISTS recebimentos (
  id SERIAL PRIMARY KEY,
  numero_recebimento VARCHAR(255) NOT NULL UNIQUE,
  data_recebimento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) NOT NULL DEFAULT 'pendente',
  observacoes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_recebimentos_status ON recebimentos(status);
CREATE INDEX idx_recebimentos_data ON recebimentos(data_recebimento);
