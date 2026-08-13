# C4 — Nível 1: Contexto do Sistema

```mermaid
C4Context
  title "Sistema de Registro de Entregas — Contexto (C1)"

  Person(porteiro, "Porteiro / Recepcionista", "Registra entregas e confirma retiradas na portaria")
  Person(destinatario, "Destinatario", "Morador ou funcionario que retira a encomenda")
  Person(gestor, "Gestor / Sindico", "Consulta relatorios e historico de entregas")

  System(sistema, "Sistema de Registro de Entregas", "Aplicacao web fullstack para controle digital de encomendas na portaria")

  System_Ext(ses, "AWS SES", "Envio de e-mails de notificacao ao destinatario")
  System_Ext(sns, "AWS SNS", "Envio de SMS e push ao destinatario")
  System_Ext(s3, "AWS S3", "Armazenamento de fotos dos pacotes")

  Rel(porteiro, sistema, "Registra entregas, confirma retiradas", "HTTPS")
  Rel(destinatario, sistema, "Consulta status e confirma retirada", "HTTPS")
  Rel(gestor, sistema, "Consulta relatorios e auditoria", "HTTPS")
  Rel(sistema, ses, "Dispara notificacao por e-mail", "SMTP/API")
  Rel(sistema, sns, "Dispara notificacao por SMS/push", "API")
  Rel(sistema, s3, "Armazena e recupera fotos", "HTTPS / pre-signed URL")
```
