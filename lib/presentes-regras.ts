/**
 * Regras da lista editável (specs/011), sem banco: usadas pela ação no servidor (que decide) e
 * pela tela de /noivos (que só mostra o campo travado e o motivo). `pago` = centavos dos
 * pagamentos que contam (cartão aprovado, Pix informado ou recebido, pago por fora, `STATUS_PAGOS`).
 */
import { formatarValor } from "./conteudo";

/** Ids que já têm rota própria em /presentes/. */
export const IDS_RESERVADOS = ["livre", "foto"];

export const VALOR_MINIMO = 100;
export const VALOR_MAXIMO = 5_000_000;
export const MAX_DESTAQUES = 6;
export const MAX_COTAS = 50;
/** Nome e recadinho de quem dá o presente: o formulário trava aqui e a ação confere. */
export const MAX_NOME = 120;
export const MAX_RECADO = 2000;

/** "Jogo de Panelas Inox" → "jogo-de-panelas-inox"; repetido ganha "-2", "-3"… */
export function gerarId(nome: string, existentes: Iterable<string>) {
  const base =
    nome
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 36)
      .replace(/-+$/, "") || "presente";
  const usados = new Set([...existentes, ...IDS_RESERVADOS]);
  if (!usados.has(base)) return base;
  let n = 2;
  while (usados.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

export type Travas = { valor?: string; cota?: string; apagar?: string };

/** O que não pode mudar neste presente, e por quê. */
export function travas(p: { cota?: number | null }, pago: number, temPagamento: boolean): Travas {
  const t: Travas = {};
  if (temPagamento) t.apagar = "Já tem pagamento: só dá para tirar da lista.";
  if (pago > 0) {
    if (p.cota) t.cota = "Já tem cota paga: o valor da cota não muda.";
    else {
      t.valor = "Já foi pago: o valor não muda.";
      t.cota = t.valor;
    }
  }
  return t;
}

/** Confere valor e cota novos; devolve o motivo da recusa ou `null` se pode. */
export function conferirValores(
  atual: { valor: number; cota?: number | null } | null,
  novo: { valor: number; cota?: number | null },
  pago: number,
): string | null {
  if (novo.valor < VALOR_MINIMO || novo.valor > VALOR_MAXIMO) {
    return `O valor precisa ficar entre ${formatarValor(VALOR_MINIMO)} e ${formatarValor(VALOR_MAXIMO)}.`;
  }
  if (novo.cota) {
    if (novo.valor % novo.cota !== 0) return "O valor total precisa ser múltiplo do valor da cota.";
    const n = novo.valor / novo.cota;
    if (n < 2 || n > MAX_COTAS) return `Divida em 2 a ${MAX_COTAS} cotas.`;
  }
  if (!atual || pago === 0) return null;
  if (!atual.cota) {
    if (novo.valor !== atual.valor || novo.cota) return "Já foi pago: o valor não muda.";
    return null;
  }
  if (novo.cota !== atual.cota) return "Já tem cota paga: o valor da cota não muda.";
  if (novo.valor < pago) return `O total não pode ficar abaixo do que já foi pago (${formatarValor(pago)}).`;
  return null;
}
