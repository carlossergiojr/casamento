# Data Model: 011 — Lista de presentes editável

## Tabela `presentes` (nova)

| Coluna | Tipo | Regra |
|---|---|---|
| `id` | text PK | `[a-z0-9-]{2,40}`, gerado do nome na criação, nunca muda; `livre` reservado |
| `nome` | text not null | 1–120 caracteres, trim |
| `categoria` | text not null | uma de `categoriasPresente` (zod enum; sem enum no banco para não exigir migration ao mudar o texto) |
| `valor` | integer not null | centavos; na lista: 100–5.000.000 (R$ 1 a R$ 50.000); fora da lista pode ser 0 (item sem preço) |
| `cota` | integer null | centavos de cada cota; `valor % cota = 0` e `valor / cota` entre 2 e 50 |
| `foto` | text null | caminho público: `/presentes/x.webp` (arquivo do repo) ou `/presentes/foto/<id>/?v=<fotoId>` (enviada) |
| `fotoId` (`foto_id`) | uuid null → `fotos_presentes.id` on delete set null | foto enviada atual |
| `naLista` (`na_lista`) | boolean not null default true | fora = escondido do site e sem pagamento novo |
| `ordem` | integer not null | posição dentro da categoria |
| `destaque` | integer null | posição na home (1..6); null = não é destaque |
| `criadoEm`, `atualizadoEm` | timestamptz | padrão das outras tabelas |

Índice: `(categoria, ordem)`.

## Tabela `fotos_presentes` (nova)

| Coluna | Tipo | Regra |
|---|---|---|
| `id` | uuid PK | vira o `?v=` da URL |
| `presenteId` (`presente_id`) | text not null → `presentes.id` on delete cascade | |
| `tipo` | text not null | `image/webp` ou `image/jpeg` |
| `dados` | bytea not null | ≤ 900 KB, largura ≤ 1200px (reduzida no celular) |
| `criadoEm` | timestamptz | |

Trocar a foto: insere a nova, aponta `presentes.foto_id`/`foto` para ela e apaga a anterior na mesma transação.

## `pagamentos` (existe, sem mudança)

`presente_id` (text) continua sem FK: os ids migrados são os mesmos, e "livre" não está em `presentes`. A soma em `STATUS_PAGOS` por `presente_id` é o "pago" usado pelas regras.

## Derivados (não gravados)

- `pago` = soma dos pagamentos em `STATUS_PAGOS`.
- `cotasPagas` = `floor(pago / cota)`; `totalCotas` = `valor / cota`.
- `presenteado` = sem cota: `pago > 0`; com cota: `cotasPagas ≥ totalCotas`.
- `temPagamento` = existe qualquer linha em `pagamentos` com o id (decide "Apagar").

## Estados de um presente

```text
          criar                 tirar da lista
 (novo) ───────▶ NA LISTA ◀──────────────▶ FORA DA LISTA
                   │  voltar para a lista       │
                   │ pagamentos                 │ apagar (só sem nenhum pagamento)
                   ▼                            ▼
          COTAS PARCIAIS ──▶ PRESENTEADO     (apagado)
```

Presenteado e cotas parciais são derivados; o item pode ser tirado da lista em qualquer estado.

## Validações (zod, no servidor)

- Criar/editar: `nome` 1–120; `categoria` ∈ `categoriasPresente`; `valor` inteiro em centavos; `cota` opcional inteiro; refinamentos de múltiplo e de 2–50 cotas.
- Depois do zod, `podeMudar(atual, novo, pago, temPagamento)` (research R6) decide; erro devolvido em texto para a tela.
- Foto: bytes começam com `RIFF....WEBP` ou `FF D8 FF`; ≤ 900 KB.

## Semente (migration 0005)

Os itens hoje em `lib/conteudo.ts`, com `ordem` = posição na categoria, `foto` = caminho atual, `cota` da geladeira (50000) e do fogão (40000), `destaque` 1..6 de `destaquesPresente`, e o jogo de panelas com `valor = 0, na_lista = false`.
