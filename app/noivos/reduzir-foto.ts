/**
 * Reduz a foto no próprio celular antes de enviar (specs/011, research R2): até 1200px de
 * largura, WebP (ou JPEG, se o navegador não fizer WebP). Uma foto de 12 MB vira ~150 KB, o
 * envio é rápido no 4G e cabe no limite das Server Actions.
 */
const LARGURA = 1200;
const LIMITE = 900 * 1024;

function paraBlob(canvas: HTMLCanvasElement, tipo: string, qualidade: number) {
  return new Promise<Blob | null>((ok) => canvas.toBlob(ok, tipo, qualidade));
}

export async function reduzirFoto(arquivo: File): Promise<Blob> {
  let imagem: ImageBitmap;
  try {
    imagem = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Não consegui ler esta foto. Tente outra (ou um print dela).");
  }
  const escala = Math.min(1, LARGURA / imagem.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(imagem.width * escala);
  canvas.height = Math.round(imagem.height * escala);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não consegui preparar a foto.");
  ctx.drawImage(imagem, 0, 0, canvas.width, canvas.height);
  imagem.close();

  for (const qualidade of [0.8, 0.65, 0.5]) {
    let blob = await paraBlob(canvas, "image/webp", qualidade);
    // Safari antigo devolve PNG quando não sabe fazer WebP.
    if (!blob || blob.type !== "image/webp") blob = await paraBlob(canvas, "image/jpeg", qualidade + 0.02);
    if (blob && blob.size <= LIMITE) return blob;
  }
  throw new Error("Foto grande demais mesmo reduzida. Tente outra.");
}
