"use client";

import { toast } from "sonner";
import { rotuloCampo } from "@/components/interno";
import type { Resultado } from "@/lib/noivos";
import { cn } from "@/lib/utils";

/* Peças comuns das abas de /noivos (area.tsx e presentes.tsx). */

/**
 * Roda uma ação dos noivos: erro vira aviso; sessão vencida recarrega a página, que pede a senha
 * de novo (specs/006, edge case "sessão vencida"). Devolve true se gravou.
 */
export async function rodar<T>(acao: Promise<Resultado<T>>): Promise<T | true | false> {
  const r = await acao.catch(() => ({ ok: false as const, erro: "Sem conexão. Tente de novo." }));
  if (r.ok) return r.valor ?? true;
  if (r.erro === "sessao") {
    toast.error("A sessão terminou. Entre com a senha de novo.");
    window.location.reload();
  } else toast.error(r.erro);
  return false;
}

export const botaoPrimario = "botao bg-primary text-card hover:bg-primary-deep";
export const botaoSecundario = "botao border border-primary text-primary hover:bg-surface";
export const chip = (ativo: boolean) =>
  cn(
    "flex min-h-11 shrink-0 items-center rounded-[3px] border px-3.5 text-sm whitespace-nowrap",
    ativo ? "border-primary bg-primary text-card" : "border-line bg-card text-primary-deep",
  );

export function Numero({ valor, rotulo, destaque = false }: { valor: string | number; rotulo: string; destaque?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[3px] border border-surface bg-card px-3.5 py-3">
      <span className={cn("font-serif text-[28px] leading-none", destaque ? "text-gold" : "text-primary")}>{valor}</span>
      <span className="text-[13px] text-primary-deep">{rotulo}</span>
    </div>
  );
}

export function Campo({ id, rotulo, children }: { id: string; rotulo: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={rotuloCampo}>
        {rotulo}
      </label>
      {children}
    </div>
  );
}
