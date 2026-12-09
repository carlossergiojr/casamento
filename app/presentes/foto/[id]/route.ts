import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";

/**
 * Foto enviada pelos noivos em /noivos (specs/011, contracts/rota-foto.md). A URL leva
 * `?v=<id da foto>`: trocar a foto muda a URL, então pode guardar em cache para sempre.
 * ("foto" é um segmento fixo, que vence o /presentes/[id]/; por isso "foto" não serve de id.)
 */
export async function GET(_req: Request, { params }: RouteContext<"/presentes/foto/[id]">) {
  const { id } = await params;
  if (!/^[a-z0-9-]{1,40}$/.test(id)) return new Response(null, { status: 404 });
  const [linha] = await db
    .select({ tipo: schema.fotosPresentes.tipo, dados: schema.fotosPresentes.dados })
    .from(schema.presentes)
    .innerJoin(schema.fotosPresentes, eq(schema.fotosPresentes.id, schema.presentes.fotoId))
    .where(eq(schema.presentes.id, id));
  if (!linha) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(linha.dados), {
    headers: { "Content-Type": linha.tipo, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
