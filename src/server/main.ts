// Entrada do monólito: serve a tela (HTML, CSS, bundle do cliente), a API e o download de anexos.
import { createServer } from "node:http";
import { NodeHttpServer, NodeRuntime } from "@effect/platform-node";
import { Effect, Layer } from "effect";
import { HttpRouter, HttpServerResponse, HttpStaticServer } from "effect/http";
import { HttpApiBuilder } from "effect/http-api";
import { Api } from "../api/Api.ts";
import {
  CONTEUDO_ANEXO,
  demandasExemplo,
  SECRETARIAS,
  SERVIDORES,
} from "./dadosExemplo.ts";
import * as Demandas from "./Demandas.ts";
import * as GeradorMensagem from "./GeradorMensagem.ts";

const DemandasHandlers = HttpApiBuilder.group(
  Api,
  "demandas",
  Effect.fn(function* (handlers) {
    const demandas = yield* Demandas.Demandas;
    return handlers.handleAll({
      contexto: () => demandas.contexto(),
      listar: ({ params, query }) =>
        demandas.listar(params.secretariaId, {
          status: query.status,
          busca: query.busca,
        }),
      obter: ({ params }) => demandas.obter(params.id),
      executar: ({ params, payload }) =>
        demandas.executar(params.id, payload.servidorId, payload.acao),
    });
  }),
);

const AnexoRoute = Layer.unwrap(
  Effect.gen(function* () {
    const demandas = yield* Demandas.Demandas;
    return HttpRouter.add(
      "GET",
      "/anexos/:id",
      Effect.gen(function* () {
        const params = yield* HttpRouter.params;
        const anexo = yield* demandas.anexo(params.id ?? "");
        if (anexo === undefined) {
          return HttpServerResponse.text("Anexo não encontrado", {
            status: 404,
          });
        }
        return HttpServerResponse.text(CONTEUDO_ANEXO(anexo), {
          headers: {
            "content-disposition": `attachment; filename="${anexo.nomeArquivo}.txt"`,
          },
        });
      }),
    );
  }),
);

const porta = Number(process.env.PORT ?? "3000");

const DemandasLayer = Demandas.layer({
  secretarias: SECRETARIAS,
  servidores: SERVIDORES,
  demandas: demandasExemplo(Date.now()),
}).pipe(
  Layer.provide(
    GeradorMensagem.layerMock({ sempreFalhar: process.env.IA_FALHA === "1" }),
  ),
);

const Rotas = Layer.mergeAll(
  HttpApiBuilder.layer(Api).pipe(Layer.provide(DemandasHandlers)),
  AnexoRoute,
  HttpStaticServer.layer({ root: "./dist/client", prefix: "/assets" }),
  HttpStaticServer.layer({ root: "./public", index: "index.html" }),
).pipe(Layer.provide(DemandasLayer));

const Servidor = HttpRouter.serve(Rotas).pipe(
  Layer.provide(NodeHttpServer.layer(createServer, { port: porta })),
);

Effect.log(`Tela do servidor em http://localhost:${porta}`).pipe(
  Effect.andThen(Layer.launch(Servidor)),
  NodeRuntime.runMain,
);
