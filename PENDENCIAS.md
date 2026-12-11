# O que falta — Cavi 2027

Lista viva do que falta para o site ficar pronto. A gente vai fazendo **uma lista de cada vez**,
de cima para baixo. Ao terminar um item, marque `[x]` e mova para "Feito" com a data.

Casamento: 23/01/2027 · prazo do RSVP: 03/01/2027 · convites com QR saem antes disso.

## 1. Conteúdo (só os noivos podem dar)

- [ ] **Lista de presentes real**: no site (aberto em 29/11), objetos com preço real, os grandes
      (geladeira R$ 4.000 em 8 cotas de R$ 500, fogão R$ 2.000 em 5 de R$ 400; lava-louças
      R$ 4.000 inteira) e 13 de "Mimos e vales". **Agora vocês mesmos ajustam em `/noivos` →
      Presentes → Lista** (specs/011, depois de subir para a `main`). Falta:
      **preço e foto** do jogo de panelas (está em "Fora da lista" até ter preço); **foto** do liquidificador e do ferro de passar;
      **preço e foto** do jogo de cama de malha (estimado); trocar as fotos do cuscuz (é marroquino)
      e do "Só vim pela comida" (prato vazio), se quiserem; sofá e mesa com 6 cadeiras em cotas
      também? ("Novo presente" → "Em cotas").
- [ ] **Lista de convidados**: carregar em `/noivos` → "Adicionar convites" o arquivo gerado da
      planilha dos QR (47 convites; fica fora do repositório). Falta: o convite `8SS8U6` (livre),
      ver se Carine e Junior (`CUYYPM`, "talvez") vão mesmo, e preencher lado e telefone.
- [ ] **Croqui do local**: conferir o desenho em "O dia" (`components/site/croqui.tsx`): a Rua
      Zeus sai da R. Rubens Francisco Dias? Os condomínios ficam de cada lado? Tem lago com a ilha?
      Ajusto o traçado com o que vocês disserem (ou com um print do mapa).

## 2. Banco, senha e RSVP no ar (specs/006)

Site em https://casamento-cavi.vercel.app (Vercel + Neon). O endereço dos QR
(`carlossergiojr.github.io/casamento/…`) redireciona para o mesmo caminho lá.

- [x] **Noivos, pelo celular**: senha, importação, convite de teste respondido pelo link (16/11).

## 3. Pagamento dos presentes (specs/008)

Cartão pelo Mercado Pago (Checkout Pro); Pix direto para a chave dos noivos (specs/009). O
presente vira "Presenteado" e aparece na aba "Presentes" de `/noivos`.

- [ ] **Credenciais do Mercado Pago**: criar a aplicação no painel do MP e cadastrar
      `MP_ACCESS_TOKEN` na Vercel (Production e Preview). Primeiro o token de uma conta de teste.
- [ ] **Testar na prévia**: um presente pago por cartão com a conta de teste; conferir
      "Presenteado" na lista e a aba "Presentes" de `/noivos`. Depois trocar pelo token de produção.
- [ ] **Pix de verdade**: pagar um presente barato pelo Pix do site (copia e cola e QR), ver se o
      app do banco mostra o nome certo, tocar "Recebi" em `/noivos`; testar também o "Liberar".

## Fora do escopo (decidido)

- **E-mail de confirmação**: não. Os noivos mandam mensagem pelo WhatsApp eles mesmos, de forma
  pessoal. O site não envia nada automático.

## Feito

- 11/12/2026 — Lembrete de confirmação pelo WhatsApp: em `/noivos` → Convidados, o botão do
  WhatsApp de quem está "Sem resposta" (com telefone) vira "lembrar" e abre a conversa da pessoa
  com a mensagem pronta (prazo 03/01 e o link pessoal). Dentro do convite, "Lembrar de confirmar"
  faz o mesmo (sem telefone, o WhatsApp pede o contato). Depois do prazo, volta a só abrir a
  conversa. Texto em `lembreteRsvp` (`lib/conteudo.ts`).

- 09/12/2026 — Presente pago por fora do site: em `/noivos` → Presentes → Lista, "Pago por fora do
  site" registra quem deu (e quantas cotas); o item fica "Presenteado" e volta para a lista se
  estava fora. Aparece em "Recebidos" com "Desfazer". Vira pagamento com status `fora`.
