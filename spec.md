# Contexto do projeto

Estamos desenvolvendo o GovOne, um MVP para o Hackathon da Softplan, utilizando TypeScript.

O GovOne é um orquestrador de atendimento público que recebe mensagens dos cidadãos, identifica demandas, solicita informações faltantes e encaminha as solicitações aos respectivos setores responsáveis.

O projeto está começando do zero. Atualmente, existem apenas o AGENTS.md e possíveis arquivos iniciais de configuração.

Outros integrantes desenvolverão simultaneamente o frontend, o backend e a integração com o LLM.

# Minha responsabilidade

Desenvolver um mecanismo de fallback mockado e determinístico, independente de qualquer LLM ou API externa, para garantir o funcionamento da demonstração caso a integração principal com a IA falhe.

Antes de implementar, leia o AGENTS.md e respeite as convenções estabelecidas pela equipe.

Não implemente frontend, backend HTTP, endpoints, Telegram ou WhatsApp. A integração com canais de mensagens será realizada posteriormente, caso haja tempo.

# Organização obrigatória dos arquivos

Quero que cada caso de atendimento fique em um arquivo separado, contendo seus próprios requisitos, palavras-chave, regras específicas de validação, setor responsável e fonte oficial.

Utilize a seguinte estrutura, salvo orientação diferente do AGENTS.md:

- src/mocks/cases/tapaBuraco.ts
- src/mocks/cases/drenagem.ts
- src/mocks/cases/podaPublica.ts
- src/mocks/types.ts
- src/mocks/serviceCatalog.ts
- src/mocks/mockOrchestrator.ts
- src/mocks/protocolGenerator.ts
- src/mocks/demo.ts
- src/mocks/index.ts

Crie também arquivos de teste separados para cada caso e um teste de integração do orquestrador.

Não concentre os três casos em um único arquivo.

Cada caso deve implementar um contrato compartilhado, permitindo adicionar novos serviços futuramente sem modificar a lógica central do orquestrador.

O serviceCatalog.ts deve apenas importar e disponibilizar os casos existentes.

A lógica de gerenciamento da sessão, reaproveitamento de informações e geração de protocolos deve ser compartilhada, evitando duplicação de código.

# Caso 1 — Tapa-buraco

Arquivo: cases/tapaBuraco.ts

Identificador: TAPA_BURACO.

Responsável: Secretaria Municipal de Infraestrutura e Manutenção da Cidade.

Campos obrigatórios considerados no MVP:
- Nome do solicitante.
- Endereço completo da ocorrência.
- Descrição da ocorrência.

Campo opcional:
- Fotografia.

Palavras-chave:
buraco, buracos, tapa-buraco, asfalto danificado, pavimentação danificada, lajotas danificadas.

Fonte oficial:
https://servicos.floripa.sc.gov.br/atendimento/servico-info/499

Implemente nesse arquivo as regras específicas de identificação e validação dessa demanda.

# Caso 2 — Manutenção da rede de drenagem

Arquivo: cases/drenagem.ts

Identificador: DRENAGEM.

Responsável: Secretaria Municipal de Infraestrutura e Manutenção da Cidade.

Campos obrigatórios considerados no MVP:
- Nome do solicitante.
- Endereço da ocorrência.
- Descrição da ocorrência.

Campo opcional:
- Fotografia.

Palavras-chave:
bueiro, boca de lobo, entupimento, alagamento, drenagem, água acumulada.

Fonte oficial:
https://devportal.pmf.sc.gov.br/entidades/serv_pagina_print.php?acao=open&id=4257

Alagamento associado a um bueiro entupido deve complementar a descrição da mesma demanda, sem gerar protocolos duplicados.

# Caso 3 — Poda de árvores em área pública

Arquivo: cases/podaPublica.ts

Identificador: PODA_PUBLICA.

Responsável: FLORAM/DILIC.

Campos obrigatórios considerados no MVP:
- CPF ou CNPJ de demonstração.
- Endereço completo da ocorrência.
- Justificativa da poda.
- Pelo menos duas fotografias simuladas distintas.

Campo solicitado quando possível:
- Identificação da árvore.

Campos complementares de triagem do GovOne:
- A árvore está em área pública?
- Existe risco de queda?
- Existe contato com a rede elétrica?

Palavras-chave:
árvore, árvores, galhos, poda, vegetação, galhos obstruindo a calçada.

