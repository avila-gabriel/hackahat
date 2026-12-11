# 03: Aba Conversa e anexos

**Spec:** `docs/tela-servidor/spec.md` · **Padrões:** `AGENTS.md`

**What to build:** No detalhe da demanda, o servidor abre a aba "Conversa" e vê a linha do tempo completa em ordem cronológica: a conversa original com a IA, as mensagens da IA ao solicitante, as respostas e anexos do solicitante, os textos internos do servidor e os eventos de status e transferência. O servidor também baixa anexos pela linha do tempo e pela aba "Dados".

**Blocked by:** 01 (Fundação e caixa de entrada só para leitura)

**Status:** ready-for-agent

- [ ] Abas "Dados" e "Conversa" no detalhe
- [ ] Solicitante: balão à esquerda, cinza claro
- [ ] IA: balão à direita, cor institucional, ícone de IA
- [ ] Texto interno do servidor: balão à direita, amarelo claro, borda tracejada, etiqueta "Interno", nome do servidor
- [ ] Evento de status: linha centralizada pequena com autor, status anterior/novo e data/hora
- [ ] Evento de transferência: linha centralizada mostrando origem, destino, tipo e motivo
- [ ] Anexos dentro do balão como cartão com ícone, nome e botão de baixar
- [ ] Download de anexo funciona na aba "Conversa" e na aba "Dados" (arquivos fictícios do mock)
- [ ] Sem pré-visualização de anexos
- [ ] Cenários para curadoria humana: ordem cronológica, cada tipo de item identificável pelo autor, "Interno" visível nos textos do servidor, evento de transferência com tipo e motivo, download de anexo
