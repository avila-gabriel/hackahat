---

titulo: Tela do servidor — caixa de entrada de demandas
rotulos: [ready-for-agent]
---

# Tela do servidor — caixa de entrada de demandas

## Glossário

| Termo              | Significado                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Demanda**        | Pedido do solicitante já criado pela IA e encaminhado a uma secretaria.                                                            |
| **Solicitante**    | Cidadão que fez o pedido pelo chat da Prefeitura de Florianópolis.                                                                 |
| **Servidor**       | Pessoa da secretaria que atende a demanda nesta tela.                                                                              |
| **Secretaria**     | Unidade que recebe e atende demandas.                                                                                              |
| **Linha do tempo** | Registro cronológico de tudo que aconteceu na demanda: conversa, mensagens, textos internos, anexos e eventos.                     |
| **Texto interno**  | Texto escrito pelo servidor ao executar uma ação. A IA usa esse texto para gerar a mensagem, e o solicitante não o vê diretamente. |

## Problem Statement

O solicitante faz pedidos à prefeitura por um chat. A IA entende o pedido, pede complementos se necessário e cria uma demanda para a secretaria responsável. Do outro lado, o servidor precisa de um lugar para:

- ver as demandas que chegaram para a secretaria dele
- entender o pedido e o contexto da conversa
- avançar o atendimento
- pedir documentos que faltam
- reprovar ou finalizar a demanda
- transferir quando a demanda não é da secretaria dele ou depende de outra

Hoje esse lugar não existe. O servidor também não tem como avisar o solicitante sem escrever mensagens formais à mão, e a equipe não tem como saber quando a IA encaminhou uma demanda para a secretaria errada.

## Solution

Uma tela web para desktop no formato de caixa de entrada. A lista de demandas da secretaria fica à esquerda e o detalhe da demanda selecionada fica à direita.

O servidor:

- filtra a lista por status e busca por protocolo ou nome
- abre uma demanda para ver os dados, os anexos e a linha do tempo completa
- executa só as ações válidas para o status atual da demanda

Quando o servidor pede documentos, reprova ou finaliza, ele escreve um texto curto. A IA transforma esse texto numa mensagem para o solicitante, que é enviada direto. Toda transferência registra se o motivo foi um encaminhamento incorreto da IA ou uma dependência de outra secretaria. Esse dado serve para melhorar a IA.

Neste MVP não existe backend externo nem integração real com o chat ou com a IA. Seguindo o `AGENTS.md`, a tela roda dentro do monólito do projeto. Um servidor Effect mínimo serve a página e uma API, e os dados ficam no banco em memória do monólito, iniciado com dados de exemplo. A IA é um serviço mock. Depois, a outra equipe liga o chat e a IA real nos mesmos serviços, sem mudar a tela.

## User Stories

### Identidade e contexto

1. Como servidor, quero ver no cabeçalho meu nome e a secretaria em que estou atuando, para saber em nome de quem estou agindo.
2. Como apresentador da demo, quero um seletor de servidor e secretaria no cabeçalho, para alternar entre secretarias sem login e mostrar uma transferência chegando ao destino.
3. Como servidor, quero ver só as demandas da secretaria selecionada, para não me distrair com o trabalho de outras equipes.

### Caixa de entrada (lista)

4. Como servidor, quero ver as demandas da minha secretaria numa lista de cartões, para ter uma visão geral do trabalho.
5. Como servidor, quero que cada cartão mostre o protocolo e o status, para identificar a demanda rapidamente.
6. Como servidor, quero que cada cartão mostre o nome do solicitante, a categoria e há quanto tempo a demanda espera, para decidir o que atender primeiro.
7. Como servidor, quero que cada cartão mostre o resumo da IA em até 2 linhas, para entender o pedido sem abrir a demanda.
8. Como servidor, quero que cada cartão mostre o bairro e a quantidade de anexos, para ter contexto de local e de documentação.
9. Como servidor, quero filtrar a lista por status em abas que mostram a quantidade de demandas em cada uma, para saber o volume de trabalho por etapa.
10. Como servidor, quero buscar por protocolo ou nome do solicitante, para achar uma demanda específica.
11. Como servidor, quero a lista ordenada da mais antiga para a mais nova, para atender primeiro quem espera há mais tempo.
12. Como servidor, quero que as demandas `Nova`, `Transferida` e `Devolvida` tenham destaque visual, para ver logo o que precisa da minha ação.
13. Como servidor, quero que o cartão selecionado fique marcado, para saber qual demanda está aberta no detalhe.
14. Como servidor, quero uma mensagem clara quando a lista ou a busca não tiver resultados, para não achar que a tela travou.

