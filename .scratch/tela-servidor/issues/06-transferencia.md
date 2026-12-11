# 06: Transferência

**Spec:** `docs/tela-servidor/spec.md` · **Padrões:** `AGENTS.md`

**What to build:** O servidor transfere uma demanda `Nova`, `Transferida`, `Devolvida`, `Em análise` ou `Aguardando documentos` para outra secretaria por um modal. O modal pede a secretaria de destino, o tipo (Encaminhamento incorreto da IA ou Dependência de outra secretaria) e o motivo, todos obrigatórios. A demanda some da fila de origem, o detalhe volta ao estado vazio e a demanda chega no destino como `Transferida`, com o evento de transferência na linha do tempo. O solicitante não é avisado.

**Blocked by:** 05 (Ações com mensagem da IA), para reutilizar o modal

**Status:** ready-for-agent

- [ ] Modal de transferência com destino (sem a secretaria atual), tipo e motivo obrigatórios
- [ ] Serviço de demandas: operação de transferir que valida o status, muda a secretaria, define `Transferida` e grava o evento de transferência (origem, destino, tipo, motivo, servidor)
- [ ] A demanda some da lista e das contagens da origem
- [ ] O detalhe volta ao estado vazio "Selecione uma demanda" sem abrir outra demanda sozinho
- [ ] Ao trocar o seletor para a secretaria de destino, a demanda aparece como `Transferida`, com destaque
- [ ] Nenhuma mensagem da IA é gerada na transferência
- [ ] Tipo "Encaminhamento incorreto da IA" registrado separado de "Dependência de outra secretaria"
- [ ] Toast de sucesso
- [ ] Testes automáticos: transferência muda a secretaria, define `Transferida` e registra o tipo; programa Hypertea (sem navegador) volta o detalhe ao estado vazio após a transferência
- [ ] Cenários para curadoria humana: campos obrigatórios, saída da origem, chegada no destino pelo seletor, evento com tipo e motivo, estado vazio, transferência indisponível em `Em execução`
