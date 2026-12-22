export type PageId = 'home' | 'espaco' | 'projetos' | 'colecoes' | 'politica' | 'contato';

export interface SiteData {
  marca: string;
  subtitulo: string;
  telefoneExibicao: string;
  whatsappNumero: string;
  email: string;
  endereco: { rua: string; bairro: string; cidade: string; mapsUrl: string };
  horarios: { dias: string; horario: string }[];
  redesSociais: { instagram: string; facebook: string; whatsappMensagem: string };
  navegacao: { id: PageId; label: string }[];
  credito: { texto: string; nome: string; url: string };
}

/** Uma parada da travessia da capa. Coordenadas de 0 a 1 sobre a foto (quadrada). */
export interface CenaTravessia {
  imagem: string;
  alt: string;
  legenda: string;
  projeto?: string;
  /** Centro do enquadramento inicial. Só vale para a primeira cena. */
  inicio?: { largo: number[]; alto: number[] };
  /** Onde a próxima foto se encaixa nesta: centro e tamanho. */
  alvo: { x: number; y: number; escala: number };
  /** aproximar: mesma sala vista de perto. porta: entra por um vão. luz: termina no claro. */
  passagem: 'aproximar' | 'porta' | 'luz';
  porta?: number[];
}

export interface HomeData {
  travessia: { titulo: string[]; descricao: string; convite: string; cenas: CenaTravessia[] };
  abertura: { titulo: string; link: string };
  armario: { titulo: string; descricao: string; link: string };
  acabamentos: { titulo: string; descricao: string; link: string };
  contato: { titulo: string; descricao: string; botao: string; imagem: string; imagemAlt: string };
}

export interface FotoItem { src: string; alt: string }

export interface ProjetoItem {
  id: string;
  titulo: string;
  categoria: string;
  porta: 'noce' | 'freijo' | 'salvia' | 'grafite' | 'amendola';
  galeria: FotoItem[];
  resumo: string;
  descricao: string[];
}

export interface Acabamento {
  nome: string;
  hex: string;
  textura: 'madeira' | 'pedra' | 'fosco' | 'brilho';
}

export interface ColecoesData {
  titulo: string;
  descricao: string;
  aviso: string;
  acabamentos: Acabamento[];
  /** Trios na ordem corpo, portas, gavetas. */
  combinacoes: string[][];
}

export interface EspacoData {
  titulo: string;
  descricao: string;
  imagem: string;
  imagemAlt: string;
  historia: string[];
  estante: { imagem: string; alt: string; texto: string }[];
  processo: { titulo: string; etapas: { etapa: string; descricao: string }[] };
  cta: { titulo: string; botao: string };
}

export interface PoliticaData {
  titulo: string;
  descricao: string;
  marcos: { valor: string; titulo: string; resumo: string }[];
  clausulas: { titulo: string; itens: string[] }[];
  perguntas: { pergunta: string; resposta: string }[];
}
