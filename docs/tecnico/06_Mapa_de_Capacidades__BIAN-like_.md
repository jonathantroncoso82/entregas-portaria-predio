# Mapa de Capacidades — Sistema de Registro de Entregas

## Domínios de Capacidade

```
┌─────────────────────────────────────────────────────────────────┐
│  GESTAO DE IDENTIDADE E ACESSO                                  │
│  ├── Autenticacao (JWT / Refresh Token)                         │
│  ├── Autorizacao por Perfil (RBAC: porteiro, gestor, admin)     │
│  └── Gestao de Usuarios e Sessoes                               │
├─────────────────────────────────────────────────────────────────┤
│  GESTAO DE ENTREGAS (Core Domain)                               │
│  ├── Registro de Entrega (formulario guiado, captura assinatura)│
│  ├── Maquina de Estados (recebida → notificado → retirada)      │
│  ├── Deteccao de Duplicatas (janela de tempo configuravel)       │
│  ├── Gestao de Volumes (multiplos volumes, flag refrigeracao)    │
│  └── Controle de Retirada (identificacao do destinatario)       │
├─────────────────────────────────────────────────────────────────┤
│  GESTAO DE DESTINATARIOS E UNIDADES                             │
│  ├── Cadastro de Unidades do Predio                             │
│  └── Vinculacao Destinatario-Unidade                            │
├─────────────────────────────────────────────────────────────────┤
│  NOTIFICACOES E COMUNICACAO                                     │
│  ├── Notificacao por E-mail (AWS SES)                           │
│  ├── Notificacao por SMS/Push (AWS SNS)                         │
│  └── Gestao de Fila e Retry (AWS SQS + DLQ)                    │
├─────────────────────────────────────────────────────────────────┤
│  GESTAO DE MIDIA                                                │
│  ├── Upload de Foto do Pacote (S3 pre-signed URL)               │
│  └── Captura de Assinatura Digital (canvas → S3)                │
├─────────────────────────────────────────────────────────────────┤
│  AUDITORIA E CONFORMIDADE                                       │
│  ├── Log Imutavel de Transicoes de Status                       │
│  ├── Cancelamento com Justificativa Obrigatoria                 │
│  ├── Retencao e Anonimizacao (LGPD)                             │
│  └── Logs de Acesso (CloudWatch)                                │
├─────────────────────────────────────────────────────────────────┤
│  RELATORIOS E INTELIGENCIA                                      │
│  ├── Historico com Filtros (periodo, destinatario, status)      │
│  └── Relatorios Gerenciais para Gestores                        │
└─────────────────────────────────────────────────────────────────┘
```
