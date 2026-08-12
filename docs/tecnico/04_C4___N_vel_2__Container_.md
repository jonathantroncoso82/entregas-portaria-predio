# C4 — Nível 2: Containers do Sistema

```mermaid
C4Container
  title "Sistema de Registro de Entregas — Containers (C2)"

  Person(porteiro, "Porteiro", "Usa o sistema via browser/tablet")
  Person(gestor, "Gestor", "Acessa relatorios via browser")

  Container(frontend, "Frontend Next.js", "Next.js / TypeScript", "SPA/SSR responsiva: registro, historico, painel de retirada, relatorios")
  Container(backend, "Backend NestJS", "NestJS / TypeScript", "API REST: modulos de Entregas, Usuarios, Notificacoes, Relatorios, Auditoria")
  Container(worker, "Notification Worker", "NestJS / SQS Consumer", "Processa eventos de notificacao de forma assincrona")
  ContainerDb(rds, "PostgreSQL RDS", "AWS RDS", "Entidades relacionais: entregas, volumes, usuarios, unidades, auditoria")
  Container(s3_bucket, "S3 Bucket", "AWS S3", "Fotos dos pacotes, assets estaticos")
  Container(secrets, "Secrets Manager", "AWS Secrets Manager", "Credenciais de banco, JWT, SES, SNS")

  System_Ext(ses, "AWS SES", "E-mail")
  System_Ext(sns, "AWS SNS", "SMS / Push")
  System_Ext(sqs, "AWS SQS", "Fila de notificacoes")

  Rel(porteiro, frontend, "Acessa", "HTTPS")
  Rel(gestor, frontend, "Acessa", "HTTPS")
  Rel(frontend, backend, "Chamadas REST", "HTTPS / JSON")
  Rel(frontend, s3_bucket, "Upload direto de foto", "HTTPS / pre-signed URL")
  Rel(backend, rds, "Leitura e escrita", "TCP / TypeORM")
  Rel(backend, sqs, "Publica evento de notificacao", "AWS SDK")
  Rel(backend, s3_bucket, "Gera pre-signed URL", "AWS SDK")
  Rel(backend, secrets, "Recupera credenciais", "AWS SDK")
  Rel(worker, sqs, "Consome eventos", "AWS SDK")
  Rel(worker, ses, "Envia e-mail", "API")
  Rel(worker, sns, "Envia SMS/push", "API")
```
