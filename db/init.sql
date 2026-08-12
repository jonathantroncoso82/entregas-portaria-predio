-- Criar tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de entregadores
CREATE TABLE IF NOT EXISTS entregadores (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  veiculo VARCHAR(255) NOT NULL,
  placa VARCHAR(20) NOT NULL UNIQUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de destinatários
CREATE TABLE IF NOT EXISTS destinatarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  endereco VARCHAR(500) NOT NULL,
  telefone VARCHAR(20),
  email VARCHAR(255),
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de entregas
CREATE TABLE IF NOT EXISTS entregas (
  id SERIAL PRIMARY KEY,
  entregador_id INTEGER NOT NULL REFERENCES entregadores(id) ON DELETE CASCADE,
  destinatario_id INTEGER NOT NULL REFERENCES destinatarios(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pendente',
  data_entrega DATE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de recepções
CREATE TABLE IF NOT EXISTS recepcoes (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  descricao TEXT,
  status VARCHAR(50) DEFAULT 'aberta',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de itens de entrega
CREATE TABLE IF NOT EXISTS itens_entrega (
  id SERIAL PRIMARY KEY,
  entrega_id INTEGER NOT NULL REFERENCES entregas(id) ON DELETE CASCADE,
  recepcao_id INTEGER NOT NULL REFERENCES recepcoes(id) ON DELETE CASCADE,
  descricao TEXT,
  quantidade INTEGER DEFAULT 1,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_entregadores_usuario_id ON entregadores(usuario_id);
CREATE INDEX IF NOT EXISTS idx_entregas_entregador_id ON entregas(entregador_id);
CREATE INDEX IF NOT EXISTS idx_entregas_destinatario_id ON entregas(destinatario_id);
CREATE INDEX IF NOT EXISTS idx_entregas_status ON entregas(status);
CREATE INDEX IF NOT EXISTS idx_recepcoes_usuario_id ON recepcoes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_itens_entrega_entrega_id ON itens_entrega(entrega_id);
CREATE INDEX IF NOT EXISTS idx_itens_entrega_recepcao_id ON itens_entrega(recepcao_id);

-- Inserir usuário de teste
INSERT INTO usuarios (nome, email, senha_hash, role) VALUES
('Admin', 'admin@example.com', '$2a$10$YIjlrHxVxVxVxVxVxVxVxOK.VxVxVxVxVxVxVxVxVxVxVxVxVxVxVxVxVxVx', 'admin')
ON CONFLICT (email) DO NOTHING;
