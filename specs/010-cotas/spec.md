# 010 — Cotas nos presentes caros

**Origem**: pedido dos noivos (29/11/2026). Os eletrodomésticos grandes ficam a preço cheio
("mesmo que ninguém compre"), mas dá para vários convidados dividirem. Feita direto no código,
como a 007 a 009; este arquivo registra o que mudou e por quê.

## Decisão

Geladeira (R$ 5.000) em **10 cotas de R$ 500** e fogão (R$ 1.600) em **4 cotas de R$ 400**. A lava-louças (R$ 3.500) fica
inteira. O convidado dá quantas cotas quiser, de 1 até as que faltam, por Pix ou cartão.

Na lista, a etiqueta mostra o valor da cota ("R$ 500 a cota") e "faltam X de Y" (decisão dos noivos: mostrar o
que falta anima quem está em dúvida). Com todas as cotas pagas, o item vira "Presenteado ✓".

## Requisitos

- **FR-001**: `cotas` em `lib/conteudo.ts` (id → valor da cota em reais); o valor do item é
  múltiplo da cota. `totalCotas(p)` = valor ÷ cota.
- **FR-002**: a página do presente mostra o valor da cota, o total e quantas faltam, e um seletor
  − / + (1 até as que faltam) com o total ao vivo; o botão do Pix diz o valor.
- **FR-003**: `prepararPedido` (`app/presentes/acoes.ts`) recebe `cotas` (zod, inteiro ≥ 1),
  calcula cotas × cota no servidor e recusa se pedir mais do que as que faltam ("restam N cotas").
- **FR-004**: cota paga = pagamento em `STATUS_PAGOS`; cotas pagas = soma dos valores ÷ cota
  (`lerSituacao` e `restante` em `lib/mercado-pago.ts`). Pix liberado pelos noivos devolve a cota.
- **FR-005**: `/noivos` e a tela de obrigado mostram "Geladeira frost free (3 cotas)"
  (`nomeComCotas`); a preferência do MP leva o mesmo título.

## Dados

Sem migration: o pagamento já guarda o valor, e o número de cotas sai dele.

## Fora do escopo

- Reserva de cota durante o pagamento: duas pessoas pagando a última cota ao mesmo tempo podem
  passar do total (o dinheiro vai para os noivos do mesmo jeito; caso raro).
