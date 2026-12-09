# Research: 011 — Lista de presentes editável

## R1. Onde guardar as fotos enviadas

- **Decision**: no próprio Postgres (tabela `fotos_presentes`, coluna `bytea`), já reduzidas a WebP ~1200px. Servidas por `GET /presentes/foto/[id]/` com `Cache-Control: public, max-age=31536000, immutable`; a URL leva a versão (`?v=<id da foto>`), então trocar a foto muda a URL.
- **Rationale**: zero serviço novo, zero variável de ambiente nova, zero dependência (constituição I). Volume pequeno: ~60 fotos × 100–300 KB ≈ 6–18 MB, folgado no Neon. O cache da Vercel/navegador faz o banco ser lido uma vez por foto.
- **Alternatives considered**: *Vercel Blob* — o caminho "oficial", mas exige `@vercel/blob`, token novo e ligar o Blob no projeto; vale se as fotos crescerem muito. *Commitar no repo via API do GitHub* — lento (rebuild), mistura upload com código. *URL externa colada* (link da loja) — quebra quando a loja muda e não resolve foto tirada no celular.

## R2. Redução da foto

- **Decision**: no navegador, antes do envio: `createImageBitmap` (com `imageOrientation: "from-image"`) → `<canvas>` com largura máx. 1200px → `canvas.toBlob("image/webp", 0.8)`; se o navegador não gerar WebP (Safari antigo), cai para JPEG 0.82. O servidor confere os bytes mágicos (WebP/JPEG), tamanho ≤ 900 KB e não reprocessa.
- **Rationale**: o envio em rede móvel fica pequeno; não precisa de `sharp` em produção (hoje só é devDependency); a Server Action fica abaixo do limite de 1 MB sem mexer em `next.config`.
- **HEIC do iPhone**: o `<input type="file" accept="image/*">` do Safari já entrega JPEG ao converter; se `createImageBitmap` falhar, mensagem "Não consegui ler esta foto. Tente outra ou tire um print dela."
- **Alternatives considered**: `sharp` no servidor (precisaria aumentar `bodySizeLimit` para ~15 MB e mover sharp para dependencies); biblioteca de compressão no cliente (dependência sem necessidade).

## R3. Como o site público lê a lista

- **Decision**: `lerLista()` em `lib/presentes-servidor.ts` lê `presentes` + somas de `pagamentos` numa ida ao banco e devolve `Presente[]` já com `presenteado`/`cotasPagas`, ordenada (categoria na ordem de `categoriasPresente`, depois `ordem`). Páginas continuam estáticas e são refeitas por `revalidatePath("/", "layout")` em toda gravação dos noivos (o mesmo mecanismo dos pagamentos). Componentes de cliente (`components/site/presentes.tsx`) recebem a lista por props.
- **Rationale**: mantém o site rápido (SC-006) e reaproveita o padrão que já funciona; sem cache novo.
- **Banco fora do ar**: hoje `lerSomas` engole o erro e devolve vazio; com a lista no banco não há o que mostrar. `lerLista()` devolve `null` em erro e a seção mostra o aviso "A lista volta em instantes" (as páginas estáticas já geradas continuam servidas pelo cache).
- **Alternatives considered**: ler direto em cada request (`dynamic`) — consulta por visita sem ganho; manter o código como fonte e o banco só com "sobrescritas" — duas fontes da verdade, mais confuso.

## R4. Ids estáveis e geração de id novo

- **Decision**: `id text primary key` com os ids atuais (`geladeira`, `air-fryer`…). Id novo = slug do nome (minúsculas, sem acento, `[a-z0-9-]`, até 40) e, se já existir, sufixo `-2`, `-3`… O id nunca é editado.
- **Rationale**: `pagamentos.presente_id` já guarda esses textos; URLs `/presentes/<id>/` continuam iguais. "livre" fica reservado.
- **Alternatives considered**: uuid — URLs feias e precisaria mapear os antigos.

## R5. Migração dos dados atuais

- **Decision**: script de uso único `scripts/exportar-presentes.mjs` lê a lista atual (rodado antes de tirá-la do código) e escreve `drizzle/0005_presentes_dados.sql` (migration custom do drizzle-kit, `npm run db:gerar -- --custom`) com `INSERT … ON CONFLICT (id) DO NOTHING`. O jogo de panelas (sem preço) entra com `valor = 0` e `na_lista = false`. A migration roda no build da Vercel como as outras.
- **Rationale**: dados com registro (constituição V); idempotente; a lista é pública, não há problema em estar no repo.
- **Alternatives considered**: botão "importar do código" no painel — passo manual que alguém esquece; semente separada — não roda em produção.

## R6. Regras que protegem o que já foi pago

- **Decision**: `podeMudar(presente, pago)` puro em `lib/presentes-regras.ts`, onde `pago` = soma em centavos dos pagamentos em `STATUS_PAGOS` (cartão aprovado, Pix informado, Pix recebido). Regras:
  - `pago = 0`: tudo liberado (valor, cota ligar/mudar/desligar, apagar).
  - Sem cota e `pago > 0`: valor e cota travados; apagar proibido (só tirar da lista).
  - Com cota e `pago > 0`: valor da cota travado, desligar cota proibido; novo total precisa ser múltiplo da cota e ≥ `pago`; apagar proibido.
  - Apagar também é proibido se houver pagamento "criado" (checkout aberto) ou "desistiu" nas últimas 24 h? → **Não**: para apagar basta não haver nenhuma linha em `pagamentos` com esse id, de qualquer status. Mais simples e cobre o checkout em andamento.
- **Rationale**: uma função, chamada pela ação no servidor e pela tela (para mostrar o campo travado com o motivo).

## R7. Pagamento × presente fora da lista

- **Decision**: `prepararPedido` e `iniciarPix` passam a ler o presente do banco e recusam `na_lista = false` ("Este presente saiu da lista"). A página `/presentes/[id]/` de item fora da lista mostra "Este presente não está mais na lista" com link para `/presentes/` (status 404, como presenteado hoje). Pedidos já criados seguem o fluxo normal (webhook, "Recebi").
- `nomeComCotas`/"Recebidos" leem o nome do banco, inclusive de itens fora da lista; se o id não existir mais (não deveria), mostram o id.

## R8. Ordem e destaques

- **Decision**: coluna `ordem int` (dentro da categoria) e `destaque int null` (posição na home; `null` = não é destaque). Botões ↑/↓ trocam com o vizinho; "Destacar na home" põe no fim dos destaques. Limite de 6 destaques (a home mostra 4 no celular, 6 no tablet). A reposição automática do código atual continua.
- **Alternatives considered**: arrastar e soltar — dependência e acessibilidade piores no celular.
