// Entrada do cliente: monta o programa Hypertea no elemento #app servido pelo monólito.
import { mountProgram } from "@pairshaped/hypertea/program";
import { executarEfeito } from "./efeitos.ts";
import { programa } from "./programa.ts";

const raiz = document.getElementById("app");
if (raiz !== null) {
  mountProgram({
    flags: undefined,
    node: raiz,
    program: programa,
    runEffect: executarEfeito,
  });
}