### Detalhe da demanda

15. Como servidor, quero ver protocolo, data de criação, secretaria, categoria e status da demanda, para ter a identificação completa.
16. Como servidor, quero ver o texto original do pedido, para saber exatamente o que o solicitante escreveu.
17. Como servidor, quero ver o resumo e a classificação feitos pela IA, para entender o pedido rapidamente.
18. Como servidor, quero ver os dados do solicitante (nome, CPF mascarado, contato e endereço), para identificar quem pediu e onde.
19. Como servidor, quero ver a lista de anexos com nome e tipo e poder baixar cada um, para analisar os documentos.
20. Como servidor, quero um estado vazio com "Selecione uma demanda" quando nada estiver selecionado, para entender o que fazer.
21. Como servidor, quero que abrir uma demanda não mude o status dela, para poder só consultar sem efeitos colaterais.

### Linha do tempo (aba Conversa)

22. Como servidor, quero ver a conversa original do solicitante com a IA numa aba "Conversa", para ter contexto quando o resumo não bastar.
23. Como servidor, quero que essa aba mostre, em ordem cronológica, a conversa, as mensagens da IA, as respostas e anexos do solicitante, meus textos internos e as mudanças de status, para ter o histórico completo num só lugar.
24. Como servidor, quero que as mensagens do solicitante apareçam em balões à esquerda, para distinguir quem falou.
25. Como servidor, quero que as mensagens da IA apareçam em balões à direita na cor institucional e com ícone de IA, para saber o que o solicitante recebeu.
26. Como servidor, quero que meus textos internos apareçam em balão amarelo claro, com borda tracejada e etiqueta "Interno", para não confundir com o que foi enviado ao solicitante.
27. Como servidor, quero que mudanças de status e transferências apareçam como linhas centralizadas com autor e data/hora, para acompanhar a evolução sem poluir a conversa.
28. Como servidor, quero que anexos apareçam na linha do tempo como cartões com botão de baixar, para saber quando cada documento chegou.
29. Como servidor que recebeu uma transferência, quero ver na linha do tempo a secretaria de origem, o tipo e o motivo da transferência, para entender por que a demanda chegou até mim.

### Ações: regras gerais

30. Como servidor, quero ver só as ações válidas para o status atual, numa barra fixa no topo do detalhe, para não tentar algo impossível.
31. Como servidor, quero que a ação mais provável apareça em destaque e as demais como secundárias, para agir mais rápido.
32. Como servidor, quero que ações com campo obrigatório abram num modal, para focar na ação.
33. Como servidor, quero que o modal só permita confirmar depois que os campos obrigatórios estiverem preenchidos, para não enviar ações incompletas.
34. Como servidor, quero ver um aviso rápido (toast) quando a ação for concluída, para ter certeza de que deu certo.
35. Como servidor, quero que a lista e o detalhe se atualizem logo após a ação, para ver o novo status sem recarregar.

### Ações: transições de status

36. Como servidor, quero clicar em "Iniciar análise" numa demanda `Nova`, `Transferida` ou `Devolvida`, para assumir o atendimento e movê-la para `Em análise`.
37. Como servidor, quero clicar em "Iniciar execução" numa demanda `Em análise`, para indicar que o serviço está sendo feito.
38. Como servidor, quero solicitar documentos numa demanda `Em análise` escrevendo em texto livre o que falta, para que o solicitante complemente o pedido.
39. Como servidor, quero que a demanda vá para `Aguardando documentos` depois que eu solicitar documentos, para saber que ela depende do solicitante.
40. Como servidor, quero que a demanda apareça como `Devolvida` quando o solicitante anexar o que foi pedido, para saber que posso retomar a análise.
41. Como servidor, quero finalizar uma demanda `Em análise` ou `Em execução` com um texto de finalização, para encerrar o atendimento.
42. Como servidor, quero reprovar uma demanda `Em análise` ou `Aguardando documentos` com um motivo obrigatório, para negar pedidos inviáveis com justificativa.
43. Como servidor, quero que o botão de confirmar a reprovação seja vermelho, para perceber que é uma ação negativa e final.
44. Como servidor, quero que `Finalizada` e `Reprovada` não permitam mais nenhuma ação, para não reabrir demandas encerradas por engano.
45. Como servidor, quero que `Em execução` não permita reprovar nem transferir, para manter a coerência do que já está sendo feito.

