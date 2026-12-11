/**
 * Servidor local da demonstração do chat GovOne, sem dependências extras.
 * Serve a interface, o mock (TypeScript convertido em JavaScript ao ser
 * pedido) e o pacote effect. Escuta somente em 127.0.0.1.
 *
 * Uso: npm run demo:chat  ->  http://127.0.0.1:3333
 */
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT ?? 3333);
const ENTRY = resolve(ROOT, "govone-chat", "preview.html");
const ALLOWED = ["govone-chat/", "src/mocks/", "node_modules/effect/dist/"];
const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".ts": "text/javascript; charset=utf-8",
};

/** Só arquivos das pastas permitidas; bloqueia "../" e testes. */
const toFile = (pathname: string): string | undefined => {
  const file = resolve(ROOT, `.${decodeURIComponent(pathname)}`);
  const path = relative(ROOT, file).split(sep).join("/");
  const allowed = ALLOWED.some((prefix) => path.startsWith(prefix));
  if (!allowed || path.includes("..") || path.endsWith(".test.ts")) {
    return undefined;
  }
  // "effect/Cause" (import interno do pacote) aponta para dist/Cause.js.
  return extname(file) === "" ? `${file}.js` : file;
};

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url ?? "/", `http://${HOST}`);
    const file = pathname === "/" ? ENTRY : toFile(pathname);
    const type = file === undefined ? undefined : CONTENT_TYPES[extname(file)];
    if (request.method !== "GET" || file === undefined || type === undefined) {
      response.writeHead(404).end();
      return;
    }
    const source = await readFile(file, "utf8");
    response.writeHead(200, {
      "content-type": type,
      "cache-control": "no-store",
    });
    response.end(file.endsWith(".ts") ? stripTypeScriptTypes(source) : source);
  } catch {
    if (!response.headersSent) response.writeHead(404);
    response.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Chat GovOne (mock, sem LLM): http://${HOST}:${PORT}`);
  console.log("Pressione Ctrl+C para encerrar.");
});
