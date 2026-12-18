"use client";

import { useState, useTransition } from "react";
import { campo, rotuloCampo } from "@/components/interno";
import { formatarValor, nCotas } from "@/lib/conteudo";
import { MAX_NOME, MAX_RECADO } from "@/lib/presentes-regras";
import { iniciarPagamento, iniciarPix, type ResultadoPix } from "../acoes";
import { PainelPix } from "./pix";

type Livre = { sugestoes: number[]; minimo: number; maximo: number };
/** Presente com cota (specs/010): valor de cada cota (centavos) e quantas ainda faltam. */
type Cotas = { valor: number; faltam: number };

/** Só dígitos e uma vírgula: "150", "150,50". Devolve centavos (ou NaN). */
function lerReais(texto: string) {
  const limpo = texto.replace(/[^\d,]/g, "").replace(",", ".");
  return limpo ? Math.round(Number(limpo) * 100) : NaN;
}

export function FormPresente({ id, livre, cotas }: { id: string; livre?: Livre; cotas?: Cotas }) {
  const [nome, setNome] = useState("");
  const [recado, setRecado] = useState("");
  const [valorTexto, setValorTexto] = useState("");
  const [erroValor, setErroValor] = useState("");
  const [erro, setErro] = useState("");
  const [indo, comecar] = useTransition();
  const [forma, setForma] = useState<"pix" | "cartao">("pix");
  const [pixGerado, setPixGerado] = useState<Extract<ResultadoPix, { ok: true }> | null>(null);
  const [quantas, setQuantas] = useState(1);

  const centavos = lerReais(valorTexto);

  const valorOk = !!livre && centavos >= livre.minimo * 100 && centavos <= livre.maximo * 100;

  function continuar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const escolha = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "cartao" ? "cartao" : "pix";
    setForma(escolha);
    setErro("");
    if (livre && !valorOk) {
      setErroValor(
        centavos > livre.maximo * 100
          ? `Para valores acima de ${formatarValor(livre.maximo * 100)}, fale direto com os noivos.`
          : `Escolha um valor a partir de ${formatarValor(livre.minimo * 100)}.`,
      );
      document.getElementById("g-valor")?.focus();
      return;
    }
    // O preço é decidido no servidor; daqui sai só a escolha. Cartão no MP; Pix direto para os noivos.
    const entrada = { presenteId: id, nome, recado, valor: livre ? centavos : undefined, cotas: cotas ? quantas : undefined };
    const semConexao = () => ({ ok: false as const, erro: "Sem conexão. Tente de novo." });
    comecar(async () => {
      if (escolha === "pix") {
        const r = await iniciarPix(entrada).catch(semConexao);
        if (r.ok) {
          // O presente já conta como dado: a lista se atualiza agora (ver a rota).
          fetch("/api/presentes/atualizar/", { method: "POST", body: JSON.stringify({ ref: r.ref }), keepalive: true }).catch(() => undefined);
          setPixGerado(r);
          window.scrollTo({ top: 0 });
        } else setErro(r.erro);
        return;
      }
      const r = await iniciarPagamento(entrada).catch(semConexao);
      if (r.ok) window.location.assign(r.url);
      else setErro(r.erro);
    });
  }

  if (pixGerado) return <PainelPix pix={pixGerado} voltar={() => setPixGerado(null)} />;

  return (
    <form onSubmit={continuar} className="flex flex-1 flex-col gap-5">
      {livre && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className={`${rotuloCampo} mb-2`}>Quanto você quer mandar?</legend>
          <div className="grid grid-cols-4 gap-2">
            {livre.sugestoes.map((r) => {
              const ativo = centavos === r * 100;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={ativo}
                  aria-label={formatarValor(r * 100)}
                  onClick={() => {
                    setValorTexto(String(r));
                    setErroValor("");
                  }}
                  className={`h-12 rounded-[3px] border font-serif text-xl lining-nums transition-colors ${
                    ativo ? "border-primary bg-primary text-card" : "border-line bg-card text-primary hover:border-primary"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
          <label htmlFor="g-valor" className="sr-only">
            Outro valor, em reais
          </label>
          <div className="relative">
            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-primary-deep">
              R$
            </span>
            <input
              id="g-valor"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Outro valor"
              value={valorTexto}
              onChange={(e) => {
                setValorTexto(e.target.value);
                setErroValor("");
              }}
              aria-invalid={!!erroValor}
              aria-describedby={erroValor ? "g-valor-erro" : undefined}
              className={`${campo} pl-11`}
            />
          </div>
          {erroValor && (
            <p id="g-valor-erro" role="alert" className="text-[13px] text-destructive">
              {erroValor}
            </p>
          )}
        </fieldset>
      )}
      {cotas && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className={`${rotuloCampo} mb-2`}>Quantas cotas?</legend>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Uma cota a menos"
              disabled={quantas <= 1}
              onClick={() => setQuantas((n) => Math.max(1, n - 1))}
              className="size-12 shrink-0 rounded-[3px] border border-line bg-card font-serif text-2xl text-primary transition-colors hover:border-primary disabled:opacity-40"
            >
              −
            </button>
            <output aria-live="polite" className="flex flex-1 flex-col items-center leading-tight">
              <span className="text-[15px] text-foreground">{nCotas(quantas)}</span>
              <span className="font-serif text-2xl text-gold lining-nums">{formatarValor(quantas * cotas.valor)}</span>
            </output>
            <button
              type="button"
              aria-label="Uma cota a mais"
              disabled={quantas >= cotas.faltam}
              onClick={() => setQuantas((n) => Math.min(cotas.faltam, n + 1))}
              className="size-12 shrink-0 rounded-[3px] border border-line bg-card font-serif text-2xl text-primary transition-colors hover:border-primary disabled:opacity-40"
            >
              +
            </button>
          </div>
        </fieldset>
      )}
      <div className="flex flex-col gap-2">
        <label htmlFor="g-nome" className={rotuloCampo}>
          Seu nome
        </label>
        <input id="g-nome" required autoComplete="name" maxLength={MAX_NOME} value={nome} onChange={(e) => setNome(e.target.value)} className={campo} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="g-msg" className={rotuloCampo}>
          Recadinho para os noivos (opcional)
        </label>
        <textarea
          id="g-msg"
          rows={3}
          maxLength={MAX_RECADO}
          value={recado}
          onChange={(e) => setRecado(e.target.value)}
          className={`${campo} h-auto py-3 leading-normal`}
        />
      </div>
      <div className="mt-auto flex flex-col gap-2.5">
        {erro && (
          <p role="alert" className="text-center text-[13px] text-destructive">
            {erro}
          </p>
        )}
        <button
          type="submit"
          value="pix"
          disabled={indo}
          className="botao w-full bg-primary text-card hover:bg-primary-deep disabled:opacity-70"
        >
          {indo && forma === "pix" ? "Gerando o Pix…" : valorOk ? `Mandar ${formatarValor(centavos)} por Pix` : cotas ? `Mandar ${formatarValor(quantas * cotas.valor)} por Pix` : "Pagar com Pix"}
        </button>
        <button
          type="submit"
          value="cartao"
          disabled={indo}
          className="botao w-full border border-primary text-primary hover:bg-surface disabled:opacity-70"
        >
          {indo && forma === "cartao" ? "Abrindo o pagamento…" : "Pagar com cartão"}
        </button>
        <p className="text-center text-[13px] text-primary-deep">
          O Pix vai direto para a gente. No cartão, você paga no Mercado Pago, em ambiente seguro, e volta para cá.
        </p>
      </div>
    </form>
  );
}
