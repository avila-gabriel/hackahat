# 02: Abas por status e busca

**Spec:** `docs/tela-servidor/spec.md` · **Padrões:** `AGENTS.md`

**What to build:** O servidor filtra a caixa de entrada por status em abas que mostram a contagem de demandas, incluindo a aba "Todas", e busca por protocolo ou nome do solicitante. Quando nada é encontrado, aparece uma mensagem clara de lista vazia.

**Blocked by:** 01 (Fundação e caixa de entrada só para leitura)

**Status:** ready-for-agent

- [ ] Abas "Todas" e uma por status, cada uma com a contagem da secretaria atual
- [ ] Selecionar uma aba filtra a lista, mantendo a ordem da mais antiga para a mais nova
- [ ] Busca por protocolo e por nome do solicitante, combinada com a aba ativa
- [ ] Mensagem de lista vazia diferenciando "nenhuma demanda neste status" de "nenhum resultado para a busca"
- [ ] Contagens e filtros acompanham a troca de secretaria no seletor
- [ ] Serviço de demandas ganha filtro por status, termo de busca e contagem por status
- [ ] Cenários para curadoria humana: contagens, filtro por aba, busca por protocolo, busca por nome, lista vazia, troca de secretaria
