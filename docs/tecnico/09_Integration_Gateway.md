# Integration Gateway

## Visão Geral
O **Integration Gateway** centraliza todas as saídas do backend para serviços externos, aplicando retry, circuit breaker e observabilidade.

## Componentes

```
┌─────────────────────────────────────────────────────┐
│  Backend NestJS — Integration Gateway               │
│                                                     │
│  ┌──────────────┐   ┌──────────────────────────┐   │
│  │ Notification │   │  SQS Publisher           │   │
│  │ Dispatcher   │──►│  (retry 3x, DLQ)         │──►│ SQS
│  └──────────────┘   └──────────────────────────┘   │
│                                                     │
│  ┌──────────────┐   ┌──────────────────────────┐   │
│  │ Storage      │   │  S3 Adapter              │   │
│  │ Service      │──►│  (pre-signed URL, 15min) │──►│ S3
│  └──────────────┘   └──────────────────────────┘   │
│                                                     │
│  ┌──────────────┐   ┌──────────────────────────┐   │
│  │ Notification │   │  SES Adapter             │   │
│  │ Worker       │──►│  (circuit breaker)       │──►│ SES
│  └──────────────┘   └──────────────────────────┘   │
│                      ┌──────────────────────────┐   │
│                      │  SNS Adapter             │──►│ SNS
│                      └──────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

## Políticas
| Integração | Retry | Timeout | Circuit Breaker |
|---|---|---|---|
| SQS Publish | 3x exp. backoff | 5s | Não (fila local) |
| SES Send | 2x | 10s | Sim (5 falhas/min) |
| SNS Publish | 2x | 5s | Sim |
| S3 Pre-signed | 1x | 3s | Não |

## Observabilidade
Todas as chamadas externas emitem métricas para CloudWatch: latência, taxa de erro e contagem de retries.
