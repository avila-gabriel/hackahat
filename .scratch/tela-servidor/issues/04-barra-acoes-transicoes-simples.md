# 04: Barra de ações e transições sem mensagem

**Spec:** `docs/tela-servidor/spec.md` · **Padrões:** `AGENTS.md`

**What to build:** No topo do detalhe, o servidor vê uma barra fixa só com as ações válidas para o status atual, com a ação principal em destaque. As ações que não precisam de campos nem de mensagem da IA já funcionam: "Iniciar análise" (de `Nova`, `Transferida` ou `Devolvida` para `Em análise`) e "Iniciar execução" (de `Em análise` para `Em execução`). Cada ação grava um evento de status na linha do tempo, mostra um toast e atualiza a lista e o detalhe. As demais ações aparecem na barra conforme a tabela da spec, mas só são implementadas nos tickets 05 e 06.

**Blocked by:** 01 (Fundação e caixa de entrada só para leitura)

**Status:** ready-for-agent

- [ ] Barra de ações fixa no topo do detalhe, mostrando só as ações válidas para o status, a partir do módulo de regras de status
- [ ] Ação principal em destaque conforme a spec; nenhuma em destaque em `Aguardando documentos`
- [ ] `Finalizada` e `Reprovada` sem nenhuma ação
- [ ] "Iniciar análise" e "Iniciar execução" funcionando pela API do monólito; o serviço de demandas valida a transição e recusa transições inválidas sem gravar nada
- [ ] Evento de status gravado na linha do tempo, com o servidor do seletor como autor
- [ ] Toast de sucesso após a ação
- [ ] Lista, etiqueta de status e detalhe atualizados sem recarregar
- [ ] Botões das ações dos tickets 05 e 06 presentes conforme a tabela (podem ficar sem efeito até lá)
- [ ] Testes automáticos: serviço de demandas recusa transição inválida sem gravar nada
- [ ] Cenários para curadoria humana: ações visíveis em cada status, ação principal, as duas transições, evento na linha do tempo, toast, alteração mantida após recarregar a página
