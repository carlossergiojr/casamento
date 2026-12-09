# Contrato: Server Actions da gestão de presentes (`app/noivos/acoes-presentes.ts`)

Todas: `"use server"`, envolvidas por `comSessao` (sem sessão → `{ ok: false, erro: "sessao" }`),
validadas com zod, devolvem `Resultado<T>` (`lib/noivos.ts`). Em sucesso, além do
`revalidatePath("/noivos")` do `comSessao`, chamam `revalidatePath("/", "layout")` (site público).
Valores sempre em centavos.

| Ação | Entrada | Sucesso | Recusas (texto em `erro`) |
|---|---|---|---|
| `lerPresentesNoivos()` | — | `PresenteNoivos[]` (todos, inclusive fora da lista, com `pago`, `cotasPagas`, `temPagamento`, `travas`) | — |
| `criarPresente(d)` | `{ nome, categoria, valor, cota? }` | `{ id }` | nome vazio; valor fora de R$ 1–50.000; cota não divide o valor |
| `salvarPresente(id, d)` | `{ nome, categoria, valor, cota? }` | `PresenteNoivos` | id inexistente; "Já foi pago: o valor não muda."; "Já tem cota paga: o valor da cota não muda."; "O total não pode ficar abaixo do que já foi pago (R$ X)." |
| `enviarFoto(id, arquivo)` | `FormData { arquivo: File }` WebP/JPEG ≤ 900 KB | `{ foto }` (URL nova) | tipo não aceito; arquivo grande |
| `tirarFoto(id)` | — | — | — (volta para o desenho de traço) |
| `mudarNaLista(id, naLista)` | boolean | — | `naLista = true` com valor 0: "Ponha um preço antes de voltar para a lista." |
| `apagarPresente(id)` | — | — | "Já tem pagamento: só dá para tirar da lista." |
| `moverPresente(id, direcao)` | `"subir" \| "descer"` | — | no topo/fim: sem erro, nada muda |
| `mudarDestaque(id, destaque)` | `boolean` | — | "A página inicial mostra até 6 destaques." |
| `moverDestaque(id, direcao)` | `"subir" \| "descer"` | — | — |

`travas` (para a tela mostrar o campo travado e o motivo): `{ valor?: string; cota?: string; apagar?: string }`.

## Mudanças em ações existentes (`app/presentes/acoes.ts`)

- `prepararPedido` / Pix: buscam o presente no banco; recusam `naLista = false` com "Este presente saiu da lista."; preço e cota lidos do banco (nunca do cliente).
