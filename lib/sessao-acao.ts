import "server-only";
import { revalidatePath } from "next/cache";
import type { Resultado } from "./noivos";
import { sessaoValida } from "./sessao";

export const SEM_SESSAO = { ok: false as const, erro: "sessao" };
export const FALHOU = { ok: false as const, erro: "Não deu para salvar agora. Tente de novo." };

/**
 * Toda ação dos noivos passa por aqui: sem sessão, nada é lido nem gravado (specs/006 FR-012).
 * Fica fora de `app/noivos/acoes.ts` porque tudo o que um arquivo "use server" exporta vira
 * ação chamável pelo navegador; daqui, as ações de convites e as de presentes (specs/011) usam.
 */
export async function comSessao<T>(fazer: () => Promise<Resultado<T>>): Promise<Resultado<T>> {
  if (!(await sessaoValida())) return SEM_SESSAO;
  try {
    const r = await fazer();
    revalidatePath("/noivos");
    return r;
  } catch (e) {
    console.error("noivos:", e);
    return FALHOU;
  }
}
