/**
 * Todo o conteúdo editável do site num lugar só (specs/001 "Conteúdo do site").
 * Fotos ficam em /public (caminho por `publico`).
 */

/** Caminho de arquivo de /public. Era onde entrava o prefixo /casamento do GitHub Pages; na Vercel não há prefixo. */
export const publico = (caminho: string) => caminho;

/** Chegada (boas-vindas), como aparece nos textos. Mude junto com `casamento.inicio`. */
const hora = "15h30";
/** Início da cerimônia na ilha, igual ao convite impresso. */
const cerimonia = "16h20";

export const casamento = {
  /** Ordem dos nomes em todo o site: Victória primeiro. */
  primeiro: "Victória",
  segundo: "Carlos",
  casalCurto: "Victória & Carlos",
  monograma: { a: "V", b: "C" },
  /** 23/01/2027 (sábado) 15h30, boas-vindas, horário de Brasília. Mude junto com `hora`. */
  inicio: "2027-01-23T15:30:00-03:00",
  fim: "2027-01-24T02:00:00-03:00",
  dataCurta: "23.01.2027",
  dataCapa: "23 · 01 · 2027",
  hora,
  cerimonia,
  dataPorExtenso: "23 de janeiro",
  hashtag: "#Cavi2027",
  prazoRsvp: "3 de janeiro de 2027",
  /** Último instante em que o convidado ainda pode responder (o servidor recusa depois). */
  fimRsvp: "2027-01-03T23:59:59-03:00",
  local: {
    nome: "Campestre",
    cidade: "Feira de Santana, BA",
    endereco: "R. Rubens Francisco Dias, 2101 — Papagaio",
    cidadeCep: "Feira de Santana / BA · CEP 44059-370",
    referencia: "Rua Zeus, entre os condomínios Aquarela Ville e Amarilis",
  },
  /** Foto real (recortada: sem parte do céu, para o casal ficar acima do cartão). */
  fotoCapa: publico("/fotos/capa.jpg"),
};

/**
 * Convite enviado pelo WhatsApp a partir de /noivos: a arte do impresso (recortada do PDF, uma
 * das duas por folha) vai como foto, com a mensagem e o link pessoal na legenda.
 */
export const conviteDigital = {
  imagem: publico("/fotos/convite.jpg"),
  mensagem: (titular: string, link: string) =>
    `Olá, ${titular}! Com muita alegria, convidamos vocês para o nosso casamento. 💙\n\n` +
    `Confirme sua presença até ${casamento.prazoRsvp} e veja todos os detalhes aqui:\n${link}\n\n` +
    `${casamento.casalCurto} · ${casamento.hashtag}`,
};

/** Música que começa ao abrir a cortina (components/cortina.tsx); toca em loop. */
export const musica = publico("/musica/iris.mp3");

export const enderecoCompleto = `${casamento.local.nome} — ${casamento.local.endereco}, ${casamento.local.cidadeCep}`;
const buscaMapa = encodeURIComponent(
  "R. Rubens Francisco Dias, 2101, Papagaio, Feira de Santana - BA, 44059-370",
);
export const mapaRota = `https://www.google.com/maps/dir/?api=1&destination=${buscaMapa}`;
export const mapaWaze = `https://waze.com/ul?q=${buscaMapa}&navigate=yes`;
export const mapaUber = `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${buscaMapa}`;

/** Programação do dia, igual ao cartão "Programação" impresso (bloco "O dia", após a capa). */
export type IconePrograma = "tacas" | "aliancas" | "cloche" | "talheres" | "bolo";
export const programa: { hora: string; titulo: string; detalhe: string; icone: IconePrograma }[] = [
  { hora, titulo: "Boas-vindas", detalhe: "Chegue com calma e aproveite um drink fresquinho", icone: "tacas" },
  { hora: cerimonia, titulo: "Cerimônia", detalhe: "O momento do sim", icone: "aliancas" },
  { hora: "Em seguida", titulo: "Serviço volante", detalhe: "Petiscos e banda ao vivo, entre brindes e abraços", icone: "cloche" },
  { hora: "Depois", titulo: "Jantar", detalhe: "Um buffet para saborearmos juntos", icone: "talheres" },
  { hora: "Para fechar", titulo: "Sobremesas", detalhe: "Uma mesa doce para adoçar a noite", icone: "bolo" },
];

