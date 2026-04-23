-- ============================================================
-- Seed: cria usuário admin para testes
-- Senha: Admin@123 (hash bcrypt)
-- ============================================================
USE biblioteca;

INSERT INTO usuario (nome, email, senha, tipo, matricula, ativo)
VALUES (
  'Administrador',
  'admin@biblioteca.com',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', -- Admin@123
  'admin',
  'ADM001',
  1
)
ON DUPLICATE KEY UPDATE nome = nome;
