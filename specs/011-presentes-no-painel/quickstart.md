# Quickstart: validar a 011

Pré-requisitos: Postgres local e `.env.local` (ver `specs/006-banco-e-senha/quickstart.md`),
`npm run db:migrar`, `npm run db:semente`, `npm run dev`. Celular (ou DevTools) em 390px.

## 0. Migração sem perda (SC-003)

1. Antes de aplicar a 011, anote em `/noivos` → Presentes o total e a lista de "Recebidos" (na prévia, com banco copiado ou com 2–3 pagamentos de teste: um Pix de cota da geladeira, um item inteiro).
2. Aplique as migrations. `/presentes` mostra os mesmos itens, na mesma ordem, com as mesmas fotos e preços; geladeira com "faltam N de 8"; a home com os mesmos 4/6 destaques.
3. "Recebidos" e o total iguais aos anotados.

## 1. Editar (US1)

- Mudar o valor do liquidificador para R$ 200 → `/presentes` e `/presentes/liquidificador/` mostram R$ 200 em ≤ 10 s; o Pix gerado é de R$ 200.
- Subir foto da galeria (foto de 4–12 MB) → envio rápido; foto aparece nítida; abrir `/presentes/foto/liquidificador/` responde 200 `image/webp` < 900 KB.
- Item com pagamento: campo valor travado com "Já foi pago".

## 2. Criar (US2)

- "Novo presente": "Jogo de panelas inox", Cozinha, R$ 450, com foto → aparece em Cozinha; página própria; Pix de R$ 450.
- Criar outro com o mesmo nome → id `jogo-de-panelas-inox-2`.

## 3. Tirar / apagar (US3)

- Tirar da lista um item sem pagamento → some de `/presentes` e da home; `/presentes/<id>/` mostra "não está mais na lista"; tentar pagar por uma aba já aberta → recusa.
- Voltar para a lista → reaparece igual.
- Apagar item com pagamento → só "Tirar da lista" é oferecido; forçar a ação → servidor recusa.

## 4. Cotas (US4)

- Sofá R$ 3.000, cota R$ 500 → "R$ 500 a cota · 6 cotas". Pagar 1 cota (Pix de teste).
- Mudar a cota para R$ 600 → recusa. Total R$ 2.500 → aceito (5 cotas, 1 paga). Total R$ 400 → recusa (abaixo do pago).

## 5. Destaques (US5)

- Desmarcar "copos" e marcar "wok"; subir o wok para 1º → home mostra o wok primeiro.
- Tentar o 7º destaque → recusa.

## Fechamento

`npx tsc --noEmit && npm run build` verdes; telas conferidas em 375 e 390px; sem sessão, chamar uma ação → `erro: "sessao"`.