/**
 * "Guia do convidado", igual ao cartão impresso. `icone` é o nome do ícone em
 * components/site/guia.tsx.
 */
export const guiaConvidado: { icone: string; texto: string }[] = [
  { icone: "envelope", texto: "O convite é pessoal: valem os nomes do envelope" },
  { icone: "relogio", texto: "Chegue no horário, queremos você no sim" },
  { icone: "igreja", texto: "Participe também da cerimônia" },
  { icone: "camera", texto: "Deixe o caminho livre para os fotógrafos" },
  { icone: "coracao", texto: "Gentileza com todos, sempre" },
  { icone: "sol", texto: "Só boas palavras e boas energias" },
  { icone: "flor", texto: "A decoração fica para o fim da festa" },
  { icone: "pessoas", texto: "Não vá embora sem se despedir de nós" },
];
export const guiaFecho = "E, acima de tudo, divirta-se muito!";

/**
 * Contato dos noivos para dúvidas (WhatsApp). Número só com DDI+DDD+número, sem espaço:
 * ex. "5575999999999". Vazio = o site mostra "[WhatsApp a definir]" no lugar do botão.
 */
export const contato = {
  nome: "Victória e Carlos",
  whatsapp: "5575999414200",
};
/**
 * Pix direto para os noivos (specs/009): o site monta o QR e o "copia e cola" com esta chave.
 * `titular` aparece para o convidado conferir; `nome` (até 25 letras) e `cidade` (até 15) vão
 * dentro do código, sem acento (o app do banco mostra o nome cadastrado na chave).
 */
export const pix = {
  chave: "carlosslimajr@gmail.com",
  titular: "Carlos Sergio Lima da Conceição Junior",
  nome: "Carlos Sergio L C Junior",
  cidade: "Feira de Santana",
};
/** Só abre a conversa, sem mensagem pronta: quem escreve é o convidado. */
export const linkWhatsapp = () => (contato.whatsapp ? `https://wa.me/${contato.whatsapp}` : null);

/**
 * Aviso no topo da confirmação, acima dos nomes: convidado não convida, e a entrada é pela
 * lista de confirmados.
 */
export const avisoConvite = [
  "Este convite é pessoal e vale só para os nomes abaixo.",
  `A entrada é feita pela lista de presença, por isso a confirmação é necessária. Confirme até ${casamento.prazoRsvp}.`,
];

/**
 * Perguntas frequentes (o que já foi decidido: lista fechada, prazo do RSVP, ao ar livre).
 * `whatsapp`: texto de um link para o WhatsApp dos noivos, no fim da resposta.
 */
export const duvidas: { pergunta: string; resposta: string; whatsapp?: string }[] = [
  {
    pergunta: "Posso levar acompanhante?",
    resposta:
      "O convite é pessoal e vale só para os nomes que aparecem na confirmação. Pedimos, com carinho, que não estenda o convite a outras pessoas. Se tiver alguma dúvida sobre o seu convite, ",
    whatsapp: "fale com a gente",
  },
  {
    pergunta: "Até quando confirmo presença?",
    resposta: "Até 3 de janeiro de 2027, aqui mesmo no site, com o seu nome ou o código do convite. Dá para mudar a resposta até esse dia.",
  },
  {
    pergunta: "A cerimônia é ao ar livre?",
    resposta:
      "Sim! Janeiro é verão: tecidos leves e saltos grossos ou tipo bloco deixam o dia mais confortável.",
  },
  { pergunta: "Tem estacionamento?", resposta: "Sim, o Campestre tem estacionamento." },
];

/** "Nossa história" em trechos; alinhamento alterna esquerda/direita. */
export const historia: { linhas: string[]; borboleta?: boolean }[] = [
  {
    linhas: [
      "A gente se encontrou cedo demais para entender o que era.",
      "Viramos amigos. Mas alguma coisa ficou.",
    ],
  },
  {
    linhas: [
      "Quatro anos depois, uma conversa recomeçou exatamente onde tinha parado.",
      "E dessa vez não deu para fingir que era só amizade.",
    ],
  },
  {
    linhas: ["Teve um filme. Teve um cinema. Teve uma noite que nunca mais terminou."],
    borboleta: true,
  },
  {
    linhas: [
      "Dez anos depois daquele primeiro *oi*, ele perguntou.",
      "Ela já sabia a resposta desde 2015.",
    ],
  },
];
export const historiaFecho = "Agora só falta você.";

