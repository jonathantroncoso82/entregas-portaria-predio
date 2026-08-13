# Diagrama de Sequência — Registro de Entrega

```mermaid
sequenceDiagram
  actor Porteiro
  participant FE as "Frontend Next.js"
  participant BE as "Backend NestJS"
  participant RDS as "PostgreSQL RDS"
  participant S3 as "AWS S3"
  participant SQS as "AWS SQS"
  participant Worker as "Notification Worker"
  participant SES as "AWS SES"

  Porteiro->>FE: "Preenche formulario de entrega"
  FE->>BE: "POST /entregas (dados + solicita pre-signed URL)"
  BE->>BE: "Valida JWT e perfil (porteiro)"
  BE->>BE: "Verifica duplicata por janela de tempo"
  BE->>S3: "Gera pre-signed URL para foto"
  S3-->>BE: "Retorna pre-signed URL"
  BE-->>FE: "Retorna pre-signed URL + id provisorio"
  FE->>S3: "Upload direto da foto do pacote"
  S3-->>FE: "200 OK"
  FE->>BE: "PATCH /entregas/:id/confirmar (s3_key da foto)"
  BE->>BE: "Captura timestamp do servidor"
  BE->>RDS: "INSERT entrega (status=recebida, timestamp servidor)"
  BE->>RDS: "INSERT auditoria_log (evento=criacao)"
  RDS-->>BE: "Entrega persistida"
  BE->>SQS: "Publica evento NotificarDestinatario"
  BE-->>FE: "201 Created (entrega confirmada)"
  FE-->>Porteiro: "Exibe confirmacao com ID unico"
  Worker->>SQS: "Consome evento"
  Worker->>SES: "Envia e-mail ao destinatario"
  SES-->>Worker: "Entregue"
  Worker->>RDS: "UPDATE status=notificado"
  Worker->>RDS: "INSERT auditoria_log (evento=notificacao)"
```
