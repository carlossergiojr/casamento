"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useState } from "react";
import {
  categoriasPresente,
  destaquesPresente,
  formatarValor,
  nCotas,
  presentes,
  type CategoriaPresente,
  presenteLivre,
  publico,
  type Presente,
  totalCotas,
} from "@/lib/conteudo";
import { FormaEtiqueta } from "./etiqueta";
import { IconePresente } from "./icones-presente";
import { Revelar } from "./revelar";

/** Marca como presenteado o que já foi pago e as cotas pagas (lidos do banco no servidor, specs/008 e 010). */
const comPagos = (lista: Presente[], pagos: string[], cotasPagas: Record<string, number> = {}) =>
  lista.map((p) => ({ ...p, presenteado: p.presenteado || pagos.includes(p.id), cotasPagas: cotasPagas[p.id] ?? 0 }));

/** Grade de etiquetas: duas colunas no celular, três a partir do tablet. Espaço vertical para o fio. */
const GRADE = "grid grid-cols-2 gap-x-3.5 gap-y-7 pt-3 md:grid-cols-3";

/**
 * Prévia da página inicial: os destaques ainda livres, como etiquetas. Sempre o mesmo tanto: o que
 * já foi dado dá lugar ao presente livre mais em conta da lista (sem cota, que é item caro).
 */
export function DestaquesPresentes({ presenteados }: { presenteados: string[] }) {
  const livre = (p: Presente | undefined): p is Presente => !!p && !p.presenteado && !presenteados.includes(p.id);
  const escolhidos = destaquesPresente.map((id) => presentes.find((p) => p.id === id)).filter(livre);
  const reservas = presentes
    .filter((p) => livre(p) && !p.cota && !destaquesPresente.includes(p.id))
    .sort((a, b) => a.valor - b.valor);
  const destaques = [...escolhidos, ...reservas].slice(0, destaquesPresente.length);
  return (
    <Revelar>
      <ul className={GRADE}>
        {/* Quatro no celular (a página já é longa; o botão abaixo leva à lista toda), seis a partir do tablet. */}
        {destaques.map((p, i) => (
          <li key={p.id} className={i < 4 ? "flex" : "hidden md:flex"}>
            <EtiquetaPresente presente={p} indice={i} />
          </li>
        ))}
      </ul>
    </Revelar>
  );
}

/**
 * Lista ainda fechada (`presentesAbertos`): o mesmo varal, com etiquetas em branco — só o desenho
 * de traço e "em breve", sem nome, preço nem link. Quatro no celular, seis a partir do tablet.
 */
export function EtiquetasEmBreve() {
  const itens = destaquesPresente
    .map((id) => presentes.find((p) => p.id === id))
    .filter((p): p is Presente => !!p);
  return (
    <Revelar>
      <ul className={GRADE} aria-hidden="true">
        {itens.map((p, i) => (
          <li key={p.id} className={i < 4 ? "flex" : "hidden md:flex"}>
            <EtiquetaPresente presente={p} indice={i} emBreve />
          </li>
        ))}
      </ul>
    </Revelar>
  );
}

/**
 * Um presente como etiqueta de papel, levemente torta como as polaroids, pendurada pelo fio:
 * fica parada (o balanço atrapalhava a leitura da lista) e endireita no toque. Sem foto, entra o
 * desenho de traço do item. A etiqueta inteira é o link (em branco, `emBreve`, não é link nem endireita).
 */
