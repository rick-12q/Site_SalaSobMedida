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

export interface HomeData {
  capa: { titulo: string; descricao: string; botao: string; imagem: string; imagemAlt: string };
  abertura: { titulo: string; link: string };
  projetos: { titulo: string; link: string; quantidade: number };
  acabamentos: { titulo: string; descricao: string; link: string; imagem: string; imagemAlt: string };
  politicaLink: string;
  contato: { titulo: string; botao: string };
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
  /** Como a página abre: o armário em 3D ou direto na lista. */
  abrirCom: 'armario' | 'lista';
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