- 09/12/2026 — Lista de presentes editável pelo painel (specs/011): em `/noivos` → Presentes → Lista,
  os noivos criam, editam (nome, valor, categoria, foto tirada no celular, cotas), tiram da lista,
  apagam e escolhem os destaques da página inicial. O que já foi pago fica protegido: valor
  travado, cota travada, e só dá para apagar presente que nunca teve pagamento.

- 03/12/2026 — Leitura e diagramação da home: recadinhos do Traje de 15 para 18px na cor do texto
  (setas e posições refeitas), nomes das cores 14→16px, dicas 13→14px, frases da Programação
  15→16px; margem lateral de 20px em todas as seções; fio dourado entre Como chegar e Presentes
  (sobravam ~120px vazios); 4 presentes no celular (6 a partir do tablet); fio da História no meio
  da margem.

- 02/12/2026 — `/noivos` instalável como app: ícone "Noivos" na tela inicial abre direto na área
  dos noivos, em tela cheia (Android: menu ⋮ → "Instalar app"; iPhone: Safari → Compartilhar →
  "Adicionar à Tela de Início"). Só essa página tem o manifesto; o resto do site não oferece instalar.
- 02/12/2026 — Pix voltou a aparecer: ao gerar o código, a página do presente virava "não
  encontrada" (o `revalidatePath` da ação refazia a tela, que já via o presente como dado).
- 02/12/2026 — Pix mais visível nos presentes: a cota livre virou "Pix ou cota lua de mel" e o topo
  da lista cita o Pix para a lua de mel.
- 30/11/2026 — Página inicial sempre com 6 presentes: o destaque que é dado (os copos foram)
  dá lugar ao presente livre mais em conta, sem cota (hoje, o kit de panos de prato).
- 30/11/2026 — Pix conta como presente assim que o código aparece (antes só no "Já paguei", e
  quem pagou sem tocar nele deixava o item livre e fora de `/noivos`). Os noivos conferem lá
  ("Recebi" ou "Não caiu"); "Prefiro pagar com cartão" desfaz o Pix gerado.
- 30/11/2026 — Música da abertura começa no violino: cortados os ~11,6 s iniciais só de piano
  (`public/musica/iris.mp3`, agora com 52 s, entrada suave de 0,15 s, sem a capa embutida).
