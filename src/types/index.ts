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

/**
 * Uma parada da travessia da capa. Nas medidas, a largura da cena vale 1 e a altura
 * de um vídeo em pé vale 1,78. O guia está em src/data/README.md.
 */
export interface CenaTravessia {
  /** Nome base em public/videos. */
  video?: string;
  /** Usada quando a cena é uma foto. */
  imagem?: string;
  alt: string;
  legenda: string;
  projeto?: string;
  /** Altura em que começa o recorte horizontal do vídeo. */
  topo?: number;
  /** Centro do enquadramento quando a cena começa. */
  foco?: number[];
  /** Onde a próxima cena se encaixa. `em` é o mesmo ponto visto na próxima cena. */
  alvo: { x: number; y: number; escala: number; em?: number[] };
  passagem: 'aproximar' | 'porta' | 'luz';
  porta?: number[];
}

export interface HomeData {
  travessia: { titulo: string[]; descricao: string; convite: string; pular: string; verProjeto: string; cenas: CenaTravessia[] };
  abertura: { titulo: string; link: string };
  armario: { titulo: string; descricao: string; link: string; quantidade: number };
  politicaLink: string;
  acabamentos: { titulo: string; descricao: string; link: string };
  contato: { titulo: string; descricao: string; botao: string; imagem: string; imagemAlt: string };
}

export interface FotoItem { arquivo: string; descricao: string }

/** O que se escreve em src/data/projetos/*.json. */
export interface ProjetoArquivo {
  titulo: string;
  ambiente: string;
  resumo?: string;
  texto?: string | string[];
  acabamentoDaPorta?: string;
  /** Arquivo em public/videos ou endereço https. */
  video?: string;
  fotos: (string | FotoItem)[];
  mostrarNaHome?: boolean;
  rascunho?: boolean;
}

export interface ProjetoItem {
  id: string;
  titulo: string;
  ambiente: string;
  resumo: string;
  texto: string[];
  porta: Acabamento;
  video?: string;
  fotos: FotoItem[];
  mostrarNaHome: boolean;
}

export interface ProjetosPagina {
  titulo: string; descricao: string; entrar: string; verLista: string; voltarArmario: string; tituloLista: string;
  filtroTodos: string; verProjeto: string; fechar: string; botao: string;
  final: { titulo: string; botao: string };
}

export interface Acabamento {
  nome: string;
  /** Cor em hexadecimal. Vale quando não há foto. */
  cor: string;
  tipo: 'madeira' | 'pedra' | 'liso' | 'brilho';
  /** Foto da amostra real, em public/texturas. */
  foto?: string;
}

export interface Combinacao { corpo: string; portas: string; gavetas: string }

export interface ColecoesData {
  pagina: { titulo: string; descricao: string; aviso: string; botao: string; tituloCombinacoes: string };
  acabamentos: Acabamento[];
  combinacoes: Combinacao[];
}

export interface ContatoData {
  titulo: string; nome: string; erroNome: string; pergunta: string; ambientes: string[]; mensagem: string;
  botao: string; nota: string; tituloLoja: string; mapa: string; tituloDireto: string;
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
  tituloPerguntas: string;
  outraPergunta: string;
  perguntas: { pergunta: string; resposta: string }[];
}