export const galeria = {
  /**
   * Na tela, três polaroids revezam as fotos (a 1ª, 4ª, 7ª… na grande; as outras nas pequenas);
   * todas aparecem em "Ver todas as fotos".
   */
  fotos: [
    "Victória e Carlos abraçados na sala, olhando um para o outro",
    "Em preto e branco, os dois passando pela mesa redonda da sala",
    "De mãos dadas na porta da casa, entre dois vasos de cróton",
    "Caminhando de mãos dadas diante da casa, o vestido e o cabelo ao vento",
    "Em preto e branco, sentados na mureta da varanda, rindo",
    "No deck entre as folhas, Carlos beija a testa de Victória",
    "Abraçados no deck, contra o sol do fim de tarde e o lago ao fundo",
    "Caminhando na grama com a luz dourada, a palmeira e a casa atrás",
    "Sentados no píer com o cachorro, sorrindo",
    "No barco, Victória rindo com o dedo no queixo de Carlos",
    "Em preto e branco, abraçados de pé no barco sobre o lago",
    "No barco ao entardecer, os dois sorrindo com o cachorro no colo",
    "Beijo no píer ao anoitecer, ao lado do poste aceso",
  ].map((alt, i) => ({ src: publico(`/fotos/pre-${String(i + 1).padStart(2, "0")}.jpg`), alt })),
};

/** Igual ao cartão "Traje" impresso. */
export type DesenhoTraje = "vestido" | "camisa";
export type IconeDica = "tecido" | "salto" | "sol";

/**
 * Cartão "Traje" (caderno da costureira, specs/007): roupas no cabide com recadinhos à mão,
 * cores a evitar como retalhos presos com alfinete, e as dicas de verão em ícones.
 */
export const dressCode = {
  traje: "Social",
  /** Legenda de cada desenho (roupa no cabide, sem pessoas) e os dois recadinhos com setinha:
   *  o de cima e o de baixo, cada um em duas linhas curtas (o desenho não quebra linha sozinho). */
  trajes: [
    {
      desenho: "vestido" as DesenhoTraje,
      legenda: "vestido",
      detalhe: "",
      notas: [
        ["fluido,", "que balança"],
        ["qualquer", "comprimento"],
      ],
    },
    {
      desenho: "camisa" as DesenhoTraje,
      legenda: "camisa social",
      detalhe: "",
      notas: [
        ["tecido leve,", "é verão!"],
        ["manga longa", "ou dobrada"],
      ],
    },
  ],
  pedido: "Com carinho, pedimos que evitem:",
  /** Cores a EVITAR, agrupadas pelo motivo, com o nome embaixo de cada bolinha (no celular não
   *  tem "passar o mouse"). */
  evitar: [
    {
      grupo: "Da noiva",
      cores: [
        { nome: "branco", cor: "#FFFFFF" },
        { nome: "off-white", cor: "#F6F2E9" },
        { nome: "creme", cor: "#EFE4C8" },
        { nome: "nude", cor: "#E3C8B3" },
      ],
    },
    {
      grupo: "Das madrinhas",
      cores: [
        { nome: "azul", cor: "#2E6A9E" },
        { nome: "azul claro", cor: "#A8C1D7" },
      ],
    },
  ],
  dicasTitulo: "Para o calor de janeiro",
  dicas: [
    { icone: "tecido" as IconeDica, texto: "Tecido leve" },
    { icone: "salto" as IconeDica, texto: "Salto grosso ou bloco" },
    { icone: "sol" as IconeDica, texto: "Fim de tarde de verão" },
  ],
};

/** Ordem das categorias = ordem dos filtros na lista de presentes. */
export const categoriasPresente = ["Cozinha", "Eletrodomésticos", "Eletroportáteis", "Mesa", "Quarto e banho", "Casa", "Mimos e vales"] as const;
export type CategoriaPresente = (typeof categoriasPresente)[number];

export type Presente = {
  id: string;
  nome: string;
  categoria: CategoriaPresente;
  /** Centavos. */
  valor: number;
  /** Foto real do item (ex.: publico("/presentes/air-fryer.jpg")). Sem foto, entra a estampa. */
  foto?: string;
  /** Centavos de cada cota (specs/010). Com cota, o convidado dá uma ou mais e o item só fica presenteado com todas pagas. */
  cota?: number;
  /** Itens com cota: quantas já foram pagas (lido do banco no servidor). */
  cotasPagas?: number;
  presenteado: boolean;
};