- 01/12/2026 — Convidados em `/noivos`: filtro "Abriram" (quem já abriu o site), ao lado de "Não abriram".
- 01/12/2026 — Mensagem do "Enviar convite" trocada pelo texto dos noivos ("Com muito carinho,
  convidamos você…", prazo e link), sem o "Olá, titular" e sem a assinatura (`conviteDigital`).
- 01/12/2026 — Convite enviado: em `/noivos` → Convidados, cada convite tem um check "enviado"
  (marca e desmarca à mão) e fica marcado sozinho ao tocar "Enviar convite" ou "Copiar link"; mostra
  "Enviado em…" (a data da primeira vez), filtro "Não enviados" e "x/y convites enviados" no resumo
  (coluna `enviado_em`, migration `0003_enviado`).
- 01/12/2026 — Mimos e vales mais baratos (mediana de R$ 300 para R$ 150): só vim pela
  comida R$ 120; tapete, pizza, cuscuz, almoço, gasolina e noite de jogos R$ 150; bolo da noiva
  e almoço de domingo R$ 200; churrasco, boleto e ceia R$ 250. Saiu o
  "Fim de semana no quarto de visita" (vale que alguém poderia cobrar de verdade).
- 01/12/2026 — Fotos dos noivos nos copos, porta-temperos, kit Softta e sobremesa Lyor (R$ 100, já na lista); entraram
  jogo americano com guardanapos (R$ 100), prato para bolo com tampa (R$ 110) e kit mesa posta
  Lyor (R$ 130).
- 30/11/2026 — Revisão da lista de presentes: potes R$ 150, panos de prato R$ 130, lava-louças
  R$ 4.000, fogão R$ 2.000 (5 cotas de R$ 400), liquidificador R$ 180; air fryer virou a Electrolux
  Rita Lobo 12 L (R$ 500), faqueiro Tramontina Laguna 42 peças, formas Tramontina 3 peças e
  aparelho de jantar Porto Brasil Orgânico Petroleum, com fotos novas; saiu o jogo de canecas
  (no destaque da home entrou o de xícaras).
- 30/11/2026 — Link do convite com os noivos logados: antes, quem estava em `/noivos` no mesmo
  navegador caía direto no convite; agora também vê a home e o "Eu vou!", como o convidado
  (`?teste=1`: o convite fica só naquela aba e a visita não conta).
- 29/11/2026 — Cotas nos presentes caros (specs/010): geladeira (10 × R$ 500) e fogão (4 × R$ 500);
  a etiqueta mostra "R$ 500 a cota · faltam X de Y", o convidado escolhe quantas (− / +) e o
  servidor recusa se pedir mais do que as que faltam. Lava-louças R$ 3.500 inteira; sem micro-ondas.
- 29/11/2026 — Lista de presentes "turbinada" (pedido da noiva): geladeira R$ 3.000, fogão R$ 2.000 e
  micro-ondas R$ 1.000 (categoria "Eletrodomésticos"); vales mais caros (fim de semana no quarto de
  visita R$ 1.000, ceia de Natal R$ 600, bolo da noiva, churrasco e primeiro boleto R$ 500, almoço de domingo R$ 400, cuscuz e
  noite de jogos R$ 300, primeiro almoço e "Só vim pela comida" R$ 250, pizza da mudança R$ 200,
  tapete da porta R$ 150); garrafa térmica, frigideiras e sanduicheira de R$ 100 para R$ 150; a ordem "Sugerida" em
  /presentes começa pelos caros, põe um caro ao lado de um barato e um vale a cada dois objetos.
  Home: os mais em conta com o vale bolo da noiva no meio; chaleira a R$ 150.
- 29/11/2026 — "Enviar convite" em `/noivos` (dentro de cada convite): no celular, compartilha a
  arte do convite impresso como foto (`public/fotos/convite.jpg`) com a mensagem e o link pessoal
  na legenda (o texto também fica copiado, caso o WhatsApp do iPhone descarte a legenda); no
  computador, abre o WhatsApp com a mensagem. Texto em `conviteDigital` (`lib/conteudo.ts`).
- 29/11/2026 — Pix direto para os noivos (specs/009): na página do presente, "Pagar com Pix" gera o
  copia e cola e o QR com a chave dos noivos (sem e-mail); "Já paguei" marca o presente. Em
  `/noivos`, cada Pix tem "Recebi" ou "Não caiu, liberar". O cartão segue no Mercado Pago.

- 28/11/2026 — Bug: o "Eu vou!" abria o convite de outra pessoa (o aparelho lembrava o último convite
  aberto). Agora há "Não é o seu convite? Buscar outro", que esquece o convite, e o aparelho dos
  noivos (logados em /noivos) não guarda convite ao abrir o link de um convidado.
- 27/11/2026 — Quem já viu o convite: o site conta quando o convidado abre com o convite dele (QR,
  link ou achado na busca, e quem volta outro dia no mesmo aparelho). Em `/noivos`, o resumo mostra
  quantos convites já abriram e cada convite diz "Abriu o site em…" (quantas vezes, a última) ou
  "Ainda não abriu"; filtro "Não abriram". A prévia do link no WhatsApp e os noivos logados não contam.
- 21/11/2026 — "Fale direto com os noivos" virou "Chama a gente no WhatsApp", com link para o
  número dos noivos, sem mensagem pronta (confirmação, prazo encerrado e busca).
- 21/11/2026 — Mais uma foto do pré-wedding: no barco, com o cachorro (`pre-12.jpg`; a do beijo
  no píer, que fecha a galeria, virou `pre-13.jpg`).
- 21/11/2026 — QR abre o site, não só o RSVP: `/confirmar/CÓDIGO` (onde o `?id=` impresso cai) leva
  à home com a cortina e o aparelho guarda o convite; "Eu vou!" e "Confirmar presença" abrem
  direto o convite dele (`?de=site`), sem a busca por nome (`lib/meu-convite.ts`).

- 20/11/2026 — Confirmação sem a pergunta de restrição alimentar/alergia (nem o limite de 300
  letras). O campo continua em `/noivos` para anotar à mão, se alguém avisar.

- 20/11/2026 — QR impresso (`…/casamento/?id=CÓDIGO`) abre direto a confirmação daquele convite
  (redirect em `next.config.ts`). Na área dos noivos, "Adicionar convites" soma os convites de um
  arquivo aos que já estão no banco, sem apagar nada (código que já existe é pulado).

- 17/11/2026 — Galeria sem legenda; as três polaroids revezam as 12 fotos sozinhas (fade lento,
  uma polaroid por vez a cada 2,5 s, só com a seção na tela; paradas com "reduzir movimento").
- 17/11/2026 — Fotos reais do pré-wedding na galeria: 12 das 31 do ensaio (uma por cena, da
  sala ao píer à noite), reduzidas para 1200×1800 em `public/fotos/pre-01..12.jpg`. "Ver todas
  as fotos" mostra a foto inteira (2:3) e não passa mais da largura do celular.
- 17/11/2026 — Abertura da home virou uma cortina de toile com placa "Abrir": ao tocar, a
  cortina corre para os lados e começa a música (Iris, em loop, `public/musica/iris.mp3`), com
  botão de som no canto. "Entrar sem música" abre em silêncio. Sai o envelope antigo.
- 17/11/2026 — Revisão de UX (3 agentes), grupos 1 e 2. **Confirmação**: "voltar" depois de
  enviar não mostra mais o formulário antigo; sem internet, avisa na própria tela e mantém as
  escolhas; código de QR inexistente diz qual código não achou; quem chega pelo QR não vê "Passo 2
  de 2" e o voltar leva ao site; o botão diz o que falta marcar; data/hora/local com "ver como
  chegar"; "Recebemos" tem link "Alterar resposta" e mostra a restrição. Página de erro em
  português (`app/error.tsx`). **Presentes**: quem sai do Mercado Pago sem pagar lê "Pagamento não
  concluído, nada foi cobrado" (não mais "Quase lá"); cota livre acima de R$ 20 mil avisa para
  falar com os noivos. **Celular/acessibilidade**: sem rolagem lateral em 320px (galeria);
  cabeçalho escondido não pega toque nem foco; cada presente conta uma vez só no Tab; foto da capa
  com prioridade; passarinho de 93KB → 12KB; contraste do fecho do Guia.
- 17/11/2026 — Presentes pagos pelo Mercado Pago (specs/008): o formulário leva ao checkout do MP
  (Pix ou cartão), o webhook grava o pagamento, a volta mostra aprovado/pendente/recusado, o
  presente pago vira "Presenteado" e `/noivos` ganhou a aba "Presentes" (total, quem deu,
  recadinho). Sem e-mail no formulário. WhatsApp dos noivos no ar
  (75 99941-4200).

- 17/11/2026 — Programação ganhou vida ao descer: o fio da linha do tempo se enche de azul, os
  pontos se acendem e os ícones são traçados à tinta por cima de um rascunho claro. As etiquetas
  dos presentes balançam no fio com o mesmo vento do Traje (`lib/vento.ts`) e endireitam no toque.
  Nada se mexe com "Reduzir movimento".
- 17/11/2026 — "Dúvidas" respondidas: cerimônia ao ar livre (sim) e estacionamento (sim). Saíram
  crianças, hospedagem, lista de presentes e o "Fale direto com a gente" do fim da seção.
- 17/11/2026 — Saiu o bloco "Você vem?" da home. Confirmar presença fica no botão "Eu vou!" da
  capa e no item "Confirmar presença" do menu, que agora abre direto `/confirmar`.
- 17/11/2026 — Presentes viraram etiquetas de papel (versão B): furinho com fio dourado, levemente
  tortas como as polaroids, com um desenho de traço de cada item no lugar da foto (o mesmo traço
  da Programação). A etiqueta inteira é o toque; a cota lua de mel é uma etiqueta deitada. Vale
  para a home, `/presentes` (agrupada por categoria) e a página de cada presente.
- 17/11/2026 — "Traje" em versão "caderno da costureira": recadinhos com setinha à mão nas roupas
  (em `dressCode.trajes[].notas`), cores a evitar como retalhos picotados presos com alfinete e
  X à mão, dicas de verão com divisor ondulado e sublinhado dourado, borboleta no canto. Um vento
  leve passa pelo cartão (cabides, saia e retalhos balançam; a borboleta bate as asas), só com o
  cartão na tela e nunca com "Reduzir movimento".
- 16/11/2026 — Contagem da capa com segundos (dias · horas · min · seg); o número desce de leve
  ao trocar (sem animação com "Reduzir movimento").
- 16/11/2026 — Barra de atalhos do rodapé removida (cara de aplicativo). No lugar, a data no
  cabeçalho do topo com dois tracinhos ao lado: tocando, abre a lista de seções e leva até a
  escolhida (o cabeçalho some ao descer e volta ao subir). Nomes da capa e da prévia do link em
  caligrafia (Allura); foto da capa de volta à tela inteira (640px).

- 16/11/2026 — Capa com "Eu vou!" e "Como chegar" lado a lado (abre a gaveta da rota). Depois do
  prazo do RSVP (03/01) o site troca sozinho o destaque: "Como chegar" vira o botão cheio e o outro
  vira "Minha resposta". Nova ordem: Programação e Traje juntos (mesmo fundo), depois Como chegar.

- 16/11/2026 — "Traje" virou cartão irmão da Programação (versão B): moldura recortada, vestido e
  terno desenhados no cabide ("terno opcional"), cores a evitar separadas em "Da noiva" e "Das
  madrinhas" com risco, e as dicas de verão em ícones. Legendas em `dressCode` (`lib/conteudo.ts`).

- 16/11/2026 — "O dia" na versão D: cartão "Programação" igual ao impresso (moldura recortada,
  título cursivo, ícones) e o local com croqui desenhado e a gaveta "Como chegar" (Google Maps,
  Waze, Uber, copiar endereço). Saiu o "Salvar na agenda" desse bloco.

- 16/11/2026 — Textos dos cartões impressos no site: programação com os 5 momentos (boas-vindas,
  cerimônia, serviço volante, jantar, sobremesas), traje Social com as cores a evitar (o site
  sugeria azul, que é das madrinhas) e a dica de verão, e a seção "Guia do convidado".

- 16/11/2026 — Revisão de UX (specs/007): capa corrigida com "Reduzir movimento" (antes ficava
  vazia), data/local/"Eu vou!" na primeira tela, bloco "O dia" (programação, mapa, Google Maps,
  Waze, copiar endereço, traje, salvar na agenda), nova ordem da home, seção "Dúvidas" com
  WhatsApp, cota lua de mel de valor livre, presentes em linhas na home, valores sem centavos,
  cores do traje com nome e menos caixa alta.

- 16/11/2026 — Lista de presentes enxuta: a home mostra só 6 destaques e o botão "Ver lista
  completa"; a lista inteira foi para `/presentes`, em linhas compactas, com filtro por categoria,
  ordem por preço e os já presenteados no fim.
- 16/11/2026 — No ar: site na Vercel (https://casamento-cavi.vercel.app) com o banco Neon; GitHub
  Pages só redireciona os QR (conferido com `scripts/checar-redirecionamento.mjs`); Next.js 16.4.6.
- 16/11/2026 — specs/006 no código: site preparado para a Vercel, banco Neon + Drizzle com
  migrations, RSVP gravando (por pessoa, restrição alimentar, prazo 03/01), `/noivos` com senha
  única e dados no banco (importa a cópia antiga), GitHub Pages pronto para só redirecionar.
- 16/11/2026 — Área dos noivos ganhou Checklist (tarefas por etapa e categoria, "resolver agora"),
  Notas, contagem de dias no resumo e orçamento com contratado × estimativa. Site com o horário do
  convite (boas-vindas 15h30, cerimônia 16h20) e campo de restrição alimentar no RSVP (só visual).
- 16/11/2026 — Envelope de abertura desligado por enquanto (`ENVELOPE_LIGADO` em
  `lib/convite-aberto.ts`); "Victória" e "Carlos" se escrevem juntos na capa.
- 16/11/2026 — Lista de presentes com 62 objetos em 6 categorias (R$ 100 a R$ 2.800), filtro por
  categoria e borboleta no lugar das fotos aleatórias.
- 16/11/2026 — Área dos noivos em `/noivos`: resumo, convidados (titular, pessoas, WhatsApp, lado,
  resposta) e orçamento (previsto, pago, vencimento, lista sugerida), salvos no aparelho.
