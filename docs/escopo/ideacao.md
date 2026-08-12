# Ideação — Visão de Produto

## Ideia principal

Sistema digital para registro e controle de entregas de produtos recebidos na recepção de um edifício, permitindo que os funcionários da portaria documentem cada entrega com informações do remetente, destinatário, tipo de produto e horário de recebimento, garantindo rastreabilidade e organização do fluxo de encomendas no local.

## Valor para o negócio

Redução de perdas e extravios de encomendas por meio de rastreabilidade das entregas recebidas na portaria, eliminando registros manuais em papel e diminuindo retrabalho operacional. Expectativa de redução de aproximadamente 70% no tempo gasto no processo de registro de entregas e queda significativa em ocorrências de encomendas não localizadas, aumentando a satisfação dos moradores ou colaboradores do prédio.

## Requisitos não funcionais

O sistema deve estar disponível durante todo o horário de funcionamento do prédio, com tempo de inatividade planejado restrito a janelas fora desse período. O tempo de resposta para registro de uma entrega não deve ultrapassar 3 segundos em condições normais de uso. O sistema deve suportar múltiplos registros simultâneos sem degradação perceptível de desempenho, considerando picos de movimento na portaria. Os dados coletados, como nome do entregador, destinatário e documentos associados, devem ser tratados conforme a Lei Geral de Proteção de Dados (LGPD), garantindo coleta mínima necessária, finalidade definida e prazo de retenção estabelecido. O acesso aos registros deve ser restrito a usuários autorizados, com autenticação obrigatória. Logs de acesso e alterações devem ser mantidos para fins de auditoria. O sistema deve garantir a integridade dos dados registrados, impedindo alterações não autorizadas após a confirmação da entrega.

## Personas

Recepcionista ou porteiro responsável por receber e registrar as entregas no momento em que chegam ao prédio. Entregador ou motoboy que realiza a entrega e precisa que ela seja confirmada. Destinatário interno, como funcionário ou morador, que aguarda o recebimento do seu produto. Gestor ou síndico que pode precisar consultar o histórico de entregas para fins de controle e auditoria.

## Funcionalidades

- Registro de entrega com data, hora, remetente e destinatário
- Identificação do tipo de produto entregue
- Captura de assinatura ou confirmação de recebimento pelo porteiro
- Notificação ao destinatário sobre a chegada da encomenda
- Consulta e histórico de entregas por período, destinatário ou status
- Registro fotográfico opcional do pacote recebido
- Controle de retirada da encomenda pelo destinatário
- Geração de relatórios de entregas para gestão do condomínio ou empresa

## Stakeholders

Recepcionistas e porteiros do prédio, que registram as entregas no dia a dia e são os usuários diretos do sistema. Moradores ou funcionários destinatários dos pacotes, que precisam ser notificados e confirmar o recebimento. Síndico ou gestor predial, que aprova o uso da solução e define as regras de operação. Entregadores e transportadoras, que interagem com o processo no momento da entrega. Administradora do condomínio ou empresa gestora do prédio, que pode influenciar a adoção da ferramenta e tem interesse nos relatórios e histórico de entregas. Equipe de segurança patrimonial, que pode consultar registros em caso de divergências ou auditorias.

## Regras de negócio

Toda entrega deve estar associada a um destinatário previamente identificado no sistema, vinculado a uma unidade válida do prédio. Não é permitido registrar uma entrega sem informar ao menos o nome do entregador, a transportadora ou remetente, e o destinatário. Cada entrega deve receber um identificador único gerado automaticamente no momento do registro. O registro de entrega só pode ser realizado por um recepcionista ou porteiro autenticado no sistema. A data e hora do recebimento devem ser capturadas automaticamente pelo sistema no momento do registro, não sendo permitida alteração manual desse campo. Uma entrega não pode ser marcada como retirada sem que o destinatário ou um representante autorizado tenha sido identificado. O sistema deve impedir o registro duplicado de uma mesma entrega, considerando como duplicata registros com mesmo remetente, destinatário e código de rastreio em um intervalo de tempo configurável. Entregas com volumes múltiplos devem ter a quantidade de volumes informada obrigatoriamente, sendo o valor mínimo igual a um. O status de uma entrega deve seguir o fluxo sequencial: recebida, notificado o destinatário, retirada, não sendo permitido retroceder para um status anterior. A notificação ao destinatário é obrigatória antes que a entrega possa ser marcada como retirada. Produtos que exijam refrigeração ou condições especiais de armazenamento devem ser sinalizados no registro para tratamento diferenciado. Não é permitido excluir um registro de entrega; apenas o cancelamento com justificativa obrigatória é permitido, mantendo o histórico.

