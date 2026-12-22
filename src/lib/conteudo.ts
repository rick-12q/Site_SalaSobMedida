import siteJson from '../data/site.json';
import homeJson from '../data/home.json';
import espacoJson from '../data/espaco.json';
import paginaJson from '../data/projetos-pagina.json';
import colecoesJson from '../data/colecoes.json';
import politicaJson from '../data/politica.json';
import contatoJson from '../data/contato.json';
import type {
  Acabamento, ColecoesData, Combinacao, ContatoData, EspacoData, HomeData, PoliticaData,
  ProjetoArquivo, ProjetoItem, ProjetosPagina, SiteData,
} from '../types';

export const site = siteJson as SiteData;
export const home = homeJson as HomeData;
export const espaco = espacoJson as EspacoData;
export const projetosPagina = paginaJson as ProjetosPagina;
export const colecoes = colecoesJson as ColecoesData;
export const politica = politicaJson as PoliticaData;
export const contato = contatoJson as ContatoData;

const chave = (t: string) => t.trim().toLowerCase();
const porNome = new Map(colecoes.acabamentos.map((a) => [chave(a.nome), a]));

/** Um nome desconhecido não derruba o site: cai no primeiro acabamento. */
export const acabamento = (nome = ''): Acabamento => porNome.get(chave(nome)) ?? colecoes.acabamentos[0];

export const nomes = (c: Combinacao) => [c.corpo, c.portas, c.gavetas];

/** Cada arquivo de src/data/projetos vira um projeto, na ordem do nome do arquivo. */
const arquivos = import.meta.glob<ProjetoArquivo>('../data/projetos/*.json', { eager: true, import: 'default' });

export const projetos: ProjetoItem[] = Object.entries(arquivos)
  .map(([caminho, p]) => ({ arquivo: caminho.split('/').pop()!.replace('.json', ''), p }))
  .filter(({ arquivo, p }) => !arquivo.startsWith('_') && !p.rascunho && p.fotos?.length > 0)
  .sort((a, b) => a.arquivo.localeCompare(b.arquivo, 'pt-BR', { numeric: true }))
  .map(({ arquivo, p }) => ({
    id: arquivo.replace(/^\d+-/, ''),
    titulo: p.titulo,
    ambiente: p.ambiente,
    resumo: p.resumo ?? '',
    texto: p.texto ? [p.texto].flat() : [],
    porta: acabamento(p.acabamentoDaPorta),
    video: p.video,
    fotos: p.fotos.map((f) => (typeof f === 'string' ? { arquivo: f, descricao: p.titulo } : f)),
    mostrarNaHome: p.mostrarNaHome ?? true,
  }));
