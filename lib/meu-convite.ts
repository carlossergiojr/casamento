"use client";

import { useEffect, useSyncExternalStore } from "react";
import { registrarVisita } from "@/app/confirmar/acoes";
import { codigoValido, normalizarCodigo } from "./codigo";

/**
 * O convite deste aparelho. O QR impresso (`/?id=CÓDIGO`, ver next.config.ts) passa por
 * `/confirmar/CÓDIGO`, que confere o código e manda para a home com `?convite=CÓDIGO`: o convidado vê a cortina e o site, e o "Eu vou!" já leva direto ao convite
 * dele, sem a busca por nome. Fica no `localStorage` (a home continua estática) e vale também
 * para quem volta outro dia pelo endereço comum.
 */
const CHAVE = "cavi-meu-convite";
const EVENTO = "cavi:meu-convite";

function ler() {
  try {
    // O convite aberto pelos noivos para testar (`?teste=1`) vale só nesta aba e vem primeiro.
    return sessionStorage.getItem(CHAVE) ?? localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

export function guardarMeuConvite(codigoBruto: string) {
  const codigo = normalizarCodigo(codigoBruto);
  if (!codigoValido(codigo)) return;
  try {
    if (localStorage.getItem(CHAVE) === codigo) return;
    localStorage.setItem(CHAVE, codigo);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENTO));
}

/** "Não é o meu convite": o aparelho esquece o convite e o "Eu vou!" volta para a busca. */
export function esquecerMeuConvite() {
  try {
    localStorage.removeItem(CHAVE);
    sessionStorage.removeItem(CHAVE);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENTO));
}

/** Conta uma visita deste convite, no máximo uma por aba (o `sessionStorage` lembra). */
export function marcarVisita(codigoBruto: string) {
  const codigo = normalizarCodigo(codigoBruto);
  if (!codigoValido(codigo)) return;
  const chave = `cavi-visita-${codigo}`;
  try {
    if (sessionStorage.getItem(chave)) return;
    sessionStorage.setItem(chave, "1");
  } catch {
    // Sem sessionStorage (aba anônima restrita): conta mesmo assim.
  }
  registrarVisita(codigo).catch(() => {});
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** Para onde vai o "Confirmar presença": o convite deste aparelho ou, sem ele, a busca por nome. */
export function useHrefConfirmar() {
  const codigo = useSyncExternalStore(assinar, ler, () => null);
  return codigo ? `/confirmar/${codigo}?de=site` : "/confirmar";
}

/**
 * Na home: guarda o `?convite=` vindo do QR, tira o parâmetro do endereço e conta a visita (também
 * de quem volta outro dia pelo endereço comum, com o convite já lembrado no aparelho).
 */
export function LembrarConvite() {
  useEffect(() => {
    const url = new URL(location.href);
    const codigo = url.searchParams.get("convite");
    const teste = url.searchParams.get("teste") === "1";
    if (!codigo) {
      // Entrou pelo endereço comum (digitado, favorito, aba nova copiada da anterior): o convite de
      // teste dos noivos não vale mais, senão o "Eu vou!" seguia levando ao convidado testado.
      // Recarregar e voltar mantêm o teste; a navegação dentro do site não carrega a página de novo.
      const carga = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (carga?.type === "navigate" && !new URL(carga.name).searchParams.has("convite")) {
        try {
          if (sessionStorage.getItem(CHAVE)) {
            sessionStorage.removeItem(CHAVE);
            window.dispatchEvent(new Event(EVENTO));
          }
        } catch {}
      }
      const lembrado = ler();
      if (lembrado) marcarVisita(lembrado);
      return;
    }
    if (teste) {
      // Os noivos testando o link: a home e o "Eu vou!" como o convidado vê, mas o aparelho
      // deles não passa a lembrar do convidado e a visita não conta.
      const normalizado = normalizarCodigo(codigo);
      if (codigoValido(normalizado)) {
        try {
          sessionStorage.setItem(CHAVE, normalizado);
        } catch {}
        window.dispatchEvent(new Event(EVENTO));
      }
    } else {
      guardarMeuConvite(codigo);
      marcarVisita(codigo);
    }
    url.searchParams.delete("convite");
    url.searchParams.delete("teste");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  }, []);
  return null;
}