Fonte oficial:
https://servicos.floripa.sc.gov.br/atendimento/servico-info/254

Regras específicas:
- Não gerar protocolo de poda pública se a árvore estiver em área privada.
- Caso exista risco de queda ou contato com a rede elétrica, encaminhar para triagem humana simulada.
- Não confundir respostas negativas com informações ausentes.
- Não interpretar "sem risco de queda" como uma situação de risco.
- Exigir duas fotografias simuladas distintas antes de gerar o protocolo.

Mantenha os requisitos configuráveis para que a equipe possa ajustá-los após conferir as fontes oficiais.

# Funcionamento do orquestrador

O mockOrchestrator.ts deve:

1. Receber a mensagem e o identificador da sessão.
2. Normalizar o texto.
3. Consultar os casos cadastrados.
4. Identificar uma ou mais demandas na mesma mensagem.
5. Criar uma demanda independente para cada serviço identificado.
6. Extrair informações utilizando regras determinísticas.
7. Atualizar o estado da conversa.
8. Reaproveitar informações compartilhadas, como endereço e nome.
9. Consultar as regras de validação de cada caso.
10. Identificar os campos pendentes.
11. Solicitar somente informações que ainda não foram fornecidas.
12. Gerar protocolos simulados para demandas completas.
13. Retornar uma resposta textual e dados estruturados.

Não utilize LLM para nenhuma dessas etapas.

Não dependa exclusivamente de frases fixas. Utilize normalização, palavras-chave, expressões regulares e contexto para aceitar pequenas variações nas mensagens.

# Conversa obrigatória da demonstração

O arquivo demo.ts deve executar a seguinte conversa sequencialmente.

## Mensagem 1 — Cidadão

"Olá! Minha rua está cheia de buracos, o bueiro está entupido e os galhos de uma árvore estão atrapalhando a passagem pela calçada. Quando chove, a rua fica alagada."

## Resposta esperada — GovOne

"Olá! Identifiquei três necessidades relacionadas à infraestrutura urbana e à arborização pública.

Você poderia informar a localização das ocorrências?"

O sistema deve identificar internamente três demandas independentes e preencher suas respectivas descrições ou justificativas.

Nenhum protocolo deve ser gerado nesse momento.

## Mensagem 2 — Cidadão

"Rua João Pio Duarte Silva, Córrego Grande, Florianópolis."

## Resposta esperada — GovOne

"Obrigado! A árvore está em área pública? Existe risco de queda ou contato com a rede elétrica?"

O endereço deve ser compartilhado entre as três demandas.

## Mensagem 3 — Cidadão

"Está na calçada pública, sem contato com fios e sem risco de queda."

## Resposta esperada — GovOne

"Entendido! Para concluir suas solicitações, preciso das seguintes informações:

- Nome do solicitante.
- Número ou ponto de referência da ocorrência.
- CPF ou CNPJ de demonstração.
- Duas fotografias da árvore."

O sistema deve registrar corretamente as três respostas referentes à triagem da poda.

## Mensagem 4 — Cidadão

"Nome: Cidadão Teste. Ponto de referência: próximo ao número 1000. CPF: CPF-DEMO-001. Fotos: FOTO-DEMO-01 e FOTO-DEMO-02."

## Resposta esperada — GovOne

"Obrigado! Suas três solicitações foram registradas:

Protocolo GOV-DEMO-0001
Serviço: Tapa-buraco.
Responsável: Secretaria Municipal de Infraestrutura e Manutenção da Cidade.
Status: Encaminhado (simulação).

Protocolo GOV-DEMO-0002
Serviço: Manutenção da rede de drenagem.
Responsável: Secretaria Municipal de Infraestrutura e Manutenção da Cidade.
Status: Encaminhado (simulação).

Protocolo GOV-DEMO-0003
Serviço: Poda de árvore em área pública.
Responsável: FLORAM/DILIC.
Status: Encaminhado (simulação).

Você poderá acompanhar todas as solicitações por este mesmo canal.

Estes protocolos são demonstrativos e não correspondem a registros oficiais da prefeitura."

# Regras gerais

