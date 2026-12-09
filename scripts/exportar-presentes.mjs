// Uso único (specs/011): gera drizzle/0005_presentes_dados.sql com a lista de presentes que
// morava em lib/conteudo.ts, com os mesmos ids (os pagamentos apontam para eles).
// Rodado com: node --experimental-strip-types scripts/exportar-presentes.mjs
// Fica no repositório só como registro de como a semente foi gerada.
import { writeFileSync } from "node:fs";

const { presentes, destaquesPresente } = await import("../lib/conteudo.ts");

const q = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);
const ordem = new Map();
const linhas = presentes.map((p) => {
  const n = (ordem.get(p.categoria) ?? 0) + 1;
  ordem.set(p.categoria, n);
  const destaque = destaquesPresente.indexOf(p.id);
  return [p.id, p.nome, p.categoria, p.valor, p.cota ?? null, p.foto ?? null, true, n, destaque < 0 ? null : destaque + 1];
});
// O jogo de panelas ainda não tem preço: entra fora da lista, para os noivos completarem.
linhas.push(["jogo-de-panelas", "Jogo de panelas antiaderente", "Cozinha", 0, null, null, false, (ordem.get("Cozinha") ?? 0) + 1, null]);

const valores = linhas.map((l) => `  (${l.map((v) => (typeof v === "boolean" ? String(v) : q(v))).join(", ")})`).join(",\n");
writeFileSync(
  "drizzle/0005_presentes_dados.sql",
  `-- A lista de presentes que estava em lib/conteudo.ts (specs/011), com os mesmos ids.\n` +
    `-- Gerada por scripts/exportar-presentes.mjs. Daqui em diante, a lista é editada em /noivos.\n` +
    `INSERT INTO "presentes" ("id", "nome", "categoria", "valor", "cota", "foto", "na_lista", "ordem", "destaque") VALUES\n${valores}\nON CONFLICT ("id") DO NOTHING;\n`,
);
console.log(`exportar-presentes: ${linhas.length} presentes.`);
