import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { STATUS_PAGOS } from "@/lib/mercado-pago";

/**
 * Pix gerado (specs/009): o presente já conta como dado, e a lista (estática) precisa saber.
 * Fica numa rota e não em `iniciarPix` porque revalidatePath numa Server Action refaz na hora a
 * página aberta, que viraria 404 no lugar do código; aqui só marca, e a próxima visita refaz.
 * Só revalida se a ref for de um pagamento que conta, para ninguém disparar à toa.
 */
export async function POST(req: Request) {
  const corpo = (await req.json().catch(() => ({}))) as { ref?: unknown };
  const ref = z.uuid().safeParse(corpo.ref);
  if (!ref.success) return new Response(null, { status: 400 });
  try {
    const [linha] = await db
      .select({ id: schema.pagamentos.id })
      .from(schema.pagamentos)
      .where(and(eq(schema.pagamentos.id, ref.data), inArray(schema.pagamentos.status, STATUS_PAGOS)));
    if (!linha) return new Response(null, { status: 404 });
    revalidatePath("/", "layout");
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error("atualizar lista:", e);
    return new Response(null, { status: 500 });
  }
}