function EtiquetaPresente({ presente: p, indice, emBreve = false }: { presente: Presente; indice: number; emBreve?: boolean }) {
  // Pares de colunas alternam o giro: −, +, +, − … (as vizinhas nunca pendem para o mesmo lado).
  const giro = indice % 4 === 0 || indice % 4 === 3 ? -1.6 : 1.4;

  const parado = p.presenteado || emBreve;

  const conteudo = emBreve ? (
    <>
      <FormaEtiqueta />
      <IconePresente presente={p} className="mb-1.5 size-10 text-line" />
      <span className="mt-auto pt-0.5 font-serif text-2xl leading-[1.1] text-gold italic">em breve</span>
    </>
  ) : (
    <>
      <FormaEtiqueta />
      {p.foto ? (
        <span className="relative mb-1.5 aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-surface">
          <Image src={p.foto} alt="" fill sizes="(max-width: 768px) 40vw, 180px" className={`object-cover ${p.presenteado ? "grayscale-[40%]" : ""}`} />
        </span>
      ) : (
        <IconePresente presente={p} className="mb-1.5 size-10 text-marinho" />
      )}
      <span className="text-sm leading-[1.3] text-foreground">{p.nome}</span>
      <span className="mt-auto pt-0.5">
        {p.presenteado ? (
          <span className="text-[13px] font-semibold text-gold-text-sm">Presenteado ✓</span>
        ) : p.cota ? (
          // Com cota (specs/010): o preço da cota e quantas faltam.
          <span className="flex flex-col items-center">
            <span className="font-serif text-2xl leading-[1.1] text-gold lining-nums">
              {formatarValor(p.cota)} <span className="font-sans text-[13px] text-primary-deep">a cota</span>
            </span>
            <span className="text-[13px] text-primary-deep">
              faltam {totalCotas(p) - (p.cotasPagas ?? 0)} de {totalCotas(p)}
            </span>
          </span>
        ) : (
          <span className="font-serif text-2xl leading-[1.1] text-gold lining-nums">{formatarValor(p.valor)}</span>
        )}
      </span>
    </>
  );
  const classe = "relative isolate flex size-full flex-col items-center gap-1 px-2.5 pt-[34px] pb-4 text-center";
  return (
    // Gira a partir do furo, onde o fio segura a etiqueta.
    <motion.div
      tabIndex={-1}
      className="flex w-full"
      style={{ originX: 0.5, originY: 0 }}
      initial={{ rotate: giro }}
      animate={{ rotate: giro }}
      transition={{ duration: 0.6 }}
      whileHover={parado ? undefined : { rotate: 0, transition: { duration: 0.3 } }}
      whileTap={parado ? undefined : { rotate: 0, transition: { duration: 0.2 } }}
    >
      {emBreve ? (
        <div className={classe}>{conteudo}</div>
      ) : p.presenteado ? (
        <div className={`${classe} opacity-70`}>{conteudo}</div>
      ) : (
        <Link
          href={`/presentes/${p.id}/`}
          aria-label={
            p.cota
              ? `${p.nome}, ${formatarValor(p.cota)} a cota, faltam ${nCotas(totalCotas(p) - (p.cotasPagas ?? 0))} de ${totalCotas(p)}. Presentear`
              : `${p.nome}, ${formatarValor(p.valor)}. Presentear`
          }
          className={`${classe} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary`}
        >
          {conteudo}
        </Link>
      )}
    </motion.div>
  );
}

/** Cota de valor livre (lua de mel): uma etiqueta deitada, para quem prefere não escolher um objeto. */
export function CotaLivre() {
  return (
    <Link
      href={`/presentes/${presenteLivre.id}/`}
      className="group relative isolate flex items-center gap-3.5 py-[18px] pr-[18px] pl-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <FormaEtiqueta deitada />
      <img src={publico("/estampa/spot-bird.png")} alt="" aria-hidden="true" loading="lazy" className="h-auto w-[52px] flex-none -scale-x-100" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-serif text-2xl leading-tight text-primary italic">{presenteLivre.nome}</span>
        <span className="text-[13px] text-primary-deep">Você escolhe o valor.</span>
      </span>
      <Seta />
    </Link>
  );
}

function Seta() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" className="flex-none text-primary-deep">
      <path d="M7 3 L13 9 L7 15" />
    </svg>
  );
}