/**
 * Presentes divididos em cotas (specs/010): id → valor de cada cota, em reais. O valor do item
 * precisa ser múltiplo da cota (geladeira R$ 4.000 = 8 cotas de R$ 500).
 */
const cotas: Record<string, number> = { geladeira: 500, fogao: 400 };

/** Quantas cotas o item tem (0 = sem cotas). */
export const totalCotas = (p: Pick<Presente, "valor" | "cota">) => (p.cota ? Math.floor(p.valor / p.cota) : 0);

/** "1 cota" / "3 cotas". */
export const nCotas = (n: number) => `${n} ${n === 1 ? "cota" : "cotas"}`;

/** [id, nome, valor em reais (null = a definir: o item fica fora da lista), foto opcional] */
type Item = [string, string, number | null, string?];
const categoria = (nome: CategoriaPresente, itens: Item[]): Presente[] =>
  itens.flatMap(([id, nomeItem, reais, arquivo]) => (reais === null ? [] : [{
    id,
    nome: nomeItem,
    categoria: nome,
    valor: reais * 100,
    foto: arquivo ? publico(`/presentes/${arquivo}`) : undefined,
    cota: cotas[id] ? cotas[id] * 100 : undefined,
    presenteado: false,
  }]));

/**
 * Presentes "virtuais": o convidado escolhe o objeto e paga por Pix ou cartão; o valor vai para
 * os noivos, que compram o item. Lista revista pelos noivos em 28/11/2026 (35 objetos); valor =
 * preço da Magazine Luiza em 28/11/2026 arredondado para cima até a dezena, mínimo R$ 100.
 * "Eletrodomésticos" (29/11/2026, a pedido da noiva): os grandes a preço cheio, "mesmo que ninguém
 * compre"; geladeira em cotas de R$ 500 e fogão (R$ 2.000) em 5 cotas de R$ 400 (`cotas`, specs/010), a lava-louças inteira. Sofá e mesa com cadeiras entram como cotas quando a lista aceitar cotas (PENDENCIAS.md).
 * "Mimos e vales": presentes de humor (o valor vai para os noivos); fotos escolhidas pelos noivos;
 * valores revistos pelos noivos em 29/11/2026 e baixados em 01/12/2026 (a maioria entre R$ 100 e
 * R$ 200, para caber na compra por impulso; os maiores a R$ 300).
 * Revisão dos noivos em 30/11/2026: novos modelos, preços e fotos; itens "a definir" marcados com TODO.
 * Foto: salve em public/presentes/ e ponha o nome do arquivo como 4º valor do item.
 */