### Mensagens geradas pela IA

46. Como servidor, quero que a IA gere a mensagem para o solicitante a partir do meu texto, ao solicitar documentos, finalizar ou reprovar, para não escrever comunicações formais à mão.
47. Como solicitante, quero receber uma mensagem clara ao ter documentos solicitados, a demanda finalizada ou reprovada, para entender o que aconteceu e o que fazer.
48. Como servidor, quero ver "Gerando mensagem..." com o botão bloqueado enquanto a IA trabalha, para não confirmar duas vezes.
49. Como servidor, quero que, se a geração falhar, o status não mude, meu texto continue no campo e apareça "Tentar novamente", para não perder o que escrevi nem deixar o solicitante sem explicação.
50. Como servidor, quero que meu texto interno e a mensagem final da IA fiquem registrados na linha do tempo, para saber exatamente o que foi enviado.
51. Como solicitante, não quero ser avisado de mudanças intermediárias (`Em análise`, `Em execução`, transferência), porque posso consultar o status quando quiser.

### Transferência

52. Como servidor, quero transferir uma demanda `Nova`, `Transferida`, `Devolvida`, `Em análise` ou `Aguardando documentos` para outra secretaria, para que ela chegue a quem pode atendê-la.
53. Como servidor, quero escolher obrigatoriamente o tipo da transferência ("Encaminhamento incorreto da IA" ou "Dependência de outra secretaria"), para que os erros da IA fiquem separados das dependências legítimas.
54. Como servidor, quero informar obrigatoriamente a secretaria de destino e o motivo, para que o destino entenda o contexto.
55. Como servidor, quero que a demanda transferida saia da minha fila, para que minha caixa de entrada mostre só o que é meu.
56. Como servidor, quero que, depois de transferir, o detalhe volte ao estado vazio em vez de abrir outra demanda sozinho, para evitar agir na demanda errada.
57. Como servidor da secretaria de destino, quero receber a demanda com status `Transferida` e em destaque, para saber que ela veio de outra secretaria.
58. Como equipe do produto, quero que cada transferência do tipo "Encaminhamento incorreto da IA" fique registrada com as secretarias de origem e destino, para melhorar a classificação da IA.

### Acessibilidade e visual

59. Como servidor que usa teclado, quero navegar pela lista, abas, ações e modais sem mouse, com foco sempre visível, para trabalhar com eficiência e acessibilidade.
60. Como servidor com baixa visão, quero contraste no nível WCAG AA e status identificados por texto além da cor, para não depender só da cor.
61. Como servidor, quero que todos os campos tenham rótulos, para que leitores de tela os anunciem corretamente.
62. Como servidor, quero uma tela com a aparência do Padrão Digital de Governo, para reconhecer o sistema como oficial e ter uma experiência coerente.

### Integração e demo

63. Como desenvolvedor da outra equipe, quero um contrato de dados documentado para demanda, solicitante, linha do tempo, status e transferência, para que o chat e a orquestração produzam dados que a tela consome.
64. Como desenvolvedor, quero que a tela dependa só dos serviços do monólito (demandas e gerador de mensagem), para trocar o mock da IA e os dados de exemplo pela integração real sem mexer na interface.
65. Como apresentador da demo, quero que as alterações sobrevivam a um recarregamento da página e voltem ao estado inicial quando o servidor reinicia, para não perder a demonstração com um F5 e poder recomeçar do zero.
66. Como apresentador da demo, quero dados iniciais com demandas em todos os status, nas duas secretarias, para mostrar todos os fluxos.

## Implementation Decisions

### Stack

- Segue o `AGENTS.md` do repositório: monólito em TypeScript com **Effect v4** usado extensivamente, banco de dados em memória e frontend **Hypertea** (runtime no estilo Elm, com modelo, mensagens e `update` tipados e efeitos gerenciados).
- Ferramentas do repositório: Biome para formatação e lint, `tsc` para checagem de tipos, com o comando de checagem do projeto rodando antes de entregar.
- Dependências usadas como referência (Hypertea, Effect) ficam clonadas em `references/` e são consultadas lá. Para dúvidas de Effect, existe o MCP `effect-docs`.
- Quatro pessoas editam o repositório. Todo o trabalho fica em branch próprio.

