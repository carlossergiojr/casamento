"use server";

import { and, eq, isNotNull, max, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { categoriasPresente } from "@/lib/conteudo";
import { db, schema } from "@/lib/db";
import type { Resultado } from "@/lib/noivos";
import { conferirValores, gerarId, MAX_DESTAQUES, VALOR_MAXIMO } from "@/lib/presentes-regras";
import { lerSomas } from "@/lib/presentes-servidor";
import { comSessao } from "@/lib/sessao-acao";

/**
 * A lista de presentes editada pelos noivos (specs/011, contracts/acoes-noivos.md). Toda ação passa
 * por `comSessao` e zod; o que mexe em valor, cota ou apaga confere antes os pagamentos
 * (`conferirValores`, lib/presentes-regras.ts). Depois de gravar, o site público se refaz.
 */

const { presentes, fotosPresentes, pagamentos } = schema;

const Id = z.string().regex(/^[a-z0-9-]{1,40}$/);
const Dados = z.object({
  nome: z.string().trim().min(1, "Dê um nome ao presente.").max(120),
  categoria: z.enum(categoriasPresente),
  valor: z.number().int().min(0).max(VALOR_MAXIMO),
  cota: z.number().int().min(1).max(VALOR_MAXIMO).nullable().optional(),
});

const NAO_ACHOU = { ok: false as const, erro: "Esse presente não existe mais. Atualize a página." };

/** Refaz as páginas públicas (estáticas) com a lista nova. */
const refazerSite = () => revalidatePath("/", "layout");

const erroZod = (e: z.ZodError) => e.issues[0]?.message?.startsWith("Dê") ? e.issues[0].message : "Confira os campos.";

async function pagoDe(id: string) {
  return (await lerSomas([id])).get(id) ?? 0;
}

async function proximaOrdem(categoria: string) {
  const [r] = await db.select({ m: max(presentes.ordem) }).from(presentes).where(eq(presentes.categoria, categoria));
  return (r?.m ?? 0) + 1;
}

export async function criarPresente(entrada: unknown): Promise<Resultado<{ id: string }>> {
  return comSessao(async () => {
    const d = Dados.safeParse(entrada);
    if (!d.success) return { ok: false, erro: erroZod(d.error) };
    const erro = conferirValores(null, { valor: d.data.valor, cota: d.data.cota }, 0);
    if (erro) return { ok: false, erro };
    const ids = await db.select({ id: presentes.id }).from(presentes);
    const id = gerarId(d.data.nome, ids.map((x) => x.id));
    await db.insert(presentes).values({
      id,
      nome: d.data.nome,
      categoria: d.data.categoria,
      valor: d.data.valor,
      cota: d.data.cota ?? null,
      ordem: await proximaOrdem(d.data.categoria),
    });
    refazerSite();
    return { ok: true, valor: { id } };
  });
}

export async function salvarPresente(id: unknown, entrada: unknown): Promise<Resultado> {
  return comSessao(async () => {
    const i = Id.safeParse(id);
    const d = Dados.safeParse(entrada);
    if (!i.success) return NAO_ACHOU;
    if (!d.success) return { ok: false, erro: erroZod(d.error) };
    const [atual] = await db.select().from(presentes).where(eq(presentes.id, i.data));
    if (!atual) return NAO_ACHOU;
    const cota = d.data.cota ?? null;
    // Sem mexer em valor e cota (ex.: só trocou o nome de um item sem preço), não confere valores.
    if (d.data.valor !== atual.valor || cota !== atual.cota) {
      const erro = conferirValores(atual, { valor: d.data.valor, cota }, await pagoDe(i.data));
      if (erro) return { ok: false, erro };
    }
    await db
      .update(presentes)
      .set({
        nome: d.data.nome,
        categoria: d.data.categoria,
        valor: d.data.valor,
        cota,
        ...(d.data.categoria !== atual.categoria && { ordem: await proximaOrdem(d.data.categoria) }),
      })
      .where(eq(presentes.id, i.data));
    refazerSite();
    return { ok: true };
  });
}

/** WebP (RIFF....WEBP) ou JPEG (FF D8 FF), pelos primeiros bytes. */
function tipoDaFoto(b: Buffer) {
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  return null;
}

const FOTO_MAXIMA = 900 * 1024;

/** Foto já reduzida no celular (app/noivos/reduzir-foto.ts); aqui só confere tipo e tamanho. */
export async function enviarFoto(id: unknown, formulario: FormData): Promise<Resultado<{ foto: string }>> {
  return comSessao(async () => {
    const i = Id.safeParse(id);
    if (!i.success) return NAO_ACHOU;
    const arquivo = formulario.get("arquivo");
    if (!(arquivo instanceof Blob)) return { ok: false, erro: "Escolha uma foto." };
    if (arquivo.size > FOTO_MAXIMA) return { ok: false, erro: "Foto grande demais. Tente outra." };
    const dados = Buffer.from(await arquivo.arrayBuffer());
    const tipo = tipoDaFoto(dados);
    if (!tipo) return { ok: false, erro: "Formato de foto não aceito. Use JPG ou WebP." };

    const foto = await db.transaction(async (tx) => {
      const [atual] = await tx.select({ fotoId: presentes.fotoId }).from(presentes).where(eq(presentes.id, i.data));
      if (!atual) return null;
      const [nova] = await tx.insert(fotosPresentes).values({ presenteId: i.data, tipo, dados }).returning({ id: fotosPresentes.id });
      const caminho = `/presentes/foto/${i.data}/?v=${nova.id}`;
      await tx.update(presentes).set({ foto: caminho, fotoId: nova.id }).where(eq(presentes.id, i.data));
      if (atual.fotoId) await tx.delete(fotosPresentes).where(eq(fotosPresentes.id, atual.fotoId));
      return caminho;
    });
    if (!foto) return NAO_ACHOU;
    refazerSite();
    return { ok: true, valor: { foto } };
  });
}

/** Sem foto: volta o desenho de traço. */
export async function tirarFoto(id: unknown): Promise<Resultado> {
  return comSessao(async () => {
    const i = Id.safeParse(id);
    if (!i.success) return NAO_ACHOU;
    await db.transaction(async (tx) => {
      await tx.update(presentes).set({ foto: null, fotoId: null }).where(eq(presentes.id, i.data));
      await tx.delete(fotosPresentes).where(eq(fotosPresentes.presenteId, i.data));
    });
    refazerSite();
    return { ok: true };
  });
}

/** Tirar da lista (some do site, não aceita pagamento novo) ou voltar. */
export async function mudarNaLista(id: unknown, naLista: unknown): Promise<Resultado> {
  return comSessao(async () => {
    const i = Id.safeParse(id);
    const v = z.boolean().safeParse(naLista);
    if (!i.success || !v.success) return NAO_ACHOU;
    const [atual] = await db.select().from(presentes).where(eq(presentes.id, i.data));
    if (!atual) return NAO_ACHOU;
    if (v.data && atual.valor <= 0) return { ok: false, erro: "Ponha um preço antes de voltar para a lista." };
    // Fora da lista também sai dos destaques; as posições seguintes sobem.
    await db.transaction(async (tx) => {
      await tx
        .update(presentes)
        .set({ naLista: v.data, ...(!v.data && { destaque: null }) })
        .where(eq(presentes.id, i.data));
      if (!v.data && atual.destaque) await fecharBuraco(tx, atual.destaque);
    });
    refazerSite();
    return { ok: true };
  });
}

/** Apagar de vez: só sem nenhum pagamento registrado, de qualquer status. */
export async function apagarPresente(id: unknown): Promise<Resultado> {
  return comSessao(async () => {
    const i = Id.safeParse(id);
    if (!i.success) return NAO_ACHOU;
    const [pagamento] = await db.select({ id: pagamentos.id }).from(pagamentos).where(eq(pagamentos.presenteId, i.data)).limit(1);
    if (pagamento) return { ok: false, erro: "Já tem pagamento: só dá para tirar da lista." };
    const [apagado] = await db.delete(presentes).where(eq(presentes.id, i.data)).returning({ destaque: presentes.destaque });
    if (apagado?.destaque) await fecharBuraco(db, apagado.destaque);
    refazerSite();
    return { ok: true };
  });
}

type Tx = Pick<typeof db, "update">;

/** Depois de tirar o destaque da posição `n`, os seguintes sobem uma. */
async function fecharBuraco(tx: Tx, n: number) {
  await tx
    .update(presentes)
    .set({ destaque: sql`${presentes.destaque} - 1` })
    .where(sql`${presentes.destaque} > ${n}`);
}

/** Pôr ou tirar dos destaques da página inicial (no máximo 6; entra no fim). */
export async function mudarDestaque(id: unknown, destacar: unknown): Promise<Resultado> {
  return comSessao(async () => {
    const i = Id.safeParse(id);
    const v = z.boolean().safeParse(destacar);
    if (!i.success || !v.success) return NAO_ACHOU;
    const [atual] = await db.select().from(presentes).where(eq(presentes.id, i.data));
    if (!atual) return NAO_ACHOU;
    if (v.data) {
      if (atual.destaque) return { ok: true };
      if (!atual.naLista) return { ok: false, erro: "Volte o presente para a lista antes de destacar." };
      const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(presentes).where(isNotNull(presentes.destaque));
      if ((r?.n ?? 0) >= MAX_DESTAQUES) return { ok: false, erro: `A página inicial mostra até ${MAX_DESTAQUES} destaques.` };
      await db.update(presentes).set({ destaque: (r?.n ?? 0) + 1 }).where(eq(presentes.id, i.data));
    } else if (atual.destaque) {
      await db.transaction(async (tx) => {
        await tx.update(presentes).set({ destaque: null }).where(eq(presentes.id, i.data));
        await fecharBuraco(tx, atual.destaque!);
      });
    }
    refazerSite();
    return { ok: true };
  });
}

/** Troca o destaque de posição com o vizinho de cima ou de baixo. */
export async function moverDestaque(id: unknown, direcao: unknown): Promise<Resultado> {
  return comSessao(async () => {
    const i = Id.safeParse(id);
    const d = z.enum(["subir", "descer"]).safeParse(direcao);
    if (!i.success || !d.success) return NAO_ACHOU;
    const [atual] = await db.select().from(presentes).where(eq(presentes.id, i.data));
    if (!atual?.destaque) return NAO_ACHOU;
    const alvo = atual.destaque + (d.data === "subir" ? -1 : 1);
    const [vizinho] = await db.select({ id: presentes.id }).from(presentes).where(eq(presentes.destaque, alvo));
    if (!vizinho) return { ok: true };
    await db.transaction(async (tx) => {
      await tx.update(presentes).set({ destaque: atual.destaque }).where(and(eq(presentes.id, vizinho.id)));
      await tx.update(presentes).set({ destaque: alvo }).where(eq(presentes.id, i.data));
    });
    refazerSite();
    return { ok: true };
  });
}
