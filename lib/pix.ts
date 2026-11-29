import { pix } from "./conteudo";

/**
 * "Copia e cola" do Pix (BR Code estático do Banco Central, specs/009): chave dos noivos, valor e
 * um identificador curto (`txid`) para os noivos acharem no extrato. Não passa por banco nem API:
 * quem confere se caiu são os noivos, em /noivos.
 */

/** Campo EMV: id de 2 dígitos, tamanho de 2 dígitos e o valor. */
const campo = (id: string, valor: string) => `${id}${String(valor.length).padStart(2, "0")}${valor}`;

/** Sem acento, só o que o padrão aceita, no tamanho máximo do campo. */
const limpar = (texto: string, max: number) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .toUpperCase()
    .slice(0, max)
    .trim();

/** CRC16-CCITT (polinômio 0x1021, início 0xFFFF), em 4 dígitos hex maiúsculos. */
function crc16(texto: string) {
  let crc = 0xffff;
  for (const c of texto) {
    crc ^= c.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** `txid` curto a partir do id do pagamento: "VC" + 8 caracteres (ex.: "VC3F9A2B1C"). */
export const codigoPix = (pagamentoId: string) => `VC${pagamentoId.replace(/-/g, "").slice(0, 8).toUpperCase()}`;

export function gerarPix(centavos: number, txid: string) {
  const corpo =
    campo("00", "01") +
    campo("26", campo("00", "br.gov.bcb.pix") + campo("01", pix.chave)) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("54", (centavos / 100).toFixed(2)) +
    campo("58", "BR") +
    campo("59", limpar(pix.nome, 25)) +
    campo("60", limpar(pix.cidade, 15)) +
    campo("62", campo("05", txid)) +
    "6304";
  return corpo + crc16(corpo);
}
