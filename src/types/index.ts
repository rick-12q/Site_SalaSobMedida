export type PageId =
  | 'home'
  | 'espaco'
  | 'projetos'
  | 'colecoes'
  | 'politica'
  | 'contato';

export interface NavItem {
  id: PageId;
  label: string;
}

export interface SiteData {
  marca: string;
  subtitulo: string;
  slogan: string;
  telefoneExibicao: string;
  whatsappNumero: string;
  email: string;
  endereco: {
    rua: string;
    bairro: string;
    cidade: string;
    cep: string;
    mapsUrl: string;
  };
  horarios: {
    dias: string;
    horario: string;
  }[];
  redesSociais: {
    instagram: string;
    facebook: string;
    whatsappMensagem: string;
  };
  navegacao: NavItem[];
  ctaCabecalho: {
    label: string;
    destino: PageId;
  };
  rodape: {
    resumo: string;
    direitos: string;
  };
}

export interface ProjetoItem {
  id: string;
  slug: string;
  titulo: string;
  categoria: string;
  ano: string;
  local: string;
  area: string;
  destaque: boolean;
  imagemCapa: string;
  galeria: string[];
  resumo: string;
  descricaoCompleta: string;
  materiais: string[];
  prazoExecucao: string;
  clienteTipo: string;
}

export interface AcabamentoItem {
  nome: string;
  codigo: string;
  hex: string;
  textura: 'madeira' | 'pedra' | 'fosco' | 'tecido';
  aplicacao: string;
}

export interface ColecaoItem {
  id: string;
  nome: string;
  linha: string;
  sensacao: string;
  descricao: string;
  imagemReferencia: string;
  ambientesIndicados: string[];
  acabamentos: AcabamentoItem[];
}

export interface PilarItem {
  numero: string;
  titulo: string;
  descricao: string;
}

export interface HomeData {
  hero: {
    etiqueta: string;
    titulo: string;
    descricao: string;
    imagemFundo: string;
    imagemAlt: string;
    ctaPrimario: string;
    ctaSecundario: string;
    notaRodape: string;
  };
  indicadores: {
    valor: string;
    rotulo: string;
    detalhe: string;
  }[];
  manifesto: {
    etiqueta: string;
    titulo: string;
    paragrafos: string[];
    cta: string;
  };
  marquise: string[];
  pilares: PilarItem[];
  ctaFinal: {
    etiqueta: string;
    titulo: string;
    descricao: string;
    botao: string;
  };
}

export interface EspacoData {
  hero: {
    etiqueta: string;
    titulo: string;
    descricao: string;
    imagem: string;
    imagemAlt: string;
  };
  historia: {
    titulo: string;
    paragrafos: string[];
  };
  ambientesShowroom: {
    numero: string;
    titulo: string;
    descricao: string;
    imagem: string;
    imagemAlt: string;
    detalhes: string[];
  }[];
  processo: {
    numero: string;
    etapa: string;
    descricao: string;
    duracao: string;
  }[];
  cta: {
    titulo: string;
    descricao: string;
    botao: string;
  };
}

export interface PoliticaData {
  hero: {
    etiqueta: string;
    titulo: string;
    descricao: string;
  };
  destaques: {
    valor: string;
    titulo: string;
    resumo: string;
  }[];
  clausulas: {
    numero: string;
    titulo: string;
    resumo: string;
    itens: string[];
  }[];
  perguntasFrequentes: {
    pergunta: string;
    resposta: string;
  }[];
}
