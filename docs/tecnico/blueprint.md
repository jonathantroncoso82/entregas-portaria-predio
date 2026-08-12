# Blueprint Técnico

## Arquitetura-alvo

O sistema de Registro de Entregas na Recepção é uma aplicação web fullstack greenfield, estruturada em arquitetura de camadas bem definidas com separação entre frontend, backend e infraestrutura de dados, hospedada integralmente na AWS.

O frontend é construído em Next.js com TypeScript, servindo uma SPA/SSR responsiva otimizada para uso em tablets e desktops na portaria. As telas cobrem: registro de entrega (formulário guiado com captura de assinatura digital via canvas e upload de foto do pacote para S3), consulta e histórico de entregas com filtros por período, destinatário e status, painel de controle de retirada, e área de relatórios para gestores. A autenticação é gerenciada via JWT com refresh token, com fluxo de login obrigatório antes de qualquer operação.

O backend é construído em NestJS com TypeScript, organizado em módulos de domínio: Entregas, Usuários, Unidades/Destinatários, Notificações, Relatórios e Auditoria. A camada de aplicação segue princípios de Clean Architecture, com casos de uso isolados, DTOs validados via class-validator e guards de autenticação/autorização por perfil (porteiro, gestor, admin). O banco de dados PostgreSQL (RDS) armazena todas as entidades relacionais: entregas, volumes, status transitions, usuários, unidades do prédio e logs de auditoria imutáveis. Migrations são gerenciadas via TypeORM. O campo de data/hora de recebimento é preenchido exclusivamente pelo servidor, impedindo manipulação pelo cliente. Registros de entrega são imutáveis após confirmação; cancelamentos geram um novo evento de auditoria com justificativa obrigatória, preservando o histórico completo.

O fluxo de status das entregas (recebida → destinatário notificado → retirada) é controlado por uma máquina de estados no backend, que impede transições inválidas ou retroativas. A detecção de duplicatas é feita por query com janela de tempo configurável sobre os campos remetente, destinatário e código de rastreio.

As notificações ao destinatário são disparadas de forma assíncrona via AWS SES (e-mail) e AWS SNS (SMS/push), desacopladas do fluxo principal de registro para não impactar o tempo de resposta. O upload de fotos dos pacotes é feito diretamente para o AWS S3 via pre-signed URL gerada pelo backend, reduzindo tráfego no servidor.

Toda a infraestrutura roda em AWS ECS Fargate com containers Docker separados para frontend e backend, orquestrados via task definitions e services, com ALB distribuindo o tráfego. O banco RDS PostgreSQL fica em subnet privada, acessível apenas pelo backend. Secrets (credenciais de banco, chaves JWT, credenciais SES/SNS) são gerenciados pelo AWS Secrets Manager. Logs de aplicação e métricas de performance são centralizados no CloudWatch, com alarmes configurados para latência acima de 3 segundos e taxa de erro elevada. A conformidade com LGPD é garantida por coleta mínima de dados, prazo de retenção configurável com rotina de anonimização, e logs de acesso auditáveis no CloudWatch e na tabela de auditoria do PostgreSQL.

## Stack

- Linguagens: ["TypeScript"]
- Frameworks: ["NestJS (backend)", "Next.js (frontend)"]
