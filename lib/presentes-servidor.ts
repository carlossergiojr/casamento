import "server-only";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { categoriasPresente, nCotas, type Presente, presenteLivre, totalCotas } from "./conteudo";
import { db, schema } from "./db";
import { STATUS_PAGOS } from "./mercado-pago";

/**
 * A lista de presentes mora no banco (specs/011); aqui a leitura. As páginas públicas são
 * estáticas e se refazem com `revalidatePath("/", "layout")` a cada mudança (pagamento ou noivos).
 */

const { presentes, pagamentos } = schema;

type Linha = typeof presentes.$inferSelect;

const paraPresente = (l: Linha): Presente => ({
  id: l.id,
  nome: l.nome,
  categoria: l.categoria as Presente["categoria"],
  valor: l.valor,
  foto: l.foto ?? undefined,
  cota: l.cota ?? undefined,
  naLista: l.naLista,
  destaque: l.destaque,
  presenteado: false,
});

/** Ordem das categorias de `categoriasPresente`, depois a ordem dentro dela. */
const porCategoria = (a: Linha, b: Linha) =>
  categoriasPresente.indexOf(a.categoria as Presente["categoria"]) - categoriasPresente.indexOf(b.categoria as Presente["categoria"]) ||
  a.ordem - b.ordem;

/** Centavos já pagos (cartão ou Pix) por presente. */
export async function lerSomas(ids?: string[]): Promise<Map<string, number>> {
  const linhas = await db
    .select({ id: pagamentos.presenteId, soma: sql<number>`sum(${pagamentos.valor})::int` })
    .from(pagamentos)
    .where(ids ? and(inArray(pagamentos.status, STATUS_PAGOS), inArray(pagamentos.presenteId, ids)) : inArray(pagamentos.status, STATUS_PAGOS))
    .groupBy(pagamentos.presenteId);
  return new Map(linhas.map((l) => [l.id, Number(l.soma)]));
}

/** Marca presenteado e cotas pagas a partir do que já foi pago. */
export function comSituacao(p: Presente, pago: number): Presente {
  if (!pago) return { ...p, cotasPagas: 0 };
  if (p.cota) {
    const cotasPagas = Math.floor(pago / p.cota);
    return { ...p, cotasPagas, presenteado: cotasPagas >= totalCotas(p) };
  }
  return { ...p, presenteado: true };
}

/** Todos os presentes (também os fora da lista), na ordem do painel. */
export async function lerTodos(): Promise<Presente[]> {
  const linhas = await db.select().from(presentes).orderBy(asc(presentes.ordem));
  return linhas.sort(porCategoria).map(paraPresente);
}

/**
 * A lista pública: só os que estão na lista, com a situação de pagamento. Sem banco (build local
 * sem DATABASE_URL) ou com erro, `null`: a tela mostra um aviso em vez de quebrar.
 */
export async function lerLista(): Promise<Presente[] | null> {
  try {
    const [todos, somas] = await Promise.all([lerTodos(), lerSomas()]);
    return todos.filter((p) => p.naLista).map((p) => comSituacao(p, somas.get(p.id) ?? 0));
  } catch (e) {
    console.error("lista de presentes:", e);
    return null;
  }
}

/** Um presente pelo id (também fora da lista), sem situação. */
export async function acharPresente(id: string): Promise<Presente | undefined> {
  const [linha] = await db.select().from(presentes).where(eq(presentes.id, id));
  return linha ? paraPresente(linha) : undefined;
}

/** Quanto ainda dá para pagar: sem cota, 0 ou 1 (livre ou não); com cota, as cotas que faltam. */
export async function restante(p: Presente): Promise<number> {
  const [linha] = await db
    .select({ soma: sql<number>`coalesce(sum(${pagamentos.valor}), 0)::int` })
    .from(pagamentos)
    .where(and(eq(pagamentos.presenteId, p.id), inArray(pagamentos.status, STATUS_PAGOS)));
  const soma = Number(linha?.soma ?? 0);
  if (p.cota) return Math.max(0, totalCotas(p) - Math.floor(soma / p.cota));
  return soma > 0 ? 0 : 1;
}

/** Nome do presente para um pagamento: "Geladeira frost free (2 cotas)" nos itens com cota (specs/010). */
export function nomeComCotas(p: Pick<Presente, "nome" | "cota"> | undefined, id: string, centavos: number) {
  if (!p) return id === presenteLivre.id ? presenteLivre.nome : id;
  return p.cota ? `${p.nome} (${nCotas(Math.round(centavos / p.cota))})` : p.nome;
}

/** Nomes de vários presentes de uma vez (para "Recebidos"). */
export async function mapaPresentes(ids: string[]): Promise<Map<string, Presente>> {
  if (!ids.length) return new Map();
  const linhas = await db.select().from(presentes).where(inArray(presentes.id, ids));
  return new Map(linhas.map((l) => [l.id, paraPresente(l)]));
}
