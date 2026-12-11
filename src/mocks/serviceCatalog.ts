/**
 * Catálogo dos casos de atendimento do fallback.
 * Para adicionar um serviço, crie o arquivo em cases/ e inclua-o aqui.
 */
import { drenagem } from "./cases/drenagem.ts";
import { podaPublica } from "./cases/podaPublica.ts";
import { tapaBuraco } from "./cases/tapaBuraco.ts";
import type { ServiceDefinition } from "./types.ts";

export const serviceCatalog: ReadonlyArray<ServiceDefinition> = [
  tapaBuraco,
  drenagem,
  podaPublica,
];