export const presentes: Presente[] = [
  ...categoria("Cozinha", [
    ["panos-de-prato", "Kit de panos de prato (12)", 130, "panos-de-prato.webp"],
    ["utensilios-silicone", "Kit de utensílios de silicone Tramontina Softta (7 peças)", 110, "utensilios-silicone.webp"],
    ["formas-de-bolo", "Jogo de formas antiaderentes Tramontina (3 peças)", 130, "formas-de-bolo.webp"],
    ["cuscuzeira", "Cuscuzeira", 140, "cuscuzeira.webp"],
    ["garrafa-termica", "Garrafa térmica de café (1 L)", 150, "garrafa-termica.webp"],
    ["kit-temperos", "Porta-temperos giratório", 100, "kit-temperos.webp"],
    ["tigelas-de-vidro", "Jogo de tigelas de vidro (6)", 100, "tigelas-de-vidro.webp"],
    ["assadeiras", "Jogo de assadeiras Marinex (3)", 150, "assadeiras.webp"],
    ["frigideira", "Jogo de frigideiras antiaderentes (3)", 150, "frigideira.webp"],
    ["escorredor", "Escorredor de louça inox", 220, "escorredor.webp"],
    ["tabua-de-corte", "Kit de tábuas de corte (2)", 180, "tabua-de-corte.webp"],
    ["lixeira-cozinha", "Kit de lixeiras inox com pedal (2)", 150, "lixeira-cozinha.webp"],
    ["potes-de-vidro", "Jogo de potes herméticos de vidro (7)", 150, "potes-de-vidro.webp"],
    ["organizadores-salada", "Kit organizadores de geladeira e secador de salada (3)", 190, "organizadores-salada.webp"],
    ["wok", "Wok antiaderente com tampa", 170, "wok.webp"],
    // TODO preço e foto: modelo novo a definir pelos noivos; sem preço, fica fora da lista.
    ["jogo-de-panelas", "Jogo de panelas antiaderente", null],
  ]),
  ...categoria("Eletrodomésticos", [
    ["geladeira", "Geladeira frost free", 4000, "geladeira.webp"],
    ["fogao", "Fogão 5 bocas inox", 2000, "fogao.webp"],
    ["lava-loucas", "Lava-louças 14 serviços", 4000, "lava-loucas.webp"],
  ]),
  ...categoria("Eletroportáteis", [
    ["chaleira", "Chaleira elétrica inox", 150, "chaleira.webp"],
    ["torradeira", "Torradeira", 140, "torradeira.webp"],
    ["pipoqueira", "Pipoqueira elétrica", 170, "pipoqueira.webp"],
    ["sanduicheira", "Sanduicheira e grill", 150, "sanduicheira.webp"],
    ["espremedor", "Espremedor de laranja elétrico", 140, "espremedor.webp"],
    ["ferro-de-passar", "Ferro de passar a vapor", 140, "ferro-de-passar.webp"], // TODO foto nova (preço fica)
    ["liquidificador", "Liquidificador", 180, "liquidificador.webp"], // TODO foto nova a definir (a atual é provisória)
    ["processador", "Processador de alimentos", 260, "processador.webp"],
    ["cafeteira", "Cafeteira de cápsulas", 370, "cafeteira.webp"],
    ["air-fryer", "Air fryer oven Electrolux por Rita Lobo 12 L (grafite)", 500, "air-fryer.webp"],
    ["panela-pressao-eletrica", "Panela de pressão elétrica (6 L)", 430, "panela-pressao-eletrica.webp"],
    ["alexa", "Alexa com tela (Echo Show 5)", 500, "alexa.jpg"],
  ]),
  ...categoria("Mesa", [
    ["copos", "Jogo de copos de vidro (12)", 100, "copos.webp"],
    ["xicaras", "Jogo de xícaras de café (6)", 130, "xicaras.webp"],
    ["tacas-de-vinho", "Jogo de taças de vinho (6)", 150, "tacas-de-vinho.webp"],
    ["faqueiro", "Faqueiro Tramontina Laguna com facas de churrasco (42 peças)", 170, "faqueiro.webp"],
    ["aparelho-de-jantar", "Aparelho de jantar Porto Brasil Orgânico Petroleum (30 peças)", 530, "aparelho-de-jantar.webp"],
    ["sobremesa-lyor", "Conjunto de sobremesa Lyor em vidro cristal (5 peças)", 100, "sobremesa-lyor.webp"],
    // Incluídos em 01/12/2026: preço do anúncio arredondado para cima até a dezena (mínimo R$ 100).
    ["jogo-americano", "Jogo americano com guardanapos (8 peças)", 100, "jogo-americano.webp"],
    ["boleira", "Prato para bolo com pé e tampa de vidro", 110, "boleira.webp"],
    ["kit-mesa-posta", "Kit mesa posta Lyor em cristal (5 peças)", 130, "kit-mesa-posta.webp"],
  ]),
  ...categoria("Quarto e banho", [
    ["jogo-de-cama-200", "Jogo de cama king 200 fios estampado", 430, "jogo-de-cama-200.webp"],
    ["jogo-de-cama-malha", "Jogo de cama queen de malha", 180], // estimado: falta preço real e foto
    ["toalhas-de-banho", "Jogo de toalhas de banho (5 peças)", 300, "toalhas-de-banho.webp"],
    ["jogo-de-cama-300", "Jogo de cama queen 300 fios", 290, "jogo-de-cama-300.webp"],
    ["edredom", "Edredom queen", 230, "edredom.webp"],
    ["jogo-de-cama-queen", "Jogo de cama queen 400 fios", 380, "jogo-de-cama-queen.webp"],
  ]),
  ...categoria("Casa", [
    ["caixa-de-ferramentas", "Caixa de ferramentas (129 peças)", 150, "caixa-de-ferramentas.jpg"],
  ]),
  ...categoria("Mimos e vales", [
    ["primeiro-almoco", "Primeiro almoço da casa", 150, "primeiro-almoco.jpg"],
    ["so-vim-pela-comida", "Só vim pela comida", 120, "so-vim-pela-comida.jpg"],
    ["tapete-da-porta", "Tapete da porta: limpou o pezinho?", 100, "tapete-da-porta.jpg"],
    ["cuscuz-do-mes", "Cuscuz de todo dia por um mês", 100, "cuscuz-do-mes.jpg"],
    ["noite-de-jogos", "Vale noite de jogos", 150, "noite-de-jogos.jpg"],
    ["bolo-da-noiva", "Vale bolo feito pela noiva", 200, "bolo-da-noiva.jpg"],
    ["pizza-da-mudanca", "Pizza do dia da mudança", 100, "pizza-da-mudanca.jpg"],
    ["almoco-de-domingo", "Convite para o almoço de domingo", 200, "almoco-de-domingo.jpg"],
    ["vale-churrasco", "Vale churrasco dos noivos", 300, "vale-churrasco.jpg"],
    ["gasolina-da-viagem", "Gasolina da primeira viagem a dois", 150, "gasolina-da-viagem.jpg"],
    // Fora da lista desde 01/12/2026 (decisão dos noivos); para voltar, ponha um preço no lugar do null.
    ["quarto-de-visita", "Reserva de um fim de semana no quarto de visita", null, "quarto-de-visita.jpg"],
    ["primeiro-boleto", "Primeiro boleto a dois", 300, "primeiro-boleto.jpg"],
    ["ceia-de-natal", "Vale ceia de Natal na casa nova", 300, "ceia-de-natal.jpg"],
  ]),
];

