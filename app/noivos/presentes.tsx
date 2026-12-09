"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { campo, rotuloCampo } from "@/components/interno";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { categoriasPresente, type CategoriaPresente, formatarValor, nCotas, totalCotas } from "@/lib/conteudo";
import { lerReais, mostrarReais, type PresenteNoivos, type Recebido } from "@/lib/noivos";
import { conferirValores, MAX_DESTAQUES } from "@/lib/presentes-regras";
import { cn } from "@/lib/utils";
import { conferirPix } from "./acoes";
import {
  apagarPresente,
  criarPresente,
  desfazerPorFora,
  enviarFoto,
  moverDestaque,
  mudarDestaque,
  mudarNaLista,
  registrarPorFora,
  salvarPresente,
  tirarFoto,
} from "./acoes-presentes";
import { botaoPrimario, botaoSecundario, Campo, chip, Numero, rodar } from "./comum";
import { reduzirFoto } from "./reduzir-foto";

/**
 * Aba "Presentes" de /noivos: a lista editável (specs/011) e os presentes recebidos (specs/008 e
 * 009). Com Pix para conferir, abre direto em "Recebidos".
 */
export function AbaPresentes({ recebidos, presentes }: { recebidos: Recebido[]; presentes: PresenteNoivos[] }) {
  const aConferir = recebidos.some((r) => r.conferir);
  const [parte, setParte] = useState<"lista" | "recebidos">(aConferir ? "recebidos" : "lista");
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2">
        <button aria-pressed={parte === "lista"} onClick={() => setParte("lista")} className={cn(chip(parte === "lista"), "justify-center")}>
          Lista
        </button>
        <button aria-pressed={parte === "recebidos"} onClick={() => setParte("recebidos")} className={cn(chip(parte === "recebidos"), "justify-center")}>
          Recebidos{aConferir ? " •" : ""}
        </button>
      </div>
      {parte === "lista" ? <Lista presentes={presentes} /> : <Recebidos recebidos={recebidos} />}
    </div>
  );
}

/* ───────────── Lista editável ───────────── */

/** Linha do valor: "R$ 150", "R$ 500 a cota · 3 de 8 pagas". */
function rotuloValor(p: PresenteNoivos) {
  if (!p.valor) return "sem preço";
  if (!p.cota) return formatarValor(p.valor);
  return `${formatarValor(p.cota)} a cota · ${p.cotasPagas ?? 0} de ${totalCotas(p)} pagas`;
}

function Selo({ children, ouro = false }: { children: React.ReactNode; ouro?: boolean }) {
  return (
    <span className={cn("rounded-[3px] border px-1.5 py-0.5 text-[12px] leading-none", ouro ? "border-gold-line text-gold-text-sm" : "border-line text-primary-deep")}>
      {children}
    </span>
  );
}

function Miniatura({ p }: { p: Pick<PresenteNoivos, "foto" | "nome"> }) {
  return p.foto ? (
    <img src={p.foto} alt="" loading="lazy" className="size-14 flex-none rounded-[3px] bg-surface object-cover" />
  ) : (
    <span aria-hidden="true" className="flex size-14 flex-none items-center justify-center rounded-[3px] bg-surface font-serif text-2xl text-primary-deep italic">
      {p.nome.slice(0, 1)}
    </span>
  );
}

type Filtro = "Todos" | CategoriaPresente | "Fora da lista";

