# 05: Ações com mensagem da IA

**Spec:** `docs/tela-servidor/spec.md` · **Padrões:** `AGENTS.md`

**What to build:** O servidor solicita documentos, finaliza ou reprova uma demanda por um modal com o campo obrigatório de cada ação. Ao confirmar, a IA (mock) gera a mensagem para o solicitante, que é enviada direto. A tela mostra "Gerando mensagem..." com o botão bloqueado. A ação só é concluída depois que a mensagem é gerada. Se a geração falhar, o status não muda, o texto continua no campo e aparece "Tentar novamente".

**Blocked by:** 04 (Barra de ações e transições sem mensagem)

**Status:** ready-for-agent

- [ ] Componente de modal reutilizável (também usado no ticket 06), com estados preenchendo, gerando e erro
- [ ] Interface do gerador de mensagem da IA e implementação mock com modelos por ação, atraso simulado e falha configurável
- [ ] Solicitar documentos (`Em análise` → `Aguardando documentos`) com texto livre obrigatório
- [ ] Finalizar (`Em análise` ou `Em execução` → `Finalizada`) com texto de finalização obrigatório; mensagem na linha de "Sua solicitação foi finalizada. Segue o texto de finalização do servidor responsável: …"
- [ ] Reprovar (`Em análise` ou `Aguardando documentos` → `Reprovada`) com motivo obrigatório e botão de confirmar vermelho
- [ ] Confirmar desabilitado enquanto o campo obrigatório estiver vazio
- [ ] "Gerando mensagem..." com o botão bloqueado durante a geração
- [ ] Falha: nada é gravado, o modal continua aberto com o texto, aparece "Tentar novamente", que funciona
- [ ] Sucesso: grava texto interno, mensagem da IA e evento de status na linha do tempo; toast; lista e detalhe atualizados
- [ ] Testes automáticos: falha do gerador não muda o status nem grava itens; programa Hypertea (sem navegador) mantém o modal aberto com o texto e oferece "Tentar novamente" após a falha
- [ ] Cenários para curadoria humana: as três ações, campo obrigatório, estado de geração, falha e nova tentativa, itens da linha do tempo
