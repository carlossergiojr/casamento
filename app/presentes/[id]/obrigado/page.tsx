import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { TelaSucesso } from "@/components/interno";
import { formatarValor, presenteLivre } from "@/lib/conteudo";
import { acharPresente, nomeComCotas } from "@/lib/presentes-servidor";
import { db, schema } from "@/lib/db";
import { STATUS_PAGOS, sincronizarPagamento } from "@/lib/mercado-pago";
import { Obrigado, type Estado } from "./obrigado";

export const metadata = { title: "Muito obrigado! · V & C", robots: { index: false } };

const PENDENTES = new Set(["criado", "pending", "in_process", "authorized", "in_mediation"]);

/**
 * Volta do checkout do Mercado Pago (specs/008) e do "Já paguei" do Pix (specs/009): `ref` é o
 * nosso id do pagamento. Com `payment_id`, confere o status direto na API antes de mostrar (sem
 * esperar o webhook).
 */
export default async function PaginaObrigado({ params, searchParams }: PageProps<"/presentes/[id]/obrigado">) {
  const { id } = await params;
  const busca = await searchParams;
  // Vale também para presente que saiu da lista depois do pagamento.
  const presente = id === presenteLivre.id ? undefined : await acharPresente(id);
  const ref = typeof busca.ref === "string" ? busca.ref : "";
  if ((!presente && id !== presenteLivre.id) || !/^[0-9a-f-]{36}$/.test(ref)) notFound();

  const pagamentoMp = typeof busca.payment_id === "string" && busca.payment_id !== "null" ? busca.payment_id : null;
  if (pagamentoMp) {
    await sincronizarPagamento(pagamentoMp).catch((e) => console.error("volta mp:", e));
  }
  const [linha] = await db.select().from(schema.pagamentos).where(eq(schema.pagamentos.id, ref));
  if (!linha || linha.presenteId !== id) notFound();

  // "criado" sem pagamento do MP: a pessoa saiu do checkout antes de pagar ("pix": da tela do Pix).
  const estado: Estado =
    STATUS_PAGOS.includes(linha.status)
      ? "aprovado"
      : (linha.status === "criado" && !pagamentoMp) || linha.status === "pix"
        ? "desistiu"
        : PENDENTES.has(linha.status)
          ? "pendente"
          : "recusado";

  return (
    <TelaSucesso
      icone={
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9C7A45" strokeWidth="1.5">
          <path d="M12 20 C6 16 3 12.5 3 9 C3 6.5 5 4.5 7.5 4.5 C9.5 4.5 11 5.6 12 7.2 C13 5.6 14.5 4.5 16.5 4.5 C19 4.5 21 6.5 21 9 C21 12.5 18 16 12 20 Z" />
        </svg>
      }
    >
      <Obrigado
        estado={estado}
        id={id}
        presente={nomeComCotas(presente, id, linha.valor)}
        valor={formatarValor(linha.valor)}
        nome={linha.nome}
        recado={linha.recado}
      />
    </TelaSucesso>
  );
}
