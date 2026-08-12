# Anti-Corruption Layer (ACL)

## Contexto
O backend NestJS integra serviços externos (AWS SES, SNS, S3) cujos contratos podem mudar. A ACL protege o domínio de entregas dessas variações.

## Camadas de ACL Implementadas

### 1. NotificationPort (interface de domínio)
```typescript
export interface NotificationPort {
  notifyEmail(to: string, payload: NotificationPayload): Promise<void>;
  notifySms(to: string, payload: NotificationPayload): Promise<void>;
}
```
Implementações: `SesEmailAdapter`, `SnsSmsPushAdapter` — isoladas no módulo `infra/adapters`.

### 2. StoragePort (interface de domínio)
```typescript
export interface StoragePort {
  generatePresignedUrl(key: string, ttlSeconds: number): Promise<string>;
  deleteObject(key: string): Promise<void>;
}
```
Implementação: `S3StorageAdapter`.

### 3. Mapeamento de Erros
| Erro AWS SDK | Erro de Domínio |
|---|---|
| `SES: MessageRejected` | `NotificationDeliveryException` |
| `S3: NoSuchKey` | `MediaNotFoundException` |
| `SNS: InvalidParameter` | `NotificationDeliveryException` |

## Benefício
Trocar SES por SendGrid ou SNS por Firebase requer apenas nova implementação do adapter, sem tocar nos casos de uso de domínio.
