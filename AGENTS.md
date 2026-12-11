# scope

presentation oriented mvp

# retrieval

maintain dependencies (code, apis, documents) at references/ and use that instead of searching on the internet about em,
for effect related we have an mcp instead.

# architecture

in memory database, in memory job queue and handler;

monolith hypertea frontend, effect v4 extensively;

# cowork

four people are editing the codebase, so keep your edits in a branch

# edits

we have scenarios to satisfy where humans curate. automated tests are for things that the developed Effect types cant catch.

# commands

npm run dev: bundles the client (esbuild) and starts the monolith at http://localhost:3000 (PORT overrides);
npm run check: biome format + lint, tsc, vitest (src/ only, references/ is excluded);
IA_FALHA=1 makes the mock IA always fail; "#falha" inside a servidor text fails that one action.

# layout

src/domain: Effect schemas (data contract) and pure status rules, shared by server and client;
src/api: HttpApi definition, shared by server handlers and the typed client;
src/server: Effect monolith, in-memory database (Ref) seeded on boot, mock IA service;
src/client: Hypertea program (pure) and efeitos.ts, the only client module that touches network, timers and DOM;
public/: index.html and styles.css (gov.br DS look); the bundle goes to dist/client.
