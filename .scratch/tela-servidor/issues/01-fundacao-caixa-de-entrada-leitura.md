# 01: Fundação e caixa de entrada só para leitura

**Spec:** `docs/tela-servidor/spec.md` · **Padrões:** `AGENTS.md`

**What to build:** O servidor abre a tela no navegador e vê, para a secretaria escolhida no seletor do cabeçalho, a lista de demandas em cartões, da mais antiga para a mais nova. Ao clicar num cartão, o detalhe mostra a aba "Dados". Sem seleção, aparece o estado vazio "Selecione uma demanda". Nenhuma ação está disponível ainda. O ticket também cria a base do monólito: um servidor Effect v4 mínimo que serve a página do programa Hypertea e uma API, o banco em memória iniciado com os dados de exemplo, o contrato de dados como schemas do Effect, o módulo de regras de status e a base visual do gov.br.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Monólito sobe com um comando documentado (dev), serve a tela e a API; `npm run check` passa
- [ ] Bundling do programa Hypertea para o navegador configurado e documentado
- [ ] Schemas do Effect para o contrato de dados da spec: Demanda, Solicitante, Anexo, Item da linha do tempo (todos os tipos), Status, Tipo de transferência, Secretaria, Servidor; compartilhados pelo servidor e pela tela
- [ ] Módulo de regras de status com a tabela completa de transições, ações por status, ação principal e campos obrigatórios (usado pelos tickets seguintes)
- [ ] Serviço de demandas como serviço Effect sobre o banco em memória, com as operações de leitura (listar por secretaria, obter demanda, listar secretarias e servidores), exposto pela API
- [ ] Dados de exemplo carregados ao subir o servidor: Infraestrutura e Manutenção e FLORAM, pelo menos um servidor por secretaria, demandas em todos os status nas duas secretarias, pelo menos uma `Transferida` de cada tipo e uma `Devolvida` com anexo, endereços com bairro, conversas realistas
- [ ] Cabeçalho com identificação do sistema, seletor de servidor/secretaria e nome do servidor atual; trocar o seletor troca a lista
- [ ] Cartão: protocolo + etiqueta de status; solicitante, categoria e tempo de espera relativo; resumo da IA cortado em 2 linhas; bairro e quantidade de anexos; ponto de destaque em `Nova`, `Transferida` e `Devolvida`; cartão selecionado marcado
- [ ] Lista com cerca de 400px e detalhe no resto da largura (desktop ≥1280px)
- [ ] Aba "Dados": protocolo, data, secretaria, categoria, status, texto original, resumo e classificação da IA, solicitante (CPF mascarado), lista de anexos (nome e tipo)
- [ ] Abrir uma demanda não muda o status
- [ ] Base visual gov.br: fonte Rawline, Font Awesome 5, azul `#1351B4`, tema claro, etiquetas de status com texto e cor conforme a spec
- [ ] Testes automáticos: regras de status contra a tabela da spec
- [ ] Cenários para curadoria humana: lista por secretaria e ordem, troca de secretaria, abrir detalhe, estado vazio, status inalterado ao abrir
