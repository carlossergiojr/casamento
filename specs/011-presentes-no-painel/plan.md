# Implementation Plan: Lista de presentes editável pelo painel dos noivos

**Branch**: `011-presentes-no-painel` (trabalho na branch da sessão) | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/011-presentes-no-painel/spec.md`

## Summary

A lista de presentes sai de `lib/conteudo.ts` e vai para uma tabela `presentes` no Neon, semeada
por uma migration com os mesmos ids de hoje. O site público passa a ler a lista do banco (uma
função `lerLista()` no servidor, que entrega lista + situação de pagamento de uma vez) e a passa
por props aos componentes de cliente. A aba "Presentes" de `/noivos` ganha a gestão (criar,
editar, cotas, tirar/voltar, apagar, ordem, destaques) por Server Actions com `comSessao` + zod;
as regras que protegem dinheiro pago ficam numa função pura testável (`podeMudar`). Fotos
enviadas são reduzidas no celular (canvas → WebP ~1200px) e guardadas no próprio Postgres,
servidas por uma rota com cache longo e URL versionada. Toda gravação chama
`revalidatePath("/", "layout")`, como os pagamentos já fazem.

## Technical Context

**Language/Version**: TypeScript strict, Node 20 (Vercel)

**Primary Dependencies**: Next.js 16.4 (App Router, Server Actions), React 19.3, Drizzle ORM 0.45 + `pg`, zod 4, Tailwind 4 + shadcn/ui (base-nova), Motion. **Nenhuma dependência nova.**

**Storage**: Neon (Postgres): tabela nova `presentes` (lista) e `fotos_presentes` (bytes WebP). Fotos atuais continuam em `public/presentes/`.

**Testing**: `npx tsc --noEmit && npm run build`; roteiro manual em [quickstart.md](./quickstart.md) num celular (375–390px) com Postgres local e na prévia da Vercel. Sem suíte automatizada no projeto (constituição I).

**Target Platform**: navegador do celular (Safari iOS, Chrome Android); servidor na Vercel.

**Project Type**: aplicação web única (Next.js).

**Performance Goals**: lista pública continua estática (refeita por `revalidatePath`), sem consulta ao banco por visita; mudança visível em ≤ 10 s (SC-002).

**Constraints**: corpo de Server Action ≤ 1 MB (padrão do Next) → foto reduzida no cliente para ≤ ~400 KB, servidor recusa > 900 KB; repositório público (nada de upload em git); preço só do servidor.

**Scale/Scope**: ~60 presentes, ~60 fotos de 100–300 KB (≤ 20 MB no banco), 2 usuários editando.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Como o plano cumpre | OK |
|---|---|---|
| I. Simples acima de tudo | Sem serviço novo (fotos no Postgres que já existe, sem Blob/S3), sem dependência nova; redução no canvas do navegador; reordenar com ↑/↓, sem arrastar. | ✅ |
| II. O visual é o produto | Painel segue o padrão das outras abas (`Campo`, chips, `botao`); site público não muda de aparência. Alvos ≥ 44px, inputs 16px. | ✅ |
| III. Sem login para convidados | Nada muda para o convidado; gestão só em `/noivos` com a sessão existente. | ✅ |
| IV. Servidor decide o que importa | Toda gravação por Server Action com `comSessao` + zod; `podeMudar` no servidor confere pagamentos antes de mudar valor/cota/apagar; `prepararPedido` lê preço do banco. | ✅ |
| V. Dados com registro | Schema em `lib/db/schema.ts`, migration gerada (`npm run db:gerar`) + migration de dados versionada com os itens atuais. | ✅ |

Sem violações. Pós-design: reavaliado abaixo — continua sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/011-presentes-no-painel/
├── spec.md
├── plan.md              # este arquivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── acoes-noivos.md  # Server Actions da gestão
│   └── rota-foto.md     # GET da foto enviada
└── checklists/requirements.md
```

### Source Code (repository root)

```text
lib/
├── db/schema.ts            # + presentes, fotos_presentes
├── conteudo.ts             # sai a lista; ficam categorias, tipos, formatarValor, nCotas, totalCotas, presenteLivre, presentesAbertos
├── presentes-servidor.ts   # NOVO: lerLista(), acharPresente(), lerParaNoivos(); somas de pagamento
├── presentes-regras.ts     # NOVO: podeMudar() puro (valor/cota/apagar vs. já pago), gerarId()
└── mercado-pago.ts         # lerSituacao/restante passam a usar a lista do banco
drizzle/
├── 0004_presentes.sql      # gerada pelo drizzle-kit
└── 0005_presentes_dados.sql# custom: INSERT dos itens atuais (ids, valores, fotos, cotas, destaques, ordem)
app/
├── noivos/
│   ├── acoes-presentes.ts  # NOVO: Server Actions (contracts/acoes-noivos.md)
│   ├── presentes.tsx       # NOVO: aba Presentes (lista + form + recebidos movidos de area.tsx)
│   └── reduzir-foto.ts     # NOVO: canvas → WebP 1200px no cliente
├── presentes/
│   ├── page.tsx, [id]/page.tsx, [id]/obrigado/page.tsx, acoes.ts  # leem do banco
│   └── foto/[id]/route.ts  # NOVO: serve a foto enviada (contracts/rota-foto.md)
components/site/
├── presentes.tsx, secoes.tsx  # recebem a lista por props (deixam de importar `presentes`)
scripts/
└── exportar-presentes.mjs  # NOVO, uso único: gera 0005 a partir de lib/conteudo.ts atual
```

**Structure Decision**: aplicação Next.js única, seguindo a divisão que já existe (`lib/*-servidor.ts` só no servidor, ações em `app/*/acoes*.ts`, abas de `/noivos` em `app/noivos/`). `area.tsx` já tem 1.300 linhas: a aba nova vai para arquivo próprio.

## Fases de entrega (para o /speckit-tasks)

1. **Banco e migração** (bloqueia tudo): schema, migrations 0004/0005, `presentes-servidor.ts`; site público lendo do banco sem mudar nada visível. Conferir que "Recebidos" e o total pago batem antes/depois (SC-003).
2. **US1 Editar** + rota da foto + redução no cliente.
3. **US2 Criar**.
4. **US3 Tirar da lista / apagar** (+ página do item fora da lista).
5. **US4 Cotas** (regras de `podeMudar`).
6. **US5 Destaques e ordem**.
7. Limpeza: tirar a lista de `lib/conteudo.ts`, atualizar `AGENTS.md`, `PENDENCIAS.md`, constituição (PATCH: lista de presentes no banco).

## Complexity Tracking

Sem violações a justificar.
