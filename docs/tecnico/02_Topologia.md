# Topologia de Infraestrutura AWS

```
┌─────────────────────────────────────────────────────────────────┐
│  AWS Cloud (Region: sa-east-1)                                  │
│                                                                 │
│  ┌──────────────┐    ┌─────────────────────────────────────┐   │
│  │  CloudFront  │    │  VPC (10.0.0.0/16)                  │   │
│  │  (CDN/WAF)   │    │                                     │   │
│  └──────┬───────┘    │  ┌─────────────┐  ┌─────────────┐  │   │
│         │            │  │ Public Sub  │  │ Private Sub │  │   │
│         ▼            │  │ (ALB)       │  │ (ECS/RDS)   │  │   │
│  ┌──────────────┐    │  │             │  │             │  │   │
│  │     ALB      │◄───┼──┤  ALB :443   │  │ ECS Fargate │  │   │
│  │  (HTTPS)     │    │  │             │  │ ┌─────────┐ │  │   │
│  └──────┬───────┘    │  └─────────────┘  │ │Frontend │ │  │   │
│         │            │                   │ │ Next.js │ │  │   │
│    ┌────┴────┐        │                   │ └────┬────┘ │  │   │
│    │Frontend │        │                   │      │      │  │   │
│    │ :3000   │        │                   │ ┌────▼────┐ │  │   │
│    └────┬────┘        │                   │ │Backend  │ │  │   │
│         │             │                   │ │ NestJS  │ │  │   │
│    ┌────▼────┐        │                   │ └────┬────┘ │  │   │
│    │Backend  │        │                   │      │      │  │   │
│    │ :3001   │        │                   │ ┌────▼────┐ │  │   │
│    └─────────┘        │                   │ │  RDS    │ │  │   │
│                       │                   │ │Postgres │ │  │   │
│  ┌────────────────┐   │                   │ └─────────┘ │  │   │
│  │ AWS S3         │   │                   └─────────────┘  │   │
│  │ (fotos/assets) │   │                                     │   │
│  └────────────────┘   │  ┌──────────────────────────────┐  │   │
│  ┌────────────────┐   │  │ Secrets Manager · CloudWatch │  │   │
│  │ SES · SNS · SQS│   │  │ ECR · IAM Roles              │  │   │
│  └────────────────┘   │  └──────────────────────────────┘  │   │
│                       └─────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Zonas de Rede
| Zona | Componentes | Acesso |
|---|---|---|
| Pública | ALB, NAT Gateway | Internet |
| Privada App | ECS Fargate (Frontend, Backend) | Via ALB |
| Privada Data | RDS PostgreSQL | Apenas Backend |
| Gerenciada AWS | S3, SES, SNS, SQS, Secrets Manager | Via endpoints/IAM |
