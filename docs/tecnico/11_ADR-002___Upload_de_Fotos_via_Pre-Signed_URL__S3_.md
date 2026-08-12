# ADR-002 — Upload de Fotos via Pre-Signed URL (S3)

**Status:** Aceito  
**Data:** 2025-01

## Contexto
O registro de entrega inclui foto opcional do pacote. Fazer o upload passar pelo backend NestJS aumenta latência, consome memória e banda do container.

## Decisão
O backend gera uma **pre-signed URL** do S3 com TTL de 15 minutos. O frontend realiza o upload diretamente ao S3, sem passar pelo backend. Após o upload, o frontend informa ao backend a `s3_key` para associação ao registro.

## Fluxo
```
Frontend → Backend: solicita pre-signed URL
Backend → S3: gera URL assinada (PUT, TTL 15min)
Backend → Frontend: retorna URL
Frontend → S3: upload direto
Frontend → Backend: confirma com s3_key
Backend → RDS: persiste s3_key na entrega
```

## Consequências
**Positivas:**
- Backend não processa bytes de imagem
- Latência de upload não afeta SLA de 3s do registro
- Custo de transferência reduzido

**Negativas:**
- Frontend precisa lógica de dois passos
- Pre-signed URL expira: necessário tratamento de erro no frontend

## Segurança
- Bucket S3 privado; acesso apenas via pre-signed URL ou IAM Role do backend
- CORS configurado para permitir apenas o domínio da aplicação
- Validação de tipo MIME e tamanho máximo (5MB) antes de gerar a URL
