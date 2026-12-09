# Tasks: 011 — Lista de presentes editável pelo painel dos noivos

**Input**: [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: sem suíte automatizada (constituição I); verificação por `npx tsc --noEmit && npm run build` e pelo [quickstart.md](./quickstart.md).

## Phase 1: Setup

- [x] T001 Exportar a lista atual: `scripts/exportar-presentes.mjs` gera `drizzle/0005_presentes_dados.sql` a partir de `lib/conteudo.ts` (ids, nomes, categorias, valores, fotos, cotas, destaques, ordem; jogo de panelas com valor 0 e fora da lista)

## Phase 2: Foundational (bloqueia todas as histórias)

- [x] T002 Tabelas `presentes` e `fotos_presentes` em `lib/db/schema.ts`; `npm run db:gerar` → `drizzle/0004_*.sql`; migration custom 0005 com os dados (T001)
- [x] T003 [P] Regras puras em `lib/presentes-regras.ts`: `gerarId`, `travas`/`podeMudar` (research R6)
- [x] T004 `lib/presentes-servidor.ts`: `lerLista()` (lista + situação, só na lista), `lerTodos()`, `acharPresente(id)`, somas de pagamento; `lerSituacao`/`restante` de `lib/mercado-pago.ts` passam a usar o banco
- [x] T005 Site público lendo do banco: `components/site/secoes.tsx`, `components/site/presentes.tsx` (lista e destaques por props), `app/presentes/page.tsx`, `app/presentes/[id]/page.tsx` (+ `generateStaticParams`, metadata), `app/presentes/[id]/obrigado/page.tsx`, `app/presentes/acoes.ts` (preço e cota do banco, recusa fora da lista), `lib/noivos-servidor.ts` (`nomeComCotas` do banco)
- [x] T006 Tirar a lista de `lib/conteudo.ts` (ficam categorias, tipos, `formatarValor`, `nCotas`, `totalCotas`, `presenteLivre`, `presentesAbertos`); `tsc` verde; conferir quickstart §0

**Checkpoint**: site igual ao de antes, lendo do banco.

## Phase 3: US1 — Editar (P1) 🎯 MVP

- [x] T007 [US1] Ações `lerPresentesNoivos`, `salvarPresente` em `app/noivos/acoes-presentes.ts` (zod + `comSessao` + travas + `revalidatePath("/", "layout")`)
- [x] T008 [P] [US1] Rota `app/presentes/foto/[id]/route.ts` (contracts/rota-foto.md)
- [x] T009 [P] [US1] `app/noivos/reduzir-foto.ts` (canvas → WebP/JPEG 1200px)
- [x] T010 [US1] Ações `enviarFoto`, `tirarFoto`
- [x] T011 [US1] Aba "Presentes" em `app/noivos/presentes.tsx`: lista por categoria (foto, nome, valor, cotas, situação) + formulário de edição com campos travados e motivo; "Recebidos" movidos de `area.tsx`

## Phase 4: US2 — Criar (P1)

- [x] T012 [US2] Ação `criarPresente` (id do nome, sufixo se repetido, `livre`/`foto` reservados) e botão "Novo presente" no mesmo formulário

## Phase 5: US3 — Tirar da lista / apagar (P1)

- [x] T013 [US3] Ações `mudarNaLista`, `apagarPresente` (só sem nenhum pagamento) + botões com confirmação
- [x] T014 [US3] `/presentes/[id]/` de item fora da lista: "Este presente não está mais na lista" + link

## Phase 6: US4 — Cotas (P2)

- [x] T015 [US4] Campo "Dividir em cotas" no formulário (valor da cota, prévia "N cotas de R$ X"), regras do servidor de `podeMudar`

## Phase 7: US5 — Destaques e ordem (P3)

- [x] T016 [US5] Ações `mudarDestaque`, `moverDestaque` (máx. 6) + botões ↑/↓ e "Destacar na página inicial". `moverPresente` ficou de fora: a lista pública já se ordena sozinha ("ordem sugerida" ou por preço), então reordenar dentro da categoria não mudava nada para o convidado (FR-016 retirado)

## Phase 8: Polish

- [x] T017 Conferir as telas em 375/390px (painel e site), alvos ≥ 44px, inputs 16px
- [x] T018 `npx tsc --noEmit && npm run build`; roteiro do quickstart no Postgres local
- [x] T019 Documentação: `AGENTS.md` (presentes no banco), `PENDENCIAS.md` (pendências de presentes resolvíveis pelo painel; item feito), constituição PATCH 1.0.8

## Dependências

Setup → Foundational (T002→T004→T005→T006) → US1 → US2/US3/US4/US5 (usam o formulário e as ações de US1) → Polish.
