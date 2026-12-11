export interface ChatReply {
  message: string;
  source?: string;
}

export interface ChatOptions {
  sendMessage: (sessionId: string, message: string) => Promise<ChatReply>;
}

/** Independent UI. Pass the real mock/backend adapter via sendMessage. */
export function mountGovOneChat(root: HTMLElement, options: ChatOptions) {
  const makeSession = () => globalThis.crypto?.randomUUID?.() ?? `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let sessionId = makeSession();
  let busy = false;
  let generation = 0;
  let destroyed = false;
  root.classList.add('govone-root');
  root.innerHTML = `
    <section class="govone-chat" aria-label="Atendimento GovOne">
      <header class="govone-header">
        <div class="govone-avatar" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 12 16 5l12 7H4Zm3 14h18M5 29h22M9 14v10m7-10v10m7-10v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div class="govone-identity"><strong>Atendimento GovOne</strong><span class="govone-status">Canal único de serviços públicos</span></div>
        <button class="govone-reset" type="button" title="Nova conversa" aria-label="Nova conversa"><svg viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </header>
      <main class="govone-messages" role="log" aria-live="polite" aria-label="Mensagens"></main>
      <div class="govone-feedback" role="status"></div>
      <form class="govone-form">
        <div class="govone-composer">
          <button type="button" class="govone-attach" title="Inserir fotos simuladas" aria-label="Inserir fotos simuladas"><svg viewBox="0 0 24 24" fill="none"><path d="m8 13 6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l9-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
          <textarea rows="1" maxlength="4000" placeholder="Mensagem" aria-label="Digite sua mensagem" required></textarea>
        </div>
        <button type="submit" class="govone-send" aria-label="Enviar mensagem" title="Enviar mensagem"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3.8 22 12 3 20.2l2.2-7.1L15 12 5.2 10.9z"/></svg></button>
      </form>
      <footer>Ambiente demonstrativo · Não envie dados pessoais reais.</footer>
    </section>`;
  const messages = root.querySelector<HTMLElement>('.govone-messages')!;
  const form = root.querySelector<HTMLFormElement>('.govone-form')!;
  const input = root.querySelector<HTMLTextAreaElement>('textarea')!;
  const send = root.querySelector<HTMLButtonElement>('.govone-send')!;
  const reset = root.querySelector<HTMLButtonElement>('.govone-reset')!;
  const attach = root.querySelector<HTMLButtonElement>('.govone-attach')!;
  const status = root.querySelector<HTMLElement>('.govone-status')!;
  const feedback = root.querySelector<HTMLElement>('.govone-feedback')!;
  const scroll = () => { messages.scrollTop = messages.scrollHeight; };
  const time = () => new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date());
  function append(text: string, own: boolean) {
    const bubble = document.createElement('article');
    bubble.className = `govone-bubble ${own ? 'govone-own' : 'govone-other'}`;
    const body = document.createElement('div');
    body.className = 'govone-text';
    // Treat the citizen's input and all backend output as plain text, not HTML.
    body.textContent = text;
    const meta = document.createElement('div');
    meta.className = 'govone-meta';
    meta.textContent = time();
    if (own) {
      const ticks = document.createElement('span');
      ticks.className = 'govone-ticks';
      ticks.textContent = '✓✓';
      ticks.setAttribute('aria-label', 'Mensagem adicionada à conversa');
      meta.append(ticks);
    }
    bubble.append(body, meta);
    messages.append(bubble);
    scroll();
  }
  function start() {
    generation++;
    sessionId = makeSession();
    busy = false;
    messages.replaceChildren();
    const day = document.createElement('div');
    day.className = 'govone-day';
    day.textContent = 'Hoje';
    const note = document.createElement('div');
    note.className = 'govone-note';
    note.textContent = 'Simulação de atendimento municipal. Nenhum protocolo oficial será aberto.';
    messages.append(day, note);
    input.value = '';
    send.disabled = false;
    attach.disabled = false;
    input.disabled = false;
    status.textContent = 'Canal único de serviços públicos';
    feedback.textContent = '';
    resize();
  }
  function resize() {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
  }
  async function submit(event: Event) {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || busy || destroyed) return;
    const current = generation;
    busy = true;
    append(text, true);
    input.value = '';
    resize();
    send.disabled = true;
    attach.disabled = true;
    feedback.textContent = 'GovOne está processando sua mensagem…';
    status.textContent = 'Processando…';
    try {
      const reply = await options.sendMessage(sessionId, text);
      if (destroyed || current !== generation) return;
      if (!reply || typeof reply.message !== 'string' || !reply.message.trim()) throw new Error('Resposta inválida');
      append(reply.message, false);
      status.textContent = reply.source === 'mock' ? 'Atendimento demonstrativo · fallback' : 'Canal único de serviços públicos';
      feedback.textContent = '';
    } catch {
      if (destroyed || current !== generation) return;
      feedback.textContent = 'Não foi possível obter a resposta. Confira a integração antes de reenviar.';
      status.textContent = 'Atendimento temporariamente indisponível';
      if (!input.value) input.value = text;
      resize();
    } finally {
      if (!destroyed && current === generation) {
        busy = false;
        send.disabled = false;
        attach.disabled = false;
        input.focus();
        scroll();
      }
    }
  }
  function keyboard(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  }
  function attachPhotos() {
    const text = 'Fotos: FOTO-DEMO-01 e FOTO-DEMO-02.';
    if (!input.value.includes('FOTO-DEMO-01')) input.value = `${input.value.trim()} ${text}`.trim();
    resize(); input.focus();
  }
  form.addEventListener('submit', submit);
  input.addEventListener('input', resize);
  input.addEventListener('keydown', keyboard);
  reset.addEventListener('click', start);
  attach.addEventListener('click', attachPhotos);
  start();
  return {
    reset: start,
    destroy() {
      destroyed = true;
      generation++;
      form.removeEventListener('submit', submit);
      input.removeEventListener('input', resize);
      input.removeEventListener('keydown', keyboard);
      reset.removeEventListener('click', start);
      attach.removeEventListener('click', attachPhotos);
      root.replaceChildren();
      root.classList.remove('govone-root');
    }
  };
}
