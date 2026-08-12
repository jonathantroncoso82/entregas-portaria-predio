# Extração de Contexto — Sistema de Registro de Entregas

## Domínio
Controle de entregas recebidas na recepção/portaria de edifícios.

## Atores Principais
| Ator | Papel |
|---|---|
| Porteiro/Recepcionista | Registra entregas, confirma retiradas |
| Destinatário | Recebe notificação, retira encomenda |
| Gestor/Síndico | Consulta relatórios e histórico |
| Entregador | Interage no ato da entrega |
| Admin | Gerencia usuários e configurações |

## Entidades Centrais
- **Entrega**: id único, remetente, destinatário, volumes, status, timestamps imutáveis
- **Volume**: quantidade, tipo, flag refrigeração
- **Unidade**: apartamento/sala vinculada ao destinatário
- **Usuário**: porteiro, gestor, admin
- **AuditoriaLog**: imutável, registra toda transição

## Restrições Críticas
- Data/hora preenchida exclusivamente pelo servidor
- Registros imutáveis após confirmação
- Cancelamento gera evento de auditoria com justificativa
- Máquina de estados: `recebida → notificado → retirada`
- Detecção de duplicatas por janela de tempo configurável
- Conformidade LGPD: coleta mínima, retenção configurável, anonimização

## Integrações Externas
- **AWS SES**: e-mail de notificação
- **AWS SNS**: SMS/push ao destinatário
- **AWS S3**: armazenamento de fotos via pre-signed URL
- **AWS RDS PostgreSQL**: persistência relacional
- **AWS Secrets Manager**: gestão de credenciais