### Módulos

- **Regras de status**: módulo puro que define os status, as transições permitidas, as ações disponíveis para cada status, a ação principal sugerida e os campos obrigatórios de cada ação. A tela usa esse módulo para decidir o que mostrar, e o serviço de demandas usa o mesmo módulo para validar as transições.
- **Serviço de demandas**: serviço Effect pelo qual a tela lê e altera demandas, sempre através da API do monólito. A implementação do MVP guarda os dados no banco em memória do monólito, iniciado com os dados de exemplo a cada vez que o servidor sobe.
- **Gerador de mensagem da IA**: serviço Effect separado que recebe a ação, o texto interno do servidor e a demanda, e devolve a mensagem para o solicitante. A implementação mock monta o texto a partir de modelos por ação, com atraso simulado e falha configurável. A outra equipe troca essa implementação pela IA real.
- **API do monólito**: endpoints que expõem as operações do serviço de demandas para a tela. Erros de transição inválida e de falha da IA chegam à tela como erros tipados.
- **Tela da caixa de entrada**: programa Hypertea servido pelo monólito, com cabeçalho e seletor de servidor e secretaria, lista com abas e busca, detalhe com barra de ações, abas de dados e conversa, e os modais de ação. Todas as chamadas à API são efeitos gerenciados do programa.

### Status e transições

| Status                  | Ações disponíveis                                                           | Destino                                                                            |
| ----------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `Nova`                  | Iniciar análise · Transferir                                                | `Em análise` · sai da fila                                                         |
| `Transferida`           | Iniciar análise · Transferir                                                | `Em análise` · sai da fila                                                         |
| `Devolvida`             | Iniciar análise · Transferir                                                | `Em análise` · sai da fila                                                         |
| `Em análise`            | Iniciar execução · Solicitar documentos · Finalizar · Reprovar · Transferir | `Em execução` · `Aguardando documentos` · `Finalizada` · `Reprovada` · sai da fila |
| `Aguardando documentos` | Reprovar · Transferir                                                       | `Reprovada` · sai da fila                                                          |
| `Em execução`           | Finalizar                                                                   | `Finalizada`                                                                       |
| `Finalizada`            | nenhuma                                                                     | —                                                                                  |
| `Reprovada`             | nenhuma                                                                     | —                                                                                  |

- A passagem de `Aguardando documentos` para `Devolvida` não é ação do servidor. Ela acontece quando o solicitante anexa algo, no sistema da outra equipe. No mock, algumas demandas já começam como `Devolvida`.
- Na transferência, a demanda passa para a secretaria de destino com status `Transferida` e deixa de aparecer para a origem.
- Ação principal sugerida: "Iniciar análise" em `Nova`, `Transferida` e `Devolvida`, "Finalizar" em `Em análise` e `Em execução`. Em `Aguardando documentos` nenhuma ação fica em destaque, porque a demanda está esperando o solicitante. As outras ações aparecem como secundárias.

### Campos obrigatórios e mensagens

| Ação                 | Campos obrigatórios                 | Gera mensagem da IA ao solicitante |
| -------------------- | ----------------------------------- | ---------------------------------- |
| Iniciar análise      | —                                   | não                                |
| Iniciar execução     | —                                   | não                                |
| Solicitar documentos | texto livre do que falta            | sim                                |
| Finalizar            | texto de finalização                | sim                                |
| Reprovar             | motivo                              | sim                                |
| Transferir           | secretaria de destino, tipo, motivo | não                                |

- **Mensagem é condição para a ação:** nas ações que geram mensagem, o status só muda depois que a mensagem foi gerada. Se a geração falhar, nada é gravado, o modal continua aberto com o texto preenchido, e o servidor vê o erro e a opção "Tentar novamente".
- **Envio direto:** a mensagem gerada é enviada ao solicitante sem revisão do servidor neste MVP.
- **Exemplo de mensagem:** ao finalizar, a mensagem segue a linha de "Sua solicitação foi finalizada. Segue o texto de finalização do servidor responsável: …". A IA decide como estruturar a mensagem a partir do texto livre.

### Contrato de dados

Este contrato é o ponto de integração com a outra equipe. Os tipos são definidos como schemas do Effect, compartilhados pelo servidor e pela tela, e os dados de exemplo seguem o contrato à risca.

**Demanda**

