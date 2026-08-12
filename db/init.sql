-- Tabela de Entregas
CREATE TABLE IF NOT EXISTS entregas (
  id SERIAL PRIMARY KEY,
  numero_rastreamento VARCHAR(50) UNIQUE NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pendente',
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  destinatario_id INTEGER NOT NULL,
  entregador_id INTEGER,
  FOREIGN KEY (destinatario_id) REFERENCES destinatarios(id) ON DELETE CASCADE,
  FOREIGN KEY (entregador_id) REFERENCES entregadores(id) ON DELETE SET NULL
);

-- Tabela de Destinatários
CREATE TABLE IF NOT EXISTS destinatarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefone VARCHAR(20),
  endereco TEXT NOT NULL,
  cidade VARCHAR(100),
  estado VARCHAR(2),
  cep VARCHAR(10),
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Entregadores
CREATE TABLE IF NOT EXISTS entregadores (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefone VARCHAR(20),
  veiculo VARCHAR(100),
  placa VARCHAR(10),
  status VARCHAR(50) NOT NULL DEFAULT 'disponivel',
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Produtos
CREATE TABLE IF NOT EXISTS produtos (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  preco DECIMAL(10, 2) NOT NULL,
  estoque INTEGER NOT NULL DEFAULT 0,
  sku VARCHAR(100) UNIQUE,
  categoria VARCHAR(100),
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Prédios
CREATE TABLE IF NOT EXISTS predios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  endereco TEXT NOT NULL,
  cidade VARCHAR(100),
  estado VARCHAR(2),
  cep VARCHAR(10),
  numero_andares INTEGER,
  capacidade_total INTEGER,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Recepcionistas
CREATE TABLE IF NOT EXISTS recepcionistas (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  telefone VARCHAR(20),
  cpf VARCHAR(14) UNIQUE,
  predio_id INTEGER NOT NULL,
  turno VARCHAR(50),
  data_contratacao DATE,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (predio_id) REFERENCES predios(id) ON DELETE CASCADE
);

-- Tabela de Fornecedores
CREATE TABLE IF NOT EXISTS fornecedores (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefone VARCHAR(20),
  cnpj VARCHAR(18) UNIQUE,
  endereco TEXT,
  cidade VARCHAR(100),
  estado VARCHAR(2),
  cep VARCHAR(10),
  contato_principal VARCHAR(255),
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Itens de Entrega
CREATE TABLE IF NOT EXISTS itens_entrega (
  id SERIAL PRIMARY KEY,
  entrega_id INTEGER NOT NULL,
  produto_id INTEGER NOT NULL,
  quantidade INTEGER NOT NULL,
  preco_unitario DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (entrega_id) REFERENCES entregas(id) ON DELETE CASCADE,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE RESTRICT
);

-- Índices para melhor performance
CREATE INDEX idx_entregas_status ON entregas(status);
CREATE INDEX idx_entregas_destinatario ON entregas(destinatario_id);
CREATE INDEX idx_entregas_entregador ON entregas(entregador_id);
CREATE INDEX idx_recepcionistas_predio ON recepcionistas(predio_id);
CREATE INDEX idx_itens_entrega_entrega ON itens_entrega(entrega_id);
CREATE INDEX idx_itens_entrega_produto ON itens_entrega(produto_id);
CREATE INDEX idx_produtos_categoria ON produtos(categoria);
CREATE INDEX idx_destinatarios_cidade ON destinatarios(cidade);
