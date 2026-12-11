# 07: Acessibilidade

**Spec:** `docs/tela-servidor/spec.md` · **Padrões:** `AGENTS.md`

**What to build:** O servidor usa a tela inteira só com o teclado, com foco sempre visível e o foco preso no modal enquanto ele estiver aberto. A tela atende contraste WCAG AA e tem rótulos em todos os campos.

**Blocked by:** 02 (Abas por status e busca), 03 (Aba Conversa e anexos), 05 (Ações com mensagem da IA), 06 (Transferência)

**Status:** ready-for-agent

- [ ] Navegação pelo teclado: abas de status, busca, cartões, abas do detalhe, barra de ações, modais, seletor do cabeçalho
- [ ] Foco visível em todos os elementos interativos
- [ ] Modal: foco preso enquanto aberto, Esc fecha (exceto durante "Gerando mensagem..."), foco volta ao botão de origem ao fechar
- [ ] Todos os campos com rótulo associado; etiquetas de status legíveis por leitores de tela
- [ ] Contraste WCAG AA revisado em etiquetas, balões e botões
- [ ] Cenários para curadoria humana: fluxo principal só com o teclado (abrir demanda, executar ação no modal, fechar modal), foco preso e devolvido, leitura das etiquetas por leitor de tela
