# GovOne — interface de chat

- `govoneChat.ts`: componente de chat, TypeScript puro, sem React ou dependências externas.
- `govoneChat.css`: estilos encapsulados no prefixo govone.
- `main.ts`: liga o chat ao mecanismo mockado (`processMessage` de `src/mocks`), executado no próprio navegador.
- `preview.html`: página da demonstração.
- `server.ts`: servidor local sem dependências; serve a página, converte os `.ts` em JavaScript ao serem pedidos (type stripping do Node) e entrega o pacote `effect`. Escuta só em 127.0.0.1.

## Executar

```sh
npm run demo:chat
```

Acesse http://127.0.0.1:3333 (Node 22.18 ou mais recente). A página não funciona aberta direto do disco (`file://`).

Todas as respostas vêm do mock determinístico: sem LLM e sem chamadas externas. O mock guarda o contexto por sessão; o botão de reiniciar cria uma nova sessão. O clipe insere `Fotos: FOTO-DEMO-01 e FOTO-DEMO-02.` (fotos simuladas, sem upload). Use somente dados fictícios.

Quando o backend existir, troque o `sendMessage` de `main.ts` pela chamada ao endpoint, convertendo a resposta para `{ message: string, source?: string }`.
