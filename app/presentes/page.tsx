import type { Metadata } from "next";
import { TelaInterna, tituloInterno } from "@/components/interno";
import { CotaLivre, EtiquetasEmBreve, ListaCompletaPresentes } from "@/components/site/presentes";
import { avisoPresentesEmBreve, presentesAbertos } from "@/lib/conteudo";
import { lerLista } from "@/lib/presentes-servidor";

export const metadata: Metadata = { title: "Lista de presentes" };

/** Lista completa (na página inicial ficam só os destaques). */
export default async function PaginaPresentes() {
  const lista = await lerLista();
  if (!presentesAbertos) {
    return (
      <TelaInterna voltar="/#presentes" rotuloVoltar="Início">
        <main className="flex flex-1 flex-col gap-5 px-5 pt-8 pb-12">
          <div className="flex flex-col gap-2.5 px-1">
            <h1 className={tituloInterno}>Lista de presentes</h1>
            <p className="text-[15px] text-primary-deep">{avisoPresentesEmBreve}</p>
          </div>
          <EtiquetasEmBreve lista={lista ?? []} />
        </main>
      </TelaInterna>
    );
  }
  return (
    <TelaInterna voltar="/#presentes" rotuloVoltar="Início">
      <main className="flex flex-1 flex-col gap-5 px-5 pt-8 pb-12">
        <div className="flex flex-col gap-2.5 px-1">
          <h1 className={tituloInterno}>Lista de presentes</h1>
          <p className="text-[15px] text-primary-deep">
            Escolha um presente da lista ou, se preferir, mande um Pix no valor que quiser para a nossa
            lua de mel. Dá para deixar um recadinho junto.
          </p>
        </div>
        <CotaLivre />
        {lista ? (
          <ListaCompletaPresentes lista={lista} />
        ) : (
          <p className="px-1 text-[15px] text-primary-deep">A lista volta em instantes. Atualize a página daqui a pouco.</p>
        )}
      </main>
    </TelaInterna>
  );
}
