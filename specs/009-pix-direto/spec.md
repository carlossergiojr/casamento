# 009 — Pix direto para os noivos

**Origem**: pedido dos noivos (29/11/2026). No Checkout Pro, o Pix pede e-mail e é chato;
o cartão continua no Mercado Pago. Feita direto no código, como a 007 e a 008; este arquivo
registra o que mudou e por quê.

## Problema

No Pix pelo Mercado Pago o convidado precisa informar e-mail e passar por mais uma página só
para copiar um código. Os noivos preferem receber o Pix direto na chave deles.

## Decisão

Dois botões no detalhe do presente: **Pagar com Pix** e **Pagar com cartão**.

- **Cartão**: o fluxo da 008, mas a preferência do MP passa a excluir o Pix (só cartão).
- **Pix**: o próprio site monta o BR Code estático do Banco Central (chave, valor, nome, cidade
  e um `txid` curto) e mostra o "copia e cola" e o QR. Sem API, sem token, sem e-mail.

O site não tem como saber se o Pix caiu. Por isso o presente vira "Presenteado" assim que o
código aparece na tela (30/11/2026: antes era só no **Já paguei**, e convidado que pagou sem
tocar nele deixava o item livre; 02/12/2026: a lista pública também se atualiza nessa hora, pela
rota `/api/presentes/atualizar`). O "Já paguei" só leva ao obrigado. "Desisti, não vou pagar"
(até 1 h depois, com confirmação) devolve o presente à lista, mas a linha vira "desistiu" e segue
em `/noivos`, onde os noivos tocam "Recebi" se o Pix cair mesmo assim. Decisão dos noivos: evita dois convidados darem o mesmo item. Os
noivos conferem no extrato e, em `/noivos`, tocam em **Recebi** ou **Não caiu, liberar** (o
presente volta para a lista).

## Requisitos

- **FR-001**: `iniciarPix` (`app/presentes/acoes.ts`) valida e decide o preço como o cartão
  (mesma função `prepararPedido`: lista no servidor, cota livre, limite por IP, presente ainda
  livre), grava a linha com status `pix` (não conta como presente) e devolve o código.
- **FR-002**: a tela do Pix mostra valor, para quem vai (titular), botão "Copiar código Pix",
  o código em texto e o QR (para quem abriu no computador), e "Já paguei".
- **FR-003**: `informarPix(ref)` passa `pix` → `pix_informado` (com `pago_em`), revalida o site e
  leva à tela de obrigado de sempre. Toque duplo não quebra.
- **FR-004**: contam como Presenteado: `approved`, `pix_informado` e `pix_recebido`
  (`STATUS_PAGOS` em `lib/mercado-pago.ts`).
- **FR-005**: aba Presentes de `/noivos`: cada item diz "cartão" ou "Pix VCxxxxxxxx"; Pix a
  conferir tem "Recebi" (`pix_recebido`) e "Não caiu, liberar" (`cancelado`, revalida o site).

## Dados

Sem migration: `status` já é texto. Valores novos: `pix`, `pix_informado`, `pix_recebido`,
`cancelado`. O `txid` sai do id da linha (`codigoPix`, "VC" + 8 caracteres), não é gravado.

## Configuração

`pix` em `lib/conteudo.ts`: chave (e-mail dos noivos, aparece para todo convidado), titular
(mostrado na tela) e nome/cidade que vão dentro do código (até 25 e 15 letras, sem acento).

## Fora do escopo

- Confirmação automática do Pix (exigiria API de banco ou Pix pelo MP de novo).
- Quem gerar o Pix e não pagar trava o presente até os noivos liberarem ("Não caiu").