function Lista({ presentes }: { presentes: PresenteNoivos[] }) {
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [editando, setEditando] = useState<PresenteNoivos | "novo" | null>(null);
  const naLista = presentes.filter((p) => p.naLista);
  const fora = presentes.filter((p) => !p.naLista);
  const destaques = naLista.filter((p) => p.destaque != null).sort((a, b) => (a.destaque ?? 0) - (b.destaque ?? 0));
  const visiveis = filtro === "Todos" ? naLista : filtro === "Fora da lista" ? fora : naLista.filter((p) => p.categoria === filtro);
  const grupos = filtro === "Fora da lista" ? [{ titulo: "Fora da lista", itens: visiveis }] : categoriasPresente
    .map((c) => ({ titulo: c as string, itens: visiveis.filter((p) => p.categoria === c) }))
    .filter((g) => g.itens.length);
  // Depois de gravar, o servidor manda a lista nova; o formulário aberto segue o item atualizado.
  const aberto = editando === "novo" ? "novo" : editando && (presentes.find((p) => p.id === editando.id) ?? null);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2.5">
        <Numero valor={naLista.length} rotulo="na lista" />
        <Numero valor={naLista.filter((p) => p.presenteado).length} rotulo="presenteados" destaque />
      </div>
      <button className={botaoPrimario} onClick={() => setEditando("novo")}>
        Novo presente
      </button>

      <Destaques destaques={destaques} />

      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]" aria-label="Filtrar por categoria">
        {(["Todos", ...categoriasPresente, ...(fora.length ? ["Fora da lista" as const] : [])] as Filtro[]).map((f) => (
          <button key={f} aria-pressed={filtro === f} onClick={() => setFiltro(f)} className={chip(filtro === f)}>
            {f}
            {f === "Fora da lista" ? ` (${fora.length})` : ""}
          </button>
        ))}
      </div>

      {grupos.map((g) => (
        <section key={g.titulo} className="flex flex-col gap-2">
          <h2 className="font-serif text-[24px] text-primary italic">{g.titulo}</h2>
          <ul className="flex flex-col gap-2">
            {g.itens.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => setEditando(p)}
                  className={cn("flex w-full items-center gap-3 rounded-[3px] border border-surface bg-card p-2 pr-3 text-left", !p.naLista && "opacity-70")}
                >
                  <Miniatura p={p} />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-[15px] leading-tight text-foreground">{p.nome}</span>
                    <span className="text-[14px] text-gold-text-sm">{rotuloValor(p)}</span>
                    {(p.presenteado || p.destaque != null || !p.naLista) && (
                      <span className="flex flex-wrap gap-1.5">
                        {p.presenteado && <Selo ouro>Presenteado ✓</Selo>}
                        {p.destaque != null && <Selo>Destaque {p.destaque}</Selo>}
                        {!p.naLista && <Selo>Fora da lista</Selo>}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {grupos.length === 0 && <p className="text-[15px] text-primary-deep">Nenhum presente aqui.</p>}

      <Dialog open={!!aberto} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          {aberto && (
            <FormPresente
              key={aberto === "novo" ? "novo" : aberto.id}
              presente={aberto === "novo" ? null : aberto}
              destaques={destaques.length}
              onCriado={() => setEditando(null)}
              onFechar={() => setEditando(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Os destaques da página inicial, na ordem, com ↑ ↓ e tirar. */
function Destaques({ destaques }: { destaques: PresenteNoivos[] }) {
  const [ocupado, setOcupado] = useState(false);
  const fazer = async (acao: Promise<Parameters<typeof rodar>[0] extends Promise<infer R> ? R : never>) => {
    setOcupado(true);
    await rodar(acao);
    setOcupado(false);
  };
  return (
    <section className="flex flex-col gap-2 rounded-[3px] bg-surface p-3.5">
      <h2 className="font-serif text-[22px] text-primary italic">Na página inicial</h2>
      <p className="text-[14px] text-primary-deep">
        {destaques.length
          ? `Aparecem nesta ordem (4 no celular, até ${MAX_DESTAQUES} no computador). O que for presenteado dá lugar ao presente mais em conta.`
          : "Nenhum destaque escolhido: a página inicial mostra os presentes mais em conta. Abra um presente e toque em “Destacar”."}
      </p>
      <ol className="flex flex-col gap-1.5">
        {destaques.map((p, i) => (
          <li key={p.id} className="flex items-center gap-2 rounded-[3px] bg-card py-1 pr-1 pl-3">
            <span className="w-5 text-[14px] text-gold-text-sm">{i + 1}</span>
            <span className={cn("min-w-0 flex-1 truncate text-[15px]", p.presenteado && "text-primary-deep line-through")}>{p.nome}</span>
            <button aria-label={`Subir ${p.nome}`} disabled={ocupado || i === 0} onClick={() => fazer(moverDestaque(p.id, "subir"))} className="size-11 text-primary disabled:opacity-30">
              ↑
            </button>
            <button aria-label={`Descer ${p.nome}`} disabled={ocupado || i === destaques.length - 1} onClick={() => fazer(moverDestaque(p.id, "descer"))} className="size-11 text-primary disabled:opacity-30">
              ↓
            </button>
            <button aria-label={`Tirar ${p.nome} dos destaques`} disabled={ocupado} onClick={() => fazer(mudarDestaque(p.id, false))} className="size-11 text-primary-deep disabled:opacity-30">
              ✕
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FormPresente({
  presente: p,
  destaques,
  onCriado,
  onFechar,
}: {
  presente: PresenteNoivos | null;
  destaques: number;
  onCriado: () => void;
  onFechar: () => void;
}) {
  const [nome, setNome] = useState(p?.nome ?? "");
  const [categoria, setCategoria] = useState<CategoriaPresente>(p?.categoria ?? "Cozinha");
  const [valor, setValor] = useState(mostrarReais(p?.valor ?? 0));
  const [emCotas, setEmCotas] = useState(!!p?.cota);
  const [cota, setCota] = useState(mostrarReais(p?.cota ?? 0));
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [preparando, setPreparando] = useState(false);
  const [gravando, setGravando] = useState(false);
  const arquivo = useRef<HTMLInputElement>(null);
  const t = p?.travas ?? {};

  const centavos = lerReais(valor);
  const centavosCota = emCotas ? lerReais(cota) : 0;
  const previa = emCotas && centavosCota > 0 && centavos % centavosCota === 0 ? `${nCotas(centavos / centavosCota)} de ${formatarValor(centavosCota)}` : "";

  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setPreparando(true);
    try {
      const blob = await reduzirFoto(f);
      if (foto) URL.revokeObjectURL(foto.url);
      setFoto({ blob, url: URL.createObjectURL(blob) });
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não consegui ler esta foto.");
    }
    setPreparando(false);
  }

  async function subirFoto(id: string) {
    if (!foto) return true;
    const dados = new FormData();
    dados.append("arquivo", foto.blob, foto.blob.type === "image/webp" ? "foto.webp" : "foto.jpg");
    return (await rodar(enviarFoto(id, dados))) !== false;
  }

  async function gravar(e: React.FormEvent) {
    e.preventDefault();
    const d = { nome: nome.trim(), categoria, valor: centavos, cota: emCotas ? centavosCota : null };
    if (!d.nome) return toast.error("Dê um nome ao presente.");
    // Mesma conferência do servidor, para avisar antes; quem decide é ele.
    const mudouValor = !p || d.valor !== p.valor || (d.cota ?? null) !== (p.cota ?? null);
    const erro = mudouValor ? conferirValores(p ? { valor: p.valor, cota: p.cota } : null, d, p?.pago ?? 0) : null;
    if (erro) return toast.error(erro);
    setGravando(true);
    if (p) {
      if ((await rodar(salvarPresente(p.id, d))) && (await subirFoto(p.id))) {
        toast.success("Presente salvo. O site atualiza em instantes.");
        setFoto(null);
      }
    } else {
      const r = await rodar(criarPresente(d));
      if (r && typeof r === "object") {
        await subirFoto(r.id);
        toast.success("Presente criado. Já está na lista do site.");
        onCriado();
      }
    }
    setGravando(false);
  }

  async function acao(fazer: Promise<Parameters<typeof rodar>[0] extends Promise<infer R> ? R : never>, ok: string, fechar = false) {
    setGravando(true);
    if (await rodar(fazer)) {
      toast.success(ok);
      if (fechar) onFechar();
    }
    setGravando(false);
  }

  const fotoAtual = foto?.url ?? p?.foto;

  return (
    <form onSubmit={gravar} className="flex flex-col gap-4">
      <DialogTitle className="font-serif text-[28px] font-normal text-primary italic">{p ? "Editar presente" : "Novo presente"}</DialogTitle>
      {p && (p.pago > 0 || !p.naLista) && (
        <p className="rounded-[3px] bg-surface px-3.5 py-3 text-[14px] text-primary-deep">
          {!p.naLista && "Fora da lista: não aparece no site. "}
          {p.pago > 0 && `Já recebeu ${formatarValor(p.pago)}${p.presenteado ? " (presenteado)" : ""}.`}
        </p>
      )}

      <div className="flex items-center gap-3">
        {fotoAtual ? (
          <img src={fotoAtual} alt="" className="size-24 flex-none rounded-[3px] bg-surface object-cover" />
        ) : (
          <span className="flex size-24 flex-none items-center justify-center rounded-[3px] bg-surface px-2 text-center text-[13px] text-primary-deep">sem foto</span>
        )}
        <div className="flex flex-1 flex-col gap-2">
          <input ref={arquivo} type="file" accept="image/*" className="sr-only" onChange={escolher} tabIndex={-1} aria-hidden="true" />
          <button type="button" className={botaoSecundario} disabled={preparando} onClick={() => arquivo.current?.click()}>
            {preparando ? "Preparando…" : fotoAtual ? "Trocar foto" : "Pôr foto"}
          </button>
          {foto ? (
            <button type="button" className="min-h-11 text-sm text-primary-deep" onClick={() => setFoto(null)}>
              Desfazer foto nova
            </button>
          ) : (
            p?.foto && (
              <button type="button" className="min-h-11 text-sm text-primary-deep" disabled={gravando} onClick={() => acao(tirarFoto(p.id), "Foto tirada.")}>
                Tirar foto
              </button>
            )
          )}
        </div>
      </div>
      {foto && <p className="-mt-2 text-[13px] text-primary-deep">A foto nova vai junto quando você tocar em Salvar.</p>}

      <Campo id="presente-nome" rotulo="Nome">
        <input id="presente-nome" className={campo} value={nome} onChange={(e) => setNome(e.target.value)} maxLength={120} placeholder="Ex.: Jogo de panelas inox" />
      </Campo>
      <Campo id="presente-categoria" rotulo="Categoria">
        <select id="presente-categoria" className={campo} value={categoria} onChange={(e) => setCategoria(e.target.value as CategoriaPresente)}>
          {categoriasPresente.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Campo>
      <Campo id="presente-valor" rotulo={emCotas ? "Valor total (R$)" : "Valor (R$)"}>
        <input id="presente-valor" inputMode="decimal" className={cn(campo, "disabled:bg-surface")} value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" disabled={!!t.valor} />
      </Campo>
      {t.valor && <p className="-mt-2 text-[13px] text-primary-deep">{t.valor}</p>}

      <fieldset className="flex flex-col gap-1.5">
        <legend className={cn(rotuloCampo, "mb-1.5")}>Dividir em cotas?</legend>
        <div className="grid grid-cols-2 gap-2">
          {[false, true].map((v) => (
            <button type="button" key={String(v)} aria-pressed={emCotas === v} disabled={!!t.cota} onClick={() => setEmCotas(v)} className={cn(chip(emCotas === v), "justify-center disabled:opacity-60")}>
              {v ? "Em cotas" : "Inteiro"}
            </button>
          ))}
        </div>
      </fieldset>
      {emCotas && (
        <>
          <Campo id="presente-cota" rotulo="Valor de cada cota (R$)">
            <input id="presente-cota" inputMode="decimal" className={cn(campo, "disabled:bg-surface")} value={cota} onChange={(e) => setCota(e.target.value)} placeholder="0,00" disabled={!!t.cota} />
          </Campo>
          <p className="-mt-2 text-[13px] text-primary-deep">
            {t.cota ? `${t.cota} O total pode crescer, em múltiplos da cota.` : previa || "O total precisa ser múltiplo da cota (ex.: R$ 3.000 em 6 cotas de R$ 500)."}
          </p>
        </>
      )}

      <button type="submit" className={botaoPrimario} disabled={gravando || preparando}>
        {gravando ? "Salvando…" : p ? "Salvar" : "Criar presente"}
      </button>

      {p && p.valor > 0 && !p.presenteado && <PorFora p={p} />}

      {p && (
        <div className="flex flex-col gap-2 border-t border-surface pt-4">
          {p.naLista &&
            (p.destaque != null ? (
              <button type="button" className={botaoSecundario} disabled={gravando} onClick={() => acao(mudarDestaque(p.id, false), "Saiu dos destaques.")}>
                Tirar dos destaques da página inicial
              </button>
            ) : (
              <button
                type="button"
                className={botaoSecundario}
                disabled={gravando || destaques >= MAX_DESTAQUES}
                onClick={() => acao(mudarDestaque(p.id, true), "Destacado na página inicial.")}
              >
                {destaques >= MAX_DESTAQUES ? `Destaques cheios (${MAX_DESTAQUES})` : "Destacar na página inicial"}
              </button>
            ))}
          {p.naLista ? (
            <button
              type="button"
              className={botaoSecundario}
              disabled={gravando}
              onClick={() =>
                window.confirm(`Tirar "${p.nome}" da lista? Ele some do site, mas continua aqui e pode voltar.`) &&
                acao(mudarNaLista(p.id, false), "Saiu da lista.", true)
              }
            >
              Tirar da lista
            </button>
          ) : (
            <button type="button" className={botaoSecundario} disabled={gravando} onClick={() => acao(mudarNaLista(p.id, true), "Voltou para a lista.", true)}>
              Voltar para a lista
            </button>
          )}
          {t.apagar ? (
            <p className="text-center text-[13px] text-primary-deep">{t.apagar}</p>
          ) : (
            <button
              type="button"
              className="min-h-11 text-sm text-destructive"
              disabled={gravando}
              onClick={() => window.confirm(`Apagar "${p.nome}" de vez?`) && acao(apagarPresente(p.id), "Presente apagado.", true)}
            >
              Apagar de vez
            </button>
          )}
        </div>
      )}
    </form>
  );
}

/**
 * Pago por fora do site (specs/012): alguém deu o presente sem passar pelo site. Os noivos dizem
 * quem foi (e, nos de cota, quantas cotas) e o item fica "Presenteado".
 */
function PorFora({ p }: { p: PresenteNoivos }) {
  const falta = p.cota ? totalCotas(p) - (p.cotasPagas ?? 0) : 1;
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [cotas, setCotas] = useState(falta);
  const [gravando, setGravando] = useState(false);

  async function registrar() {
    if (!nome.trim()) return toast.error("Dê o nome de quem deu o presente.");
    setGravando(true);
    if (await rodar(registrarPorFora(p.id, { nome: nome.trim(), cotas: p.cota ? cotas : undefined }))) {
      toast.success(p.naLista ? "Marcado como presenteado." : "Marcado como presenteado e de volta à lista.");
      setAberto(false);
    }
    setGravando(false);
  }

  if (!aberto) {
    return (
      <button type="button" className={botaoSecundario} onClick={() => setAberto(true)}>
        Pago por fora do site
      </button>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-[3px] bg-surface p-3.5">
      <p className="text-[14px] text-primary-deep">
        Alguém deu este presente sem passar pelo site? Diga quem foi: ele fica como presenteado e aparece em Recebidos.
        {!p.naLista && " Ele também volta para a lista."}
      </p>
      <Campo id="por-fora-nome" rotulo="Quem deu">
        <input
          id="por-fora-nome"
          className={campo}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), registrar())}
          maxLength={120}
          placeholder="Ex.: Tio João"
          autoFocus
        />
      </Campo>
      {p.cota && (
        <Campo id="por-fora-cotas" rotulo="Quantas cotas">
          <select id="por-fora-cotas" className={campo} value={cotas} onChange={(e) => setCotas(Number(e.target.value))}>
            {Array.from({ length: falta }, (_, i) => falta - i).map((n) => (
              <option key={n} value={n}>
                {nCotas(n)} ({formatarValor(n * p.cota!)}){n === falta ? " · todas as que faltam" : ""}
              </option>
            ))}
          </select>
        </Campo>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={botaoPrimario} disabled={gravando} onClick={registrar}>
          {gravando ? "Salvando…" : "Marcar"}
        </button>
        <button type="button" className={botaoSecundario} disabled={gravando} onClick={() => setAberto(false)}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/* ───────────── Recebidos ───────────── */

/**
 * Presentes pagos (specs/008 e 009): quem deu, quanto e o recadinho. Pix direto chega "a
 * conferir": os noivos olham o extrato e tocam em "Recebi" ou "Não caiu, liberar".
 */
function Recebidos({ recebidos }: { recebidos: Recebido[] }) {
  const [conferindo, setConferindo] = useState<string | null>(null);
  // "Desistiu" fica na lista (o Pix pode ter caído), mas não entra na conta.
  const pagos = recebidos.filter((r) => !r.desistiu);
  const total = pagos.reduce((s, r) => s + r.valor, 0);
  const aConferir = pagos.filter((r) => r.conferir).length;

  async function conferir(r: Recebido, recebido: boolean) {
    const pergunta = r.desistiu
      ? `Tirar o Pix desistido de ${r.nome} do painel?`
      : `Liberar "${r.presente}"? O Pix de ${r.nome} sai da lista e o presente volta a ficar disponível.`;
    if (!recebido && !window.confirm(pergunta)) return;
    setConferindo(r.id);
    if (await rodar(conferirPix(r.id, recebido))) toast.success(recebido ? "Pix conferido." : "Presente liberado.");
    setConferindo(null);
  }

  async function desfazer(r: Recebido) {
    if (!window.confirm(`Desfazer "${r.presente}" pago por fora por ${r.nome}? O presente volta a ficar disponível.`)) return;
    setConferindo(r.id);
    if (await rodar(desfazerPorFora(r.id))) toast.success("Desfeito. O presente está disponível de novo.");
    setConferindo(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5">
        <Numero valor={formatarValor(total)} rotulo="arrecadado" destaque />
        <Numero valor={pagos.length} rotulo={pagos.length === 1 ? "presente" : "presentes"} />
      </div>
      {aConferir > 0 && (
        <p className="rounded-[3px] bg-surface px-3.5 py-3 text-[14px] text-primary-deep">
          {aConferir === 1 ? "1 Pix para conferir" : `${aConferir} Pix para conferir`} no extrato. Procure pelo nome e pelo
          valor (alguns bancos mostram também o código).
        </p>
      )}
      {recebidos.length === 0 && (
        <p className="text-[15px] text-primary-deep">
          Nenhum presente ainda. Quando um convidado pagar por Pix ou cartão, ele aparece aqui com o recadinho. O que for
          pago por fora do site, marque no próprio presente da Lista.
        </p>
      )}
      <ul className="flex flex-col gap-2.5">
        {recebidos.map((r) => (
          <li key={r.id} className="flex flex-col gap-1.5 rounded-[3px] border border-surface bg-card px-3.5 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-serif text-xl text-primary">{r.presente}</span>
              <span className="whitespace-nowrap text-gold">{formatarValor(r.valor)}</span>
            </div>
            <p className="text-[14px] text-primary-deep">
              {r.nome} · {new Date(r.pagoEm).toLocaleDateString("pt-BR")} ·{" "}
              {r.forma === "cartao" ? "cartão" : r.forma === "fora" ? "por fora do site" : `Pix ${r.codigo}`}
              {r.forma === "pix" && !r.conferir && <span className="text-gold-text-sm"> · conferido ✓</span>}
            </p>
            {r.desistiu && (
              <p className="text-[14px] text-primary-deep">
                Desistiu do Pix e o presente voltou para a lista. Se o dinheiro caiu mesmo assim, toque em Recebi.
              </p>
            )}
            {r.recado && <p className="font-serif text-lg whitespace-pre-line text-primary-deep italic">“{r.recado}”</p>}
            {r.forma === "fora" && (
              <button disabled={conferindo === r.id} onClick={() => desfazer(r)} className="min-h-11 self-start text-sm text-primary-deep disabled:opacity-70">
                Desfazer
              </button>
            )}
            {r.conferir && (
              <div className="mt-1 grid grid-cols-2 gap-2">
                <button disabled={conferindo === r.id} onClick={() => conferir(r, true)} className={cn(botaoPrimario, "disabled:opacity-70")}>
                  Recebi
                </button>
                <button disabled={conferindo === r.id} onClick={() => conferir(r, false)} className={cn(botaoSecundario, "disabled:opacity-70")}>
                  {r.desistiu ? "Tirar" : "Não caiu"}
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