/**
 * Lista de presentes aberta? Enquanto `false`, a seção e /presentes mostram etiquetas em branco com
 * "em breve" (sem nome, preço nem link) e o pagamento fica recusado no servidor. Para liberar: `true`.
 */
export const presentesAbertos = true;
/** O texto da seção enquanto a lista está fechada. */
export const avisoPresentesEmBreve = "Estamos escolhendo cada presente com carinho. A lista abre em breve.";

/**
 * Presentes em destaque na página inicial (ids da lista acima, nesta ordem; o ideal são 4 ou 6).
 * Os mais em conta com um vale de brincadeira no meio (pedido dos noivos, 29/11/2026); nada caro
 * aqui, que assusta. A lista completa fica em /presentes. O que for sendo dado sai e dá lugar ao
 * presente livre mais em conta (sem cota), para a página inicial nunca ficar com buraco.
 */
export const destaquesPresente = [
  "copos",
  "bolo-da-noiva",
  "chaleira",
  "cuscuzeira",
  "tacas-de-vinho",
  "xicaras",
];

/** "R$ 450" quando é valor redondo, "R$ 49,90" quando tem centavos. */
export const formatarValor = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: centavos % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });

/**
 * Presente de valor livre: o convidado escolhe quanto manda (para a lua de mel). Tem página
 * própria em /presentes/livre/, fora da lista de objetos.
 */
export const presenteLivre = {
  id: "livre",
  nome: "Cota lua de mel",
  texto: "Prefere não escolher um objeto? Mande o valor que quiser para a nossa lua de mel.",
  /** Em reais: os botões de valor rápido. */
  sugestoes: [250, 500, 750, 1000],
  /** Em reais. */
  minimo: 20,
  /** Em reais: acima disso, só falando com os noivos. */
  maximo: 20000,
};

/** Presente pelo id da URL: um da lista ou a cota livre (valor `null`: o convidado escolhe). */
export function acharPresente(id: string): { id: string; nome: string; valor: number | null; cota?: number; presenteado: boolean } | undefined {
  if (id === presenteLivre.id) return { id, nome: presenteLivre.nome, valor: null, presenteado: false };
  return presentes.find((p) => p.id === id);
}
/** Nome do presente para um pagamento: "Geladeira frost free (2 cotas)" nos itens com cota (specs/010). */
export function nomeComCotas(id: string, centavos: number) {
  const p = acharPresente(id);
  if (!p) return id;
  return p.cota ? `${p.nome} (${nCotas(Math.round(centavos / p.cota))})` : p.nome;
}
/** Todos os ids com página (lista + cota livre), para o generateStaticParams. */
export const idsPresentes = () => [...presentes.map((p) => ({ id: p.id })), { id: presenteLivre.id }];

/** Depois disso o convidado não muda mais a resposta (specs/006 FR-009); os noivos podem. */
export const prazoEncerrado = (agora = Date.now()) => agora > new Date(casamento.fimRsvp).getTime();