type Filtro = "Todos" | CategoriaPresente;

/**
 * Ordem sugerida (pedido da noiva, 29/11/2026): começa pelos caros e vai descendo, com um caro ao
 * lado de um barato e um vale de brincadeira a cada dois objetos: caro, barato, vale, caro, barato…
 * Os vales também alternam do mais caro para o mais barato. Sobrando de um lado, segue só ele.
 */
function vitrine(lista: Presente[]): Presente[] {
  const alternar = (itens: Presente[]) => {
    const porValor = [...itens].sort((a, b) => b.valor - a.valor);
    const saida: Presente[] = [];
    while (porValor.length) {
      saida.push(porValor.shift()!);
      if (porValor.length) saida.push(porValor.pop()!);
    }
    return saida;
  };
  const objetos = alternar(lista.filter((p) => p.categoria !== "Mimos e vales"));
  const vales = alternar(lista.filter((p) => p.categoria === "Mimos e vales"));
  const saida: Presente[] = [];
  while (objetos.length || vales.length) {
    saida.push(...objetos.splice(0, 2));
    if (vales.length) saida.push(vales.shift()!);
  }
  return saida;
}

type Ordem = "sugerida" | "menor" | "maior";
const filtros: Filtro[] = ["Todos", ...categoriasPresente];

/** Página /presentes: filtro por categoria, ordem sugerida ou por preço e as etiquetas em grade. */
export function ListaCompletaPresentes({ presenteados, cotasPagas }: { presenteados: string[]; cotasPagas: Record<string, number> }) {
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [ordem, setOrdem] = useState<Ordem>("sugerida");

  const todos = comPagos(presentes, presenteados, cotasPagas);
  const filtrados = filtro === "Todos" ? todos : todos.filter((p) => p.categoria === filtro);
  // Já presenteados sempre no fim; o resto na ordem escolhida.
  const livres = filtrados.filter((p) => !p.presenteado);
  const presenteadosVisiveis = filtrados.filter((p) => p.presenteado);
  const ordenados =
    ordem === "sugerida" ? vitrine(livres) : [...livres].sort((a, b) => (ordem === "maior" ? b.valor - a.valor : a.valor - b.valor));

  // Na sugerida, os já presenteados ganham um subtítulo próprio; nas por preço, uma grade só.
  const grupos: { titulo?: string; itens: Presente[] }[] =
    ordem === "sugerida"
      ? [{ itens: ordenados }, ...(presenteadosVisiveis.length ? [{ titulo: "Já presenteados", itens: presenteadosVisiveis }] : [])]
      : [{ itens: [...ordenados, ...presenteadosVisiveis] }];

  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]" aria-label="Filtrar presentes por categoria">
        {filtros.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filtro === f}
            onClick={() => setFiltro(f)}
            className={`min-h-11 shrink-0 rounded-[3px] border px-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
              filtro === f ? "border-primary bg-primary text-card" : "border-line bg-card text-primary"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Sem contador: os convidados não precisam saber quantos presentes há na lista. */}
      <div className="flex items-center justify-end gap-3">
        <label className="flex items-center gap-2 text-[13px] text-primary-deep">
          Ordenar
          <select
            value={ordem}
            onChange={(e) => setOrdem(e.target.value as Ordem)}
            className="h-11 rounded-[3px] border border-line bg-card px-2.5 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <option value="sugerida">Sugerida</option>
            <option value="menor">Menor preço</option>
            <option value="maior">Maior preço</option>
          </select>
        </label>
      </div>

      {grupos.map((g, gi) => (
        <section key={g.titulo ?? gi} className="flex flex-col gap-1 pt-2">
          {g.titulo && <h2 className="font-serif text-[26px] text-primary italic">{g.titulo}</h2>}
          <ul className={GRADE}>
            {g.itens.map((p, i) => (
              <li key={p.id} className="flex">
                <EtiquetaPresente presente={p} indice={i} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
