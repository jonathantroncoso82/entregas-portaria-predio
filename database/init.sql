-- Tabela de Usuários (existente)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'resident',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Residentes (existente)
CREATE TABLE IF NOT EXISTS residents (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  apartment VARCHAR(50),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabela de Transportadoras (existente)
CREATE TABLE IF NOT EXISTS carriers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  cnpj VARCHAR(20) UNIQUE NOT NULL,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabela de Prédios
CREATE TABLE IF NOT EXISTS prédios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  endereço VARCHAR(500) NOT NULL,
  cidade VARCHAR(100) NOT NULL,
  estado VARCHAR(2) NOT NULL,
  cep VARCHAR(10),
  telefone VARCHAR(20),
  gerente_nome VARCHAR(255),
  gerente_email VARCHAR(255),
  gerente_telefone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Recepções
CREATE TABLE IF NOT EXISTS recepções (
  id SERIAL PRIMARY KEY,
  prédio_id INTEGER NOT NULL,
  nome VARCHAR(255) NOT NULL,
  localização VARCHAR(255),
  capacidade INTEGER,
  horário_abertura TIME,
  horário_fechamento TIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prédio_id) REFERENCES prédios(id) ON DELETE CASCADE
);

-- Tabela de Produtos
CREATE TABLE IF NOT EXISTS produtos (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  descrição TEXT,
  sku VARCHAR(100) UNIQUE NOT NULL,
  categoria VARCHAR(100),
  peso_kg DECIMAL(10, 2),
  dimensões VARCHAR(100),
  valor_unitário DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Entregas
CREATE TABLE IF NOT EXISTS entregas (
  id SERIAL PRIMARY KEY,
  prédio_id INTEGER NOT NULL,
  carrier_id INTEGER NOT NULL,
  resident_id INTEGER,
  número_rastreamento VARCHAR(100) UNIQUE,
  status VARCHAR(50) DEFAULT 'pendente',
  data_entrega TIMESTAMP,
  data_recebimento TIMESTAMP,
  observações TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prédio_id) REFERENCES prédios(id) ON DELETE CASCADE,
  FOREIGN KEY (carrier_id) REFERENCES carriers(id) ON DELETE CASCADE,
  FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE SET NULL
);

-- Tabela de Itens de Entrega
CREATE TABLE IF NOT EXISTS itens_entrega (
  id SERIAL PRIMARY KEY,
  entrega_id INTEGER NOT NULL,
  produto_id INTEGER NOT NULL,
  quantidade INTEGER NOT NULL,
  peso_total_kg DECIMAL(10, 2),
  valor_total DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (entrega_id) REFERENCES entregas(id) ON DELETE CASCADE,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE
);

-- Tabela de Recebimentos
CREATE TABLE IF NOT EXISTS recebimentos (
  id SERIAL PRIMARY KEY,
  entrega_id INTEGER NOT NULL,
  recepção_id INTEGER NOT NULL,
  data_recebimento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responsável_nome VARCHAR(255),
  responsável_email VARCHAR(255),
  assinatura_digital VARCHAR(500),
  observações TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (entrega_id) REFERENCES entregas(id) ON DELETE CASCADE,
  FOREIGN KEY (recepção_id) REFERENCES recepções(id) ON DELETE CASCADE
);

-- Tabela de Itens de Recebimento
CREATE TABLE IF NOT EXISTS itens_recebimento (
  id SERIAL PRIMARY KEY,
  recebimento_id INTEGER NOT NULL,
  item_entrega_id INTEGER NOT NULL,
  quantidade_recebida INTEGER NOT NULL,
  quantidade_danificada INTEGER DEFAULT 0,
  observações TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (recebimento_id) REFERENCES recebimentos(id) ON DELETE CASCADE,
  FOREIGN KEY (item_entrega_id) REFERENCES itens_entrega(id) ON DELETE CASCADE
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_recepções_prédio_id ON recepções(prédio_id);
CREATE INDEX IF NOT EXISTS idx_entregas_prédio_id ON entregas(prédio_id);
CREATE INDEX IF NOT EXISTS idx_entregas_carrier_id ON entregas(carrier_id);
CREATE INDEX IF NOT EXISTS idx_entregas_resident_id ON entregas(resident_id);
CREATE INDEX IF NOT EXISTS idx_itens_entrega_entrega_id ON itens_entrega(entrega_id);
CREATE INDEX IF NOT EXISTS idx_itens_entrega_produto_id ON itens_entrega(produto_id);
CREATE INDEX IF NOT EXISTS idx_recebimentos_entrega_id ON recebimentos(entrega_id);
CREATE INDEX IF NOT EXISTS idx_recebimentos_recepção_id ON recebimentos(recepção_id);
CREATE INDEX IF NOT EXISTS idx_itens_recebimento_recebimento_id ON itens_recebimento(recebimento_id);
CREATE INDEX IF NOT EXISTS idx_itens_recebimento_item_entrega_id ON itens_recebimento(item_entrega_id);
