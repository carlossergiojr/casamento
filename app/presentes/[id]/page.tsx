import { notFound, redirect } from "next/navigation";
import { TelaInterna } from "@/components/interno";
import { FotoPresente } from "@/components/site/foto-presente";
import { formatarValor, idsPresentes, nCotas, presenteLivre, presentes, presentesAbertos, publico, totalCotas } from "@/lib/conteudo";
import { lerSituacao } from "@/lib/mercado-pago";
import { FormPresente } from "./form-presente";

export function generateStaticParams() {
  return idsPresentes();
}

export async function generateMetadata({ params }: PageProps<"/presentes/[id]">) {
  const { id } = await params;
  const nome = id === presenteLivre.id ? presenteLivre.nome : presentes.find((x) => x.id === id)?.nome;
  return { title: nome ? `${nome} · Lista de presentes` : "Lista de presentes" };
}

export default async function DetalhePresente({ params }: PageProps<"/presentes/[id]">) {
  const { id } = await params;
  // Lista fechada: quem chega por link cai no "em breve".
  if (!presentesAbertos) redirect("/presentes/");

  // Cota livre: o convidado escolhe o valor (specs/007).
  if (id === presenteLivre.id) {
    return (
      <TelaInterna voltar="/presentes/" rotuloVoltar="Presentes" semFaixa>
        <div className="relative flex h-[200px] items-center justify-center bg-surface">
          <img src={publico("/estampa/spot-bird.png")} alt="" aria-hidden="true" className="h-auto w-[120px] -scale-x-100" />
        </div>
        <main className="flex flex-1 flex-col gap-5 px-6 pt-7 pb-9">
          <div className="flex flex-col gap-2">
            <h1 className="font-serif text-[34px] leading-[1.15] text-primary italic">{presenteLivre.nome}</h1>
            <p className="text-[15px] text-primary-deep">{presenteLivre.texto}</p>
          </div>
          <FormPresente id={presenteLivre.id} livre={{ sugestoes: presenteLivre.sugestoes, minimo: presenteLivre.minimo, maximo: presenteLivre.maximo }} />
        </main>
      </TelaInterna>
    );
  }

  const presente = presentes.find((p) => p.id === id);
  // Já pago: a página vira 404 (o webhook revalida, specs/008).
  const { presenteados, cotasPagas } = await lerSituacao();
  if (!presente || presente.presenteado || presenteados.includes(presente.id)) notFound();
  // Com cota (specs/010): o convidado escolhe quantas, até as que faltam.
  const total = totalCotas(presente);
  const faltam = total - (cotasPagas[presente.id] ?? 0);

  return (
    <TelaInterna voltar="/presentes/" rotuloVoltar="Presentes" semFaixa>
      <div className="relative h-[280px] bg-surface">
        <FotoPresente presente={presente} priority sizes="(max-width: 640px) 100vw, 640px" />
      </div>
      <main className="flex flex-1 flex-col gap-5 px-6 pt-7 pb-9">
        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-[34px] leading-[1.15] text-primary italic">{presente.nome}</h1>
          {presente.cota ? (
            <>
              <span className="font-serif text-[30px] text-gold lining-nums">
                {formatarValor(presente.cota)} <span className="font-sans text-[15px] text-primary-deep not-italic">a cota</span>
              </span>
              <span className="text-[15px] text-primary-deep">
                {formatarValor(presente.valor)} em {nCotas(total)}
                {faltam < total ? ` · faltam ${faltam}` : ""}. Dê quantas quiser.
              </span>
            </>
          ) : (
            <span className="font-serif text-[30px] text-gold lining-nums">{formatarValor(presente.valor)}</span>
          )}
        </div>
        <FormPresente id={presente.id} cotas={presente.cota ? { valor: presente.cota, faltam } : undefined} />
      </main>
    </TelaInterna>
  );
}
