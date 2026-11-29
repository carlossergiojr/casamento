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
export const categoriasPresente = ["Cozinha", "Eletroportáteis", "Mesa", "Quarto e banho"] as const;
export type CategoriaPresente = (typeof categoriasPresente)[number];

export type Presente = {
  id: string;
  nome: string;
  categoria: CategoriaPresente;
  /** Centavos. */
  valor: number;
  /** Foto real do item (ex.: publico("/presentes/air-fryer.jpg")). Sem foto, entra a estampa. */
  foto?: string;
  presenteado: boolean;
};

/** [id, nome, valor em reais, foto opcional] */
type Item = [string, string, number, string?];
const categoria = (nome: CategoriaPresente, itens: Item[]): Presente[] =>
  itens.map(([id, nomeItem, reais, arquivo]) => ({
    id,
    nome: nomeItem,
    categoria: nome,
    valor: reais * 100,
    foto: arquivo ? publico(`/presentes/${arquivo}`) : undefined,
    presenteado: false,
  }));

/**
 * Presentes "virtuais": o convidado escolhe o objeto e paga por Pix ou cartão; o valor vai para
 * os noivos, que compram o item. Lista revista pelos noivos em 28/11/2026 (35 objetos, R$ 120–600);
 * valores ainda aproximados, os preços reais e as fotos vêm depois. Geladeira, sofá e mesa com
 * cadeiras entram como cotas quando a lista aceitar cotas (ver PENDENCIAS.md).
 * Foto: salve em public/presentes/ e ponha o nome do arquivo como 4º valor do item.
 */
export const presentes: Presente[] = [
  ...categoria("Cozinha", [
    ["panos-de-prato", "Kit de panos de prato", 100],
    ["utensilios-silicone", "Kit de utensílios de silicone", 120],
    ["formas-de-bolo", "Jogo de formas de bolo", 120],
    ["cuscuzeira", "Cuscuzeira", 120],
    ["garrafa-termica", "Garrafa térmica de café", 120],
    ["kit-temperos", "Kit de temperos com suporte giratório", 120],
    ["canecas", "Jogo de canecas (6)", 120],
    ["tigelas-de-vidro", "Jogo de tigelas de vidro", 120],
    ["assadeiras", "Kit de assadeiras de vidro", 130],
    ["frigideira", "Frigideira antiaderente", 150],
    ["escorredor", "Escorredor de louça", 150],
    ["tabua-de-corte", "Kit de tábuas de corte", 150],
    ["lixeira-cozinha", "Lixeira inox com pedal", 150],
    ["potes-de-vidro", "Jogo de potes herméticos", 180],
    ["wok", "Wok antiaderente", 200],
    ["jogo-de-panelas", "Jogo de panelas antiaderente", 450],
  ]),
  ...categoria("Eletroportáteis", [
    ["chaleira", "Chaleira elétrica", 150],
    ["torradeira", "Torradeira", 150],
    ["pipoqueira", "Pipoqueira elétrica", 150],
    ["sanduicheira", "Sanduicheira e grill", 180],
    ["espremedor", "Espremedor de laranja elétrico", 180],
    ["ferro-de-passar", "Ferro de passar a vapor", 200],
    ["liquidificador", "Liquidificador", 250],
    ["processador", "Processador de alimentos", 350],
    ["cafeteira", "Cafeteira de cápsulas", 400],
    ["air-fryer", "Air fryer", 500],
  ]),
  ...categoria("Mesa", [
    ["copos", "Jogo de copos", 120],
    ["xicaras", "Jogo de xícaras", 150],
    ["tacas-de-vinho", "Jogo de taças de vinho", 250],
    ["faqueiro", "Faqueiro", 300],
    ["aparelho-de-jantar", "Aparelho de jantar", 600],
  ]),
  ...categoria("Quarto e banho", [
    ["toalhas-de-banho", "Jogo de toalhas de banho", 250],
    ["jogo-de-cama-300", "Jogo de cama 300 fios", 300],
    ["edredom", "Edredom", 350],
    ["jogo-de-cama-queen", "Jogo de cama 400 fios", 400],
  ]),
];

/**
 * Lista de presentes aberta? Enquanto `false`, a seção e /presentes mostram etiquetas em branco com
 * "em breve" (sem nome, preço nem link) e o pagamento fica recusado no servidor. Para liberar: `true`.
 */
export const presentesAbertos = false;
/** O texto da seção enquanto a lista está fechada. */
export const avisoPresentesEmBreve = "Estamos escolhendo cada presente com carinho. A lista abre em breve.";

/**
 * Presentes em destaque na página inicial (ids da lista acima, nesta ordem; o ideal são 4 ou 6).
 * A lista completa fica em /presentes.
 */
export const destaquesPresente = [
  "air-fryer",
  "jogo-de-cama-queen",
  "aparelho-de-jantar",
  "cafeteira",
  "tacas-de-vinho",
  "jogo-de-panelas",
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
  sugestoes: [100, 200, 300, 500],
  /** Em reais. */
  minimo: 20,
  /** Em reais: acima disso, só falando com os noivos. */
  maximo: 20000,
};

/** Presente pelo id da URL: um da lista ou a cota livre (valor `null`: o convidado escolhe). */
export function acharPresente(id: string): { id: string; nome: string; valor: number | null; presenteado: boolean } | undefined {
  if (id === presenteLivre.id) return { id, nome: presenteLivre.nome, valor: null, presenteado: false };
  return presentes.find((p) => p.id === id);
}
/** Todos os ids com página (lista + cota livre), para o generateStaticParams. */
export const idsPresentes = () => [...presentes.map((p) => ({ id: p.id })), { id: presenteLivre.id }];

/** Depois disso o convidado não muda mais a resposta (specs/006 FR-009); os noivos podem. */
export const prazoEncerrado = (agora = Date.now()) => agora > new Date(casamento.fimRsvp).getTime();