- identificador e protocolo legível
- data de criação
- secretaria atual
- categoria (definida pela IA)
- texto original do pedido
- resumo e classificação da IA
- status
- solicitante
- anexos
- linha do tempo

**Solicitante**

- nome
- CPF (a tela sempre mostra mascarado)
- contato (telefone e/ou e-mail)
- endereço com bairro

**Anexo**

- identificador
- nome do arquivo
- tipo
- data de envio
- origem (solicitante)
- referência para download

**Item da linha do tempo**: cada item tem identificador, data/hora, autor e tipo. Os autores possíveis são solicitante, IA, servidor e sistema. Os tipos são:

- _mensagem do solicitante_ (texto e, opcionalmente, anexos)
- _mensagem da IA_ (texto enviado ao solicitante e a ação que a originou)
- _texto interno do servidor_ (texto, ação e nome do servidor)
- _evento de status_ (status anterior, novo status e servidor)
- _evento de transferência_ (secretarias de origem e destino, tipo, motivo e servidor)

**Tipo de transferência**: `Encaminhamento incorreto da IA` ou `Dependência de outra secretaria`.

**Secretaria**: identificador e nome. O mock tem Infraestrutura e Manutenção, e FLORAM.

**Servidor**: identificador, nome e secretaria. O mock tem pelo menos um servidor por secretaria.

### Interface do serviço de demandas

Todas as operações são assíncronas.

- listar demandas de uma secretaria, com filtro opcional de status e termo de busca (protocolo ou nome)
- contar demandas por status de uma secretaria
- obter uma demanda completa, com linha do tempo
- iniciar análise
- iniciar execução
- solicitar documentos (texto)
- finalizar (texto)
- reprovar (motivo)
- transferir (destino, tipo, motivo)
- listar secretarias e servidores para o seletor

Cada operação de ação recebe o servidor que está agindo e:

1. valida a transição pelo módulo de regras de status
2. chama o gerador de mensagem quando a ação exige
3. grava os itens da linha do tempo (texto interno, mensagem da IA, evento)
4. devolve a demanda atualizada

Uma transição inválida retorna erro e nada é gravado.

### Interface do gerador de mensagem da IA

- recebe a ação (solicitar documentos, finalizar ou reprovar), o texto interno do servidor e a demanda
- devolve o texto da mensagem para o solicitante
- pode falhar; quem chama trata a falha sem gravar nada

### Layout e comportamento da tela

- **Dispositivo:** somente desktop, a partir de 1280px de largura.
- **Duas colunas:** a lista ocupa cerca de 400px e o detalhe ocupa o resto.
- **Cabeçalho:** identificação do sistema, seletor de servidor/secretaria e nome do servidor atual.
- **Lista:**
  - abas por status com contagem, incluindo "Todas"
  - campo de busca
  - cartões ordenados da mais antiga para a mais nova
- **Cartão da lista:**
  - linha 1: protocolo e etiqueta de status
  - linha 2: solicitante, categoria e tempo de espera relativo (ex.: "há 3 dias")
  - linha 3: resumo da IA, cortado em 2 linhas
  - rodapé: bairro e quantidade de anexos
  - `Nova`, `Transferida` e `Devolvida` levam um ponto de destaque
- **Detalhe:**
  - barra de ações fixa no topo, só com as ações válidas
  - abas "Dados" (identificação, pedido, resumo da IA, solicitante, anexos) e "Conversa" (linha do tempo)
- **Modais:**
  - um por ação com campos obrigatórios
  - estados: preenchendo, "Gerando mensagem..." com o botão bloqueado, e erro com "Tentar novamente"
  - o botão de confirmar a reprovação é vermelho
- **Retorno:**
  - um toast aparece após cada ação concluída
  - depois de uma transferência, o detalhe volta ao estado vazio
- **Anexos:** só lista e download, sem pré-visualização.

### Visual

- **Referência:** fundamentos visuais do Padrão Digital de Governo (gov.br DS): cores, tipografia, espaçamento e estilo dos componentes. A implementação monta os componentes em Hypertea, sem obrigar a biblioteca oficial `@govbr-ds/core`.
- **Tipografia e ícones:** fonte Rawline e ícones Font Awesome 5, como no gov.br DS.
- **Tema e cor:** só tema claro, com o azul institucional gov.br `#1351B4` como cor principal.
- **Etiquetas de status:** sempre com texto e cor, nos tons da paleta gov.br, usando as cores de sucesso, aviso e erro onde se aplica.

