import Link from "next/link";
import { avisoPresentesEmBreve, casamento, presentesAbertos } from "@/lib/conteudo";
import { lerLista } from "@/lib/presentes-servidor";
import { CotaLivre, DestaquesPresentes, EtiquetasEmBreve } from "./presentes";
import { Revelar } from "./revelar";

const TITULO = "font-serif text-[40px] leading-[1.1] text-primary italic";

export async function ListaPresentes() {
  // Sem banco, sem etiquetas: fica o texto, o botão e a cota livre (specs/011).
  const lista = (await lerLista()) ?? [];
  if (!presentesAbertos) {
    return (
      <section id="presentes" className="flex flex-col gap-6 px-5 pt-10 pb-16">
        <Revelar className="flex flex-col items-center gap-2.5 px-2 text-center">
          <h2 className={TITULO}>Lista de presentes</h2>
          <p className="text-[15px] text-primary-deep">{avisoPresentesEmBreve}</p>
        </Revelar>
        <EtiquetasEmBreve lista={lista} />
      </section>
    );
  }
  return (
    <section id="presentes" className="flex flex-col gap-6 px-5 pt-10 pb-16">
      <Revelar className="flex flex-col items-center gap-2.5 px-2 text-center">
        <h2 className={TITULO}>Lista de presentes</h2>
        <p className="text-[15px] text-primary-deep">
          Escolha um presente e pague por Pix ou cartão, pelo Mercado Pago: a gente compra o item. Dá
          para deixar um recadinho junto.
        </p>
      </Revelar>
      {lista.length > 0 && <DestaquesPresentes lista={lista} />}
      <Link href="/presentes/" className="botao border border-primary text-primary hover:bg-primary hover:text-card">
        Ver a lista de presentes
      </Link>
      <CotaLivre />
    </section>
  );
}

export function Rodape() {
  return (
    <footer className="flex flex-col">
      <div className="toile h-40 border-t border-gold-line" />
      <div className="flex flex-col items-center gap-2 px-7 pt-9 pb-12 text-center">
        <p className="font-serif text-[40px] font-light text-primary">
          {casamento.monograma.a} <span className="text-gold italic">&amp;</span>{" "}
          {casamento.monograma.b}
        </p>
        <p className="text-xs tracking-[0.28em] text-primary-deep uppercase">
          {casamento.dataCurta} · {casamento.hashtag}
        </p>
      </div>
    </footer>
  );
}
