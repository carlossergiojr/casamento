import "server-only";
import { asc, desc, inArray } from "drizzle-orm";
import { db, schema } from "./db";
import { STATUS_PAGOS } from "./mercado-pago";
import { codigoPix } from "./pix";
import { travas } from "./presentes-regras";
import { comSituacao, lerSomas, lerTodos, mapaPresentes, nomeComCotas } from "./presentes-servidor";
import type { DadosNoivos, PresenteNoivos, Recebido } from "./noivos";

const { convites, pessoas, gastos, tarefas, notas, pagamentos } = schema;

/** Tudo da área dos noivos. Só chamar depois de conferir a sessão. */
export async function lerDadosNoivos(): Promise<DadosNoivos> {
  const [cs, ps, gs, ts, ns] = await Promise.all([
    db.select().from(convites).orderBy(asc(convites.titular)),
    db.select().from(pessoas).orderBy(asc(pessoas.ordem)),
    db.select().from(gastos).orderBy(asc(gastos.ordem)),
    db.select().from(tarefas).orderBy(asc(tarefas.ordem)),
    db.select().from(notas).orderBy(asc(notas.ordem)),
  ]);
  return {
    convidados: cs.map((c) => ({
      id: c.id,
      codigo: c.codigo,
      titular: c.titular,
      telefone: c.telefone,
      lado: c.lado,
      obs: c.obs,
      restricao: c.restricao,
      respondidoEm: c.respondidoEm?.toISOString() ?? null,
      vistoEm: c.vistoEm?.toISOString() ?? null,
      ultimaVisitaEm: c.ultimaVisitaEm?.toISOString() ?? null,
      visitas: c.visitas,
      enviadoEm: c.enviadoEm?.toISOString() ?? null,
      pessoas: ps.filter((p) => p.conviteId === c.id).map((p) => ({ id: p.id, nome: p.nome, resposta: p.resposta })),
    })),
    gastos: gs.map((g) => ({
      id: g.id,
      item: g.item,
      fornecedor: g.fornecedor,
      previsto: g.previsto,
      pago: g.pago,
      vencimento: g.vencimento ?? "",
      obs: g.obs,
      estimado: g.estimado,
    })),
    tarefas: ts.map(({ ordem: _ordem, ...t }) => t),
    notas: ns.map(({ ordem: _ordem, ...n }) => n),
  };
}

/** Presentes já pagos (cartão, Pix ou por fora), do mais recente ao mais antigo. Só chamar depois de conferir a sessão. */
export async function lerRecebidos(): Promise<Recebido[]> {
  const linhas = await db
    .select()
    .from(pagamentos)
    .where(inArray(pagamentos.status, [...STATUS_PAGOS, "desistiu"]))
    .orderBy(desc(pagamentos.pagoEm));
  const nomes = await mapaPresentes([...new Set(linhas.map((l) => l.presenteId))]);
  return linhas.map((l) => ({
    id: l.id,
    presente: nomeComCotas(nomes.get(l.presenteId), l.presenteId, l.valor),
    nome: l.nome,
    recado: l.recado,
    valor: l.valor,
    pagoEm: (l.pagoEm ?? l.atualizadoEm).toISOString(),
    forma: l.status === "approved" ? "cartao" : l.status === "fora" ? "fora" : "pix",
    conferir: l.status === "pix_informado" || l.status === "desistiu",
    desistiu: l.status === "desistiu",
    codigo: l.status === "approved" || l.status === "fora" ? "" : codigoPix(l.id),
  }));
}

/** A lista inteira para o painel (specs/011), com o que já foi pago e as travas. Só depois de conferir a sessão. */
export async function lerPresentesNoivos(): Promise<PresenteNoivos[]> {
  const [todos, somas, comLinha] = await Promise.all([
    lerTodos(),
    lerSomas(),
    db.selectDistinct({ id: pagamentos.presenteId }).from(pagamentos),
  ]);
  const temLinha = new Set(comLinha.map((l) => l.id));
  return todos.map((p) => {
    const pago = somas.get(p.id) ?? 0;
    return { ...comSituacao(p, pago), pago, temPagamento: temLinha.has(p.id), travas: travas(p, pago, temLinha.has(p.id)) };
  });
}
