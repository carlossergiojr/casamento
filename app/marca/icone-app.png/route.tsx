import { ImageResponse } from "next/og";
import { casamento } from "@/lib/conteudo";
import { coresMarca as c, fontesMarca } from "@/lib/imagem-marca";

/**
 * Ícone do app dos noivos (manifesto de /noivos). 512px, com o monograma dentro da área segura
 * (círculo de 80%), para o Android poder recortar em círculo ou gota sem cortar as letras.
 */
const size = { width: 512, height: 512 };

export const dynamic = "force-static";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: c.fundo,
          fontFamily: "Cormorant",
          fontWeight: 300,
          fontSize: 160,
          color: c.primaria,
        }}
      >
        {casamento.monograma.a}
        <span style={{ margin: "0 12px", fontStyle: "italic", fontWeight: 400, fontSize: 124, color: c.ouro }}>
          &amp;
        </span>
        {casamento.monograma.b}
      </div>
    ),
    { ...size, fonts: await fontesMarca() },
  );
}
