import { EventShow, GalleryItem } from "../types/events";
import { SITE_IMAGES } from "../utils/imageFallback";

export const galleries: GalleryItem[] = [
  {
    id: 1,
    title: "Festa do Rosário e Folia de Reis",
    date: "06 de Janeiro / Outubro",
    location: "Sede Moçambique",
    cover: SITE_IMAGES.festaRosario,
    description: "A principal festividade do calendário da congada, celebrando com profunda devoção Nossa Senhora do Rosário e São Benedito. A comunidade se une em orações, cortejos e cânticos ancestrais com as cores azul e rosa do Terno de Moçambique Estrela Guia, colorindo e emocionando as ruas do bairro São Jorge.",
    images: [
      SITE_IMAGES.festaRosario,
      SITE_IMAGES.instrumentoTambores,
      SITE_IMAGES.conscienciaNegra,
      SITE_IMAGES.heroBanner
    ]
  },
  {
    id: 2,
    title: "Oficina de Percussão",
    date: "Todo Sábado",
    location: "Ponto de Cultura",
    cover: SITE_IMAGES.oficinaPercussao,
    description: "Um espaço pedagógico e cultural de transmissão oral de saberes musicais. Nossas oficinas promovem o aprendizado dos ritmos tradicionais, toques de caixas e do gungunar dos tambores, conectando crianças, jovens e adultos com a pulsação ancestral de nosso patrimônio.",
    images: [
      SITE_IMAGES.oficinaPercussao,
      SITE_IMAGES.projetoProMirim,
      SITE_IMAGES.instrumentoTambores
    ]
  },
  {
    id: 3,
    title: "Consciência Negra",
    date: "Novembro",
    location: "Praça Tubal Vilela",
    cover: SITE_IMAGES.conscienciaNegra,
    description: "Apresentações públicas, rodas de conversa e atos de celebração que exaltam a resistência espiritual e cultural da população negra. Realizamos manifestações que fortalecem a identidade afro-brasileira e defendem a igualdade social e o respeito em Uberlândia.",
    images: [
      SITE_IMAGES.conscienciaNegra,
      SITE_IMAGES.festaRosario,
      SITE_IMAGES.acaoSolidaria
    ]
  },
  {
    id: 4,
    title: "Ação Solidária Comunitária",
    date: "Dezembro",
    location: "Bairro São Jorge",
    cover: SITE_IMAGES.acaoSolidaria,
    description: "Nosso compromisso social direto com o bem-estar de nossa comunidade. Realizamos a distribuição recorrente de alimentos, kits de higiene e agasalhos para as famílias em situação de vulnerabilidade no entorno de nossa sede, promovendo auxílio urgente e afeto.",
    images: [
      SITE_IMAGES.acaoSolidaria,
      SITE_IMAGES.projetoMaosAmigas,
      SITE_IMAGES.projetoOficinas
    ]
  },
  {
    id: 5,
    title: "Ensaio Geral do Terno",
    date: "Setembro",
    location: "Rua do Dólar, 290",
    cover: SITE_IMAGES.ensaioPercussao,
    description: "O momento sagrado em que todos os membros do Terno se encontram para alinhar o compasso dos tambores, afinar os cantos e ensaiar a marcha pelas ruas. Sob as orientações dos capitães, o ensaio geral prepara o espírito e a técnica da comunidade.",
    images: [
      SITE_IMAGES.ensaioPercussao,
      SITE_IMAGES.instrumentoTambores,
      SITE_IMAGES.festaRosario
    ]
  },
  {
    id: 6,
    title: "Roda de Capoeira",
    date: "Finais de Semana",
    location: "Ponto de Cultura",
    cover: SITE_IMAGES.rodaCapoeira,
    description: "Excelente exemplo de integração física, de defesa histórica e de ritmo. Preservando a capoeira como símbolo de resistência na periferia, ensinamos técnicas corporais, canto, instrumentalização (berimbau, atabaque, pandeiro) e socialização reflexiva.",
    images: [
      SITE_IMAGES.rodaCapoeira,
      SITE_IMAGES.projetoProMirim,
      SITE_IMAGES.conscienciaNegra
    ]
  },
  {
    id: 7,
    title: "Festa Junina do Moçambique Estrela Guia",
    date: "21 de Junho",
    location: "Quartel Estrela Guia",
    cover: SITE_IMAGES.festaJuninaCover,
    description: "Nossa grande celebração de São João na sede do Terno. Uma fogueira imensa, mastro dos santos padroeiros, quadrilha animada e barraquinhas com quitutes deliciosos que unem os moradores de Uberlândia em um momento alegre e acolhedor.",
    images: [
      SITE_IMAGES.festaJuninaCover,
      SITE_IMAGES.festaJuninaQuadrilha,
      SITE_IMAGES.festaJuninaCartaz,
      SITE_IMAGES.festaJuninaQuartel,
      SITE_IMAGES.festaJuninaComunidade,
      SITE_IMAGES.festaJuninaShow,
      "https://drive.google.com/file/d/1fb0XTgYjm6Q8lwbk_TnTfBR6SeUeodtq/view?usp=sharing",
      "https://drive.google.com/file/d/1RGESiFfQyjzIbPecuAF_mpA68UruO3g0/view?usp=sharing",
      "https://drive.google.com/file/d/14DVFafrB9xmJuCHDZciQrZ6ziHa1djPu/view?usp=sharing",
      "https://drive.google.com/file/d/15gvlxD_yTIt-4_N2Uyn3fX9T8pgBlQOW/view?usp=sharing",
      "https://drive.google.com/file/d/1HrFus24gjej45p0Yd2DO1nEQuXokJg74/view?usp=sharing",
      "https://drive.google.com/file/d/1fFdYOU7k51sSlQ6s1QeyicwZdIfG0Eiy/view?usp=sharing",
      "https://drive.google.com/file/d/1EgHuTTvIF_KBdNyPsCRqpIY3kMWgubcg/view?usp=sharing",
      "https://drive.google.com/file/d/1HEJrcS-3P2HCMT5Bshxgf91pOoKzMv-X/view?usp=sharing",
      "https://drive.google.com/file/d/1AXgQv4zoMt-P95xEH9nb48pP2o6luquB/view?usp=sharing",
      "https://drive.google.com/file/d/1aSVAubaZXvhY9I3H_YPVOW-RgL1Vq1Bv/view?usp=sharing",
      "https://drive.google.com/file/d/1lncWWJ-Fcd17v7xAJmEz1Suwgj6ddn3G/view?usp=sharing"
    ]
  },
  {
    id: 8,
    title: "Fotos dos eventos realizados – Instrumento nº 977307",
    date: "Instrumento nº 977307",
    location: "Sede Moçambique Estrela Guia",
    cover: SITE_IMAGES.instrumentoCover,
    description: "Registros fotográficos das atividades culturais realizadas no âmbito do projeto, para comprovação da execução física e transparência das ações vinculadas ao Instrumento nº 977307.",
    images: [
      SITE_IMAGES.instrumentoCover,
      SITE_IMAGES.instrumentoTambores,
      SITE_IMAGES.instrumentoCongado,
      SITE_IMAGES.instrumentoOnibus,
      SITE_IMAGES.instrumento4,
      SITE_IMAGES.instrumento6,
      SITE_IMAGES.instrumento7
    ]
  },
  {
    id: 9,
    title: "Pagode com Feijoada",
    date: "Confraternização Cultural",
    location: "Quartel Moçambique Estrela Guia - Rua do Dólar, 290 — São Jorge",
    cover: SITE_IMAGES.feijoadaCover,
    description: "Tradicional Pagode com Feijoada no Quartel do Moçambique Estrela Guia. Encontro festivo de confraternização, gastronomia e samba com a comunidade, celebrando a cultura popular com muita música, alegria e união.",
    images: [
      SITE_IMAGES.feijoadaCover,
      SITE_IMAGES.feijoada2,
      SITE_IMAGES.feijoada3,
      SITE_IMAGES.feijoada4,
      SITE_IMAGES.feijoada5
    ]
  }
];

