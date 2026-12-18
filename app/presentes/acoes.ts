"use server";

import { and, eq, gt, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { formatarValor, nCotas, presenteLivre, type Presente, presentesAbertos, totalCotas } from "@/lib/conteudo";
import { db, schema } from "@/lib/db";
import { dentroDoLimite, ipDaRequisicao, registrarTentativa } from "@/lib/limite";
import { criarPreferencia } from "@/lib/mercado-pago";
import { MAX_NOME, MAX_RECADO } from "@/lib/presentes-regras";
import { acharPresente, restante } from "@/lib/presentes-servidor";
import { codigoPix, gerarPix } from "@/lib/pix";

const { pagamentos } = schema;

const Entrada = z.object({
  presenteId: z.string().min(1).max(60),
  nome: z.string().trim().min(1).max(MAX_NOME),
  recado: z.string().trim().max(MAX_RECADO).optional().default(""),
  /** Centavos; só conta na cota livre. */
  valor: z.number().int().optional(),
  /** Quantas cotas; só conta nos presentes com cota (specs/010). */
  cotas: z.number().int().min(1).max(100).optional(),
});

export type ResultadoPagamento = { ok: true; url: string } | { ok: false; erro: string };

/** Endereço do site para as voltas do checkout: SITE_URL ou o host da requisição. */
async function urlBase() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

type Pedido = { presenteId: string; nome: string; recado: string; titulo: string; centavos: number };

/**
 * O que vale para cartão e Pix: o preço sai da lista no servidor (na cota livre, o valor escolhido,
 * entre o mínimo e o máximo de `presenteLivre`; nos itens com cota, cotas × valor da cota), limite
 * por IP e presente ainda livre (com cota: ainda restam as cotas pedidas).
 */
async function prepararPedido(entrada: unknown): Promise<{ ok: true; pedido: Pedido } | { ok: false; erro: string }> {
  if (!presentesAbertos) return { ok: false, erro: "A lista de presentes ainda não abriu." };
  const dados = Entrada.safeParse(entrada);
  if (!dados.success) {
    // Diz qual campo não passou: antes tudo virava "Confira seu nome.", até um recado longo demais.
    const campo = dados.error.issues[0]?.path[0];
    if (campo === "nome") return { ok: false, erro: "Confira seu nome." };
    if (campo === "recado") return { ok: false, erro: `O recadinho passou de ${MAX_RECADO} caracteres. Encurte um pouco.` };
    return { ok: false, erro: "Algo não bateu. Atualize a página e tente de novo." };
  }
  const { presenteId, nome, recado } = dados.data;

  let titulo: string;
  let centavos: number;
  let presente: Presente | undefined;
  if (presenteId === presenteLivre.id) {
    centavos = dados.data.valor ?? 0;
    if (centavos < presenteLivre.minimo * 100) {
      return { ok: false, erro: `Escolha um valor a partir de ${formatarValor(presenteLivre.minimo * 100)}.` };
    }
    if (centavos > presenteLivre.maximo * 100) {
      return { ok: false, erro: `Para valores acima de ${formatarValor(presenteLivre.maximo * 100)}, fale direto com os noivos.` };
    }
    titulo = presenteLivre.nome;
  } else {
    // Preço e cota do banco, nunca do navegador (specs/011).
    presente = await acharPresente(presenteId);
    if (!presente) return { ok: false, erro: "Presente não encontrado." };
    if (!presente.naLista) return { ok: false, erro: "Este presente saiu da lista. Que tal escolher outro?" };
    titulo = presente.nome;
    centavos = presente.valor;
    if (presente.cota) {
      const n = Math.min(dados.data.cotas ?? 1, totalCotas(presente));
      titulo = `${presente.nome} (${nCotas(n)})`;
      centavos = n * presente.cota;
    }
  }

  const ip = await ipDaRequisicao();
  if (!(await dentroDoLimite("pagamento", ip, 10, 10))) {
    return { ok: false, erro: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo." };
  }
  await registrarTentativa("pagamento", ip);

  if (presente) {
    const falta = await restante(presente);
    if (falta === 0) return { ok: false, erro: "Alguém acabou de dar este presente. Que tal escolher outro?" };
    if (presente.cota && centavos / presente.cota > falta) {
      return { ok: false, erro: `Alguém acabou de dar uma parte: ${falta === 1 ? "resta 1 cota" : `restam ${falta} cotas`}.` };
    }
  }
  return { ok: true, pedido: { presenteId, nome, recado, titulo, centavos } };
}

/** Pagamento por cartão (specs/008): grava a intenção e devolve o checkout do MP. */
export async function iniciarPagamento(entrada: unknown): Promise<ResultadoPagamento> {
  try {
    const r = await prepararPedido(entrada);
    if (!r.ok) return r;
    const { presenteId, nome, recado, titulo, centavos } = r.pedido;
    const [linha] = await db
      .insert(pagamentos)
      .values({ presenteId, nome, recado, valor: centavos })
      .returning({ id: pagamentos.id });
    // Efeito externo fora de transação (constituição IV); se falhar, a linha fica "criado" e não conta como presente.
    const { preferencia, url } = await criarPreferencia({
      pagamentoId: linha.id,
      presenteId,
      titulo: `${titulo} · Casamento V & C`,
      centavos,
      nome,
      base: await urlBase(),
    });
    await db.update(pagamentos).set({ mpPreferencia: preferencia }).where(eq(pagamentos.id, linha.id));
    return { ok: true, url };
  } catch (e) {
    console.error("pagamento:", e);
    return { ok: false, erro: "Não deu para abrir o pagamento agora. Tente de novo em alguns minutos." };
  }
}

export type ResultadoPix =
  | { ok: true; ref: string; codigo: string; txid: string; centavos: number }
  | { ok: false; erro: string };

/**
 * Pix direto para os noivos (specs/009): o site não vê o Pix, então confia no convidado desde
 * já: a linha nasce "pix_informado" (o presente vira "Presenteado" na hora) e os noivos
 * conferem no extrato, em /noivos ("Recebi" ou "Não caiu"). Devolve o "copia e cola".
 */
export async function iniciarPix(entrada: unknown): Promise<ResultadoPix> {
  try {
    const r = await prepararPedido(entrada);
    if (!r.ok) return r;
    const { presenteId, nome, recado, centavos } = r.pedido;
    const [linha] = await db
      .insert(pagamentos)
      .values({ presenteId, nome, recado, valor: centavos, status: "pix_informado", pagoEm: new Date() })
      .returning({ id: pagamentos.id });
    // Sem revalidatePath aqui: numa Server Action ele refaz na hora a página aberta, e esta já
    // conta o presente como dado, então virava 404 no lugar do código. Quem atualiza a lista é
    // a rota /api/presentes/atualizar, chamada pela tela logo depois.
    const txid = codigoPix(linha.id);
    return { ok: true, ref: linha.id, codigo: gerarPix(centavos, txid), txid, centavos };
  } catch (e) {
    console.error("pix:", e);
    return { ok: false, erro: "Não deu para gerar o Pix agora. Tente de novo em alguns minutos." };
  }
}

/**
 * "Já paguei": leva à tela de obrigado. O presente já conta desde que o Pix foi gerado; aqui só
 * se completa linha antiga, de antes dessa mudança, que ainda esteja "pix".
 */
export async function informarPix(ref: unknown): Promise<ResultadoPagamento> {
  const id = z.uuid().safeParse(ref);
  if (!id.success) return { ok: false, erro: "Pagamento não encontrado." };
  try {
    const [linha] = await db
      .update(pagamentos)
      .set({ status: "pix_informado", pagoEm: new Date() })
      .where(and(eq(pagamentos.id, id.data), eq(pagamentos.status, "pix")))
      .returning({ presenteId: pagamentos.presenteId });
    // Toque duplo: a primeira chamada já gravou.
    const presenteId =
      linha?.presenteId ??
      (
        await db
          .select({ presenteId: pagamentos.presenteId })
          .from(pagamentos)
          .where(and(eq(pagamentos.id, id.data), inArray(pagamentos.status, ["pix_informado", "pix_recebido"])))
      )[0]?.presenteId;
    if (!presenteId) return { ok: false, erro: "Pagamento não encontrado." };
    revalidatePath("/", "layout");
    return { ok: true, url: `/presentes/${presenteId}/obrigado/?ref=${id.data}` };
  } catch (e) {
    console.error("informar pix:", e);
    return { ok: false, erro: "Não deu para registrar agora. Tente de novo." };
  }
}

/**
 * "Desisti, não vou pagar" na tela do Pix: o presente volta para a lista. Só na primeira hora e
 * só se os noivos ainda não conferiram. A linha vira "desistiu" e não some: segue no painel dos
 * noivos, que tocam "Recebi" se o Pix cair mesmo assim.
 */
export async function desistirPix(ref: unknown): Promise<{ ok: boolean }> {
  const id = z.uuid().safeParse(ref);
  if (!id.success) return { ok: false };
  try {
    const [linha] = await db
      .update(pagamentos)
      .set({ status: "desistiu" })
      .where(
        and(
          eq(pagamentos.id, id.data),
          inArray(pagamentos.status, ["pix", "pix_informado"]),
          gt(pagamentos.criadoEm, new Date(Date.now() - 60 * 60 * 1000)),
        ),
      )
      .returning({ id: pagamentos.id });
    if (linha) revalidatePath("/", "layout");
    return { ok: !!linha };
  } catch (e) {
    console.error("desistir pix:", e);
    return { ok: false };
  }
}
