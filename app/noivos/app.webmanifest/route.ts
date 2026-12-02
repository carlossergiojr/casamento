import type { MetadataRoute } from "next";

/**
 * "Instalar como app" só para a área dos noivos: o manifesto é ligado apenas em /noivos, então o
 * ícone na tela inicial abre direto nela, em tela cheia. Os convidados não veem convite de
 * instalação no resto do site. A sessão (cookie de 30 dias) vale também dentro do app.
 */
export const dynamic = "force-static";

export function GET() {
  const manifesto: MetadataRoute.Manifest = {
    id: "/noivos/",
    name: "Cavi 2027 · Noivos",
    short_name: "Noivos",
    description: "Convites, confirmações e presentes do casamento de Victória & Carlos.",
    lang: "pt-BR",
    start_url: "/noivos/",
    scope: "/",
    display: "standalone",
    background_color: "#faf7f1",
    theme_color: "#faf7f1",
    icons: [
      { src: "/marca/icone-app.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/marca/icone-app.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/marca/icone-apple.png", sizes: "180x180", type: "image/png" },
    ],
  };
  return Response.json(manifesto, { headers: { "Content-Type": "application/manifest+json" } });
}