export const eventsData: EventShow[] = [
  {
    id: 2,
    title: "Festa Junina do Moçambique",
    day: "21",
    month: "JUN",
    time: "A partir das 12h",
    date: "21 de Junho",
    location: "Rua do Dólar, 290 — Bairro São Jorge",
    venue: "Quartel Moçambique Estrela Guia",
    category: "shows",
    categoryLabel: "Festa & Shows",
    priceBadge: "Entrada: 1kg de Alimento",
    cover: SITE_IMAGES.festaJuninaCover,
    featured: true,
    description: `🔥 VEM AÍ A FESTA JUNINA DO MOÇAMBIQUE ESTRELA GUIA! 🌽🔥

Prepare o traje caipira e venha viver uma tarde inesquecível de muita alegria, música e tradição! 🤠🎶

🎤 Atrações Confirmadas:
* Carvalho & Mariano
* Grupo Quinteto do Samba
* Alberto & Cristiano

✨ E ainda teremos:
🎊 Quadrilha | 🌽 Comidas Típicas | 🍹 Bebidas | 🎯 Bingo

📅 21 de Junho — Domingo | ⏰ A partir das 12H
📍 Rua do Dólar, 290 — São Jorge (Quartel Moçambique Estrela Guia)
🎟️ Entrada: 1KG de alimento não perecível`,
    galleryId: 7
  },
  {
    id: 5,
    title: "Pagode com Feijoada",
    day: "14",
    month: "JUL",
    time: "A partir das 12h",
    date: "Confraternização Cultural",
    location: "Rua do Dólar, 290 — São Jorge",
    venue: "Quartel Moçambique Estrela Guia",
    category: "shows",
    categoryLabel: "Gastronomia & Samba",
    priceBadge: "Confraternização Solidária",
    modalidade: "Confraternização / Gastronomia e Samba",
    cover: SITE_IMAGES.feijoadaCover,
    featured: true,
    description: "Tradicional Pagode com Feijoada no Quartel do Moçambique Estrela Guia. Um encontro festivo e comunitário recheado de samba de raiz, feijoada completa, gastronomia típica e celebração cultural, fortalecendo a união dos moradores e amigos do Terno.",
    galleryId: 9
  },
  {
    id: 4,
    title: "Fotos dos eventos realizados – Instrumento nº 977307",
    day: "01",
    month: "AGO",
    time: "Prestação de Contas Pública",
    date: "Instrumento nº 977307",
    location: "Sede Moçambique Estrela Guia",
    venue: "Ponto de Cultura Estrela Guia",
    category: "projeto",
    categoryLabel: "Comprovação Oficial",
    priceBadge: "Execução Física Comprovada",
    modalidade: "Execução do Projeto / Registro Fotográfico",
    cover: SITE_IMAGES.instrumentoCover,
    featured: true,
    description: "Registros fotográficos das atividades culturais realizadas no âmbito do projeto, para comprovação da execução física e transparência das ações vinculadas ao Instrumento nº 977307. Galeria completa com 7 conjuntos fotográficos auditáveis.",
    galleryId: 8
  },
  {
    id: 1,
    title: "Folia de Reis & Cortejo Musical",
    day: "06",
    month: "JAN",
    time: "08h às 18h",
    date: "06 de Janeiro",
    location: "Ruas do Bairro São Jorge",
    venue: "Sede Moçambique Estrela Guia",
    category: "congado",
    categoryLabel: "Fé & Congado",
    priceBadge: "Cortejo Público Gratuito",
    cover: SITE_IMAGES.festaRosario,
    description: "O Terno de Moçambique Estrela Guia celebra a tradicional Folia de Reis com um grande cortejo musical que percorre as ruas do bairro. Com fardas impecáveis, caixas e gungas soando em uníssono, a comunidade entoa orações e cantos de louvor, preservando e compartilhando esta valiosa devoção secular de geração em geração.",
    galleryId: 1
  },
  {
    id: 3,
    title: "Rodas Culturais de Capoeira",
    day: "SÁB",
    month: "SEM",
    time: "Aos sábados, 15h",
    date: "Finais de Semana",
    location: "Rua do Dólar, 290 — São Jorge",
    venue: "Ponto de Cultura Estrela Guia",
    category: "oficinas",
    categoryLabel: "Oficinas & Cultura",
    priceBadge: "100% Gratuito",
    cover: SITE_IMAGES.rodaCapoeira,
    description: "Encontros semanais dedicados à transmissão da capoeira como expressão legítima de resistência física e cultural. Unindo técnicas corporais, canto coletivo e compasso instrumental (berimbau, pandeiro, atabaque), fortalecemos o vínculo social e identitário de nossas crianças e jovens.",
    galleryId: 6
  }
];