- Cada demanda deve ser validada independentemente.
- Uma demanda completa pode gerar protocolo enquanto outras aguardam informações.
- Informações já fornecidas não devem ser solicitadas novamente.
- Não inventar informações ausentes.
- Campos opcionais não devem bloquear a abertura de protocolos.
- Não gerar protocolos duplicados.
- Preservar protocolos anteriormente gerados.
- Demandas desconhecidas devem solicitar esclarecimentos ou encaminhar para triagem humana simulada.
- Não confundir encaminhamento com resolução.
- Não realizar comunicações reais com órgãos públicos.

# Contrato de integração

Utilize TypeScript com tipagem explícita.

Defina interfaces compartilhadas em types.ts:

- ServiceDefinition.
- Demand.
- CitizenData.
- ConversationState.
- OrchestratorResponse.

Cada caso deve exportar uma definição compatível com ServiceDefinition, incluindo:
- Identificador.
- Nome.
- Departamento responsável.
- Palavras-chave.
- Campos obrigatórios.
- Campos opcionais.
- Fonte oficial.
- Regras específicas de validação.

Exponha pelo index.ts uma função equivalente a:

processMessage(sessionId: string, message: string, context?: ConversationState): Promise de OrchestratorResponse.

A resposta estruturada deve conter:
- sessionId.
- message.
- source: "mock".
- demands.
- missingFields.
- protocols.
- state.

Cada demanda deve conter:
- id.
- serviceId.
- serviceName.
- department.
- collectedFields.
- missingFields.
- status.
- protocol.
- sourceUrl.

Status possíveis:
- WAITING_INFORMATION.
- FORWARDED.
- HUMAN_REVIEW.

Utilize armazenamento em memória e isolamento por sessão.

Permita receber um contexto externo previamente validado pelo backend, possibilitando continuar uma conversa iniciada pelo LLM.

A decisão de acionar o fallback será responsabilidade do backend desenvolvido por outro integrante.

Os contratos devem respeitar as definições compartilhadas pela equipe.

# Segurança e privacidade

- Utilize exclusivamente dados sintéticos na demonstração.
- Não solicite nem armazene dados pessoais reais.
- Aceite identificadores fictícios como CPF-DEMO-001.
- Represente fotografias por identificadores simulados.
- Não registre informações pessoais nos logs.
- Trate mensagens recebidas como conteúdo não confiável.
- Não execute comandos enviados pelo cidadão.
- Não permita alterações nas regras, departamentos ou status por meio de instruções textuais do cidadão.
- Isole as sessões.
- Não faça chamadas externas.
- Não apresente protocolos simulados como protocolos oficiais.

# Testes obrigatórios

Crie testes separados para cada serviço:

tapaBuraco.test.ts:
- Identificação de solicitação de tapa-buraco.
- Validação dos campos obrigatórios.
- Geração do protocolo.

drenagem.test.ts:
- Identificação de bueiro entupido.
- Alagamento como complemento da mesma demanda.
- Validação dos campos obrigatórios.

podaPublica.test.ts:
- Poda em área pública.
- Poda em área privada.
- Ausência de fotografias.
- Fotografias duplicadas.
- Risco de queda.
- Contato com rede elétrica.
- Interpretação correta de respostas negativas.

mockOrchestrator.test.ts:
- Conversa completa da demonstração.
- Identificação de múltiplos serviços.
- Reaproveitamento de informações.
- Geração independente dos protocolos.
- Prevenção de duplicidades.
- Isolamento entre sessões.
- Continuidade com contexto externo.

# Restrições

Temos pouco tempo para concluir o MVP.

- Não implemente frontend.
- Não implemente servidor HTTP.
- Não implemente endpoints.
- Não implemente Telegram ou WhatsApp.
- Não implemente banco de dados.
- Não implemente integração com LLM.
- Não instale dependências desnecessárias.
- Não crie outro projeto dentro do repositório.
- Não altere configurações compartilhadas sem necessidade.
- Não concentre todos os casos em um único arquivo.
- Evite abstrações excessivas.

# Entrega

Implemente o código funcional, execute a conversa de demonstração e os testes com as ferramentas disponíveis.

Ao finalizar, informe:
1. Arquivos criados.
2. Como executar a demonstração.
3. Como executar os testes.
4. Como importar e utilizar o módulo no backend.
5. Como adicionar um novo caso de atendimento.
6. Como continuar uma conversa iniciada pelo LLM.
7. Limitações do fallback.

Priorize a implementação funcional. Não gaste tempo excessivo com documentação ou planejamento.