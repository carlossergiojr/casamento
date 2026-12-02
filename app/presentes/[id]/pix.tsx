"use client";

import { useMemo, useState, useTransition } from "react";
import QRCode from "qrcode";
import { formatarValor, pix } from "@/lib/conteudo";
import { desistirPix, informarPix, type ResultadoPix } from "../acoes";

type Props = { pix: Extract<ResultadoPix, { ok: true }>; voltar: () => void };

/** Desenha o QR como um único caminho SVG, na cor do texto (o fundo é o cartão claro). */
function QrPix({ codigo }: { codigo: string }) {
  const { tamanho, caminho } = useMemo(() => {
    const { size, data } = QRCode.create(codigo, { errorCorrectionLevel: "M" }).modules;
    let d = "";
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[y * size + x]) d += `M${x} ${y}h1v1h-1z`;
    return { tamanho: size, caminho: d };
  }, [codigo]);
  return (
    <svg
      role="img"
      aria-label="QR Code do Pix"
      viewBox={`-4 -4 ${tamanho + 8} ${tamanho + 8}`}
      className="h-auto w-full max-w-[220px] text-primary-deep"
      shapeRendering="crispEdges"
    >
      <path d={caminho} fill="currentColor" />
    </svg>
  );
}

/**
 * Pix direto para os noivos (specs/009): "copia e cola" (o comum no celular) e o QR (para quem
 * abriu o site no computador). O site não vê o Pix: o presente já foi marcado ao gerar o código,
 * o "Já paguei" só leva ao obrigado, e os noivos conferem no extrato. "Desisti" devolve o
 * presente à lista (na primeira hora), mas o registro segue no painel dos noivos.
 */
export function PainelPix({ pix: gerado, voltar }: Props) {
  const [copiado, setCopiado] = useState(false);
  const [erro, setErro] = useState("");
  const [indo, comecar] = useTransition();

  async function copiar() {
    try {
      await navigator.clipboard.writeText(gerado.codigo);
      setCopiado(true);
    } catch {
      // Sem permissão de área de transferência: seleciona o texto para copiar à mão.
      const texto = document.getElementById("pix-codigo");
      if (texto) window.getSelection()?.selectAllChildren(texto);
    }
  }

  function paguei() {
    setErro("");
    comecar(async () => {
      const r = await informarPix(gerado.ref).catch(() => ({ ok: false as const, erro: "Sem conexão. Tente de novo." }));
      if (r.ok) window.location.assign(r.url);
      else setErro(r.erro);
    });
  }

  function desistir() {
    if (!window.confirm("Desistir deste Pix? O presente volta para a lista. Se você já pagou, toque em Cancelar e depois em \"Já paguei\".")) return;
    setErro("");
    comecar(async () => {
      const r = await desistirPix(gerado.ref).catch(() => ({ ok: false }));
      if (r.ok) voltar();
      else setErro("Não deu para desistir por aqui. Fale com os noivos.");
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="sobretitulo">Pix · {formatarValor(gerado.centavos)}</p>
        <p className="text-[15px] text-primary-deep">
          Copie o código, abra o app do seu banco e escolha <strong className="font-semibold">Pix copia e cola</strong>. O
          Pix vai para <span className="text-primary">{pix.titular}</span>.
        </p>
      </div>

      <button type="button" onClick={copiar} className="botao w-full border border-primary text-primary hover:bg-surface">
        {copiado ? "Código copiado ✓" : "Copiar código Pix"}
      </button>

      {/* Texto e não campo: campo com fonte menor que 16px dá zoom no iPhone. */}
      <p
        id="pix-codigo"
        aria-label="Código Pix copia e cola"
        className="rounded-[3px] border border-line bg-surface px-3 py-2.5 font-mono text-[13px] leading-snug break-all text-primary-deep select-all"
      >
        {gerado.codigo}
      </p>

      <div className="flex flex-col items-center gap-2 rounded-[3px] border border-line bg-card p-5">
        <QrPix codigo={gerado.codigo} />
        <p className="text-center text-[13px] text-primary-deep">Ou leia o QR com o app do banco · código {gerado.txid}</p>
      </div>

      <div className="mt-auto flex flex-col gap-2.5">
        {erro && (
          <p role="alert" className="text-center text-[13px] text-destructive">
            {erro}
          </p>
        )}
        <button
          type="button"
          onClick={paguei}
          disabled={indo}
          className="botao w-full bg-primary text-card hover:bg-primary-deep disabled:opacity-70"
        >
          {indo ? "Um instante…" : "Já paguei"}
        </button>
        <button
          type="button"
          onClick={desistir}
          disabled={indo}
          className="flex min-h-11 items-center justify-center text-sm text-primary-deep underline decoration-gold-line underline-offset-4"
        >
          Desisti, não vou pagar
        </button>
      </div>
    </div>
  );
}