| Status                | Cor             |
| --------------------- | --------------- |
| Nova                  | Azul            |
| Transferida           | Roxo            |
| Devolvida             | Laranja         |
| Em análise            | Âmbar           |
| Aguardando documentos | Cinza           |
| Em execução           | Ciano           |
| Finalizada            | Verde (sucesso) |
| Reprovada             | Vermelho (erro) |

- **Linha do tempo:**
  - Solicitante: balão à esquerda, cinza claro.
  - IA: balão à direita, na cor institucional, com ícone.
  - Texto interno do servidor: balão à direita, amarelo claro, com borda tracejada e etiqueta "Interno".
  - Eventos: linha centralizada em texto pequeno, com autor e data/hora.
  - Anexos: cartão dentro do balão, com ícone, nome e botão de baixar.
- **Acessibilidade:**
  - contraste WCAG AA
  - navegação completa pelo teclado
  - foco visível
  - rótulos em todos os campos
  - foco preso dentro do modal enquanto ele estiver aberto, voltando ao elemento de origem ao fechar

### Dados de exemplo

- Duas secretarias: Infraestrutura e Manutenção, e FLORAM.
- Pelo menos um servidor por secretaria.
- Demandas em todos os status nas duas secretarias, com conversas realistas de Florianópolis e endereços com bairro.
- Anexos fictícios que podem ser baixados.
- Pelo menos uma demanda `Transferida` de cada tipo e uma `Devolvida` com o anexo enviado pelo solicitante visível na linha do tempo.
- Reiniciar o servidor restaura os dados iniciais, para recomeçar uma apresentação. Não há botão de restauração na tela.

## Testing Decisions

Seguindo o `AGENTS.md`: os tipos do Effect e do Hypertea pegam a maior parte dos erros, testes automáticos cobrem só o que os tipos não pegam, e os fluxos de tela são verificados por cenários curados por pessoas.

- **Testar só comportamento externo:** nada de verificar estado interno nem a estrutura das views.
- **Testes automáticos (poucos):**
  - **Regras de status:** para cada status, as ações disponíveis, a ação principal e o status de destino batem com a tabela da spec; transições inválidas são recusadas.
  - **Serviço de demandas sobre o banco em memória:** uma transição inválida não grava nada; uma falha do gerador de mensagem não muda o status nem grava itens na linha do tempo; a transferência muda a secretaria, define `Transferida` e registra o tipo.
  - **Programa Hypertea, sem navegador:** com os helpers de teste do próprio Hypertea, a falha da IA mantém o modal aberto com o texto preenchido e oferece "Tentar novamente"; a transferência concluída volta o detalhe ao estado vazio.
- **Cenários para curadoria humana:** cada ticket lista os cenários de tela que uma pessoa verifica no navegador antes de dar o ticket por concluído (transições, campos obrigatórios, linha do tempo, abas e busca, transferência entre secretarias pelo seletor, teclado e foco).
- **Prior art:** o repositório ainda não tem testes. O Hypertea traz exemplos de testes de programa sem navegador em `references/hypertea`.

## Out of Scope

- Banco de dados persistente e integração real com a IA ou com o chat do solicitante (o monólito usa só o banco em memória e o mock da IA)
- Botão de restaurar dados na tela (reiniciar o servidor cumpre esse papel)
- Login, autenticação e permissões
- Tela e fluxo do solicitante, incluindo o envio de anexos (responsabilidade da outra equipe)
- Revisão ou edição da mensagem da IA antes do envio
- Avisar o solicitante em mudanças de status intermediárias
- Prioridade, prazo e SLA
- Pré-visualização de anexos
- Transferência entre times de uma mesma secretaria
- Retorno automático da demanda à secretaria de origem depois de uma dependência
- Reabrir demandas `Finalizada` ou `Reprovada`
- Layout para celular ou tablet e modo escuro
- Painéis ou relatórios sobre os erros de encaminhamento da IA (o dado é só registrado)

## Further Notes

- O contrato de dados e as interfaces dos serviços devem ser revisados com a equipe do chat e da orquestração antes da integração. Qualquer mudança neles afeta as duas pontas.
- O registro do tipo de transferência é a principal fonte de dados para melhorar o roteamento da IA. Por isso, o tipo é obrigatório e nunca é deduzido automaticamente.
- Referência do design system: Padrão Digital de Governo (https://www.gov.br/ds/), que depende da fonte Rawline e do Font Awesome 5.
