import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import siteJson from './data/site.json';
import homeJson from './data/home.json';
import espacoJson from './data/espaco.json';
import projetosJson from './data/projetos.json';
import colecoesJson from './data/colecoes.json';
import politicaJson from './data/politica.json';
import type { ColecoesData, EspacoData, HomeData, PageId, PoliticaData, ProjetoItem, SiteData } from './types';
import { Topo } from './components/Topo';
import { Rodape } from './components/Rodape';
import { ProjetoDialogo } from './components/ProjetoDialogo';
import { HomePage } from './pages/HomePage';
import { EspacoPage } from './pages/EspacoPage';
import { ProjetosPage } from './pages/ProjetosPage';
import { ColecoesPage } from './pages/ColecoesPage';
import { PoliticaPage } from './pages/PoliticaPage';
import { ContatoPage } from './pages/ContatoPage';
import { menosMovimento } from './lib/util';

const site = siteJson as SiteData;
const home = homeJson as HomeData;
const espaco = espacoJson as EspacoData;
const projetos = projetosJson as ProjetoItem[];
const colecoes = colecoesJson as ColecoesData;
const politica = politicaJson as PoliticaData;

const lerRota = (): { pagina: PageId; projeto: string | null } => {
  const [p, item] = window.location.hash.replace('#', '').toLowerCase().split('/');
  const pagina = site.navegacao.some((n) => n.id === p) ? (p as PageId) : 'home';
  return { pagina, projeto: pagina === 'projetos' && projetos.some((x) => x.id === item) ? item : null };
};

export default function App() {
  const [pagina, setPagina] = useState<PageId>(() => lerRota().pagina);
  const [projeto, setProjeto] = useState<string | null>(() => lerRota().projeto);
  const [assunto, setAssunto] = useState('');
  const principal = useRef<HTMLElement>(null);
  const atual = useRef(pagina);

  useEffect(() => {
    const nome = site.navegacao.find((n) => n.id === pagina)?.label;
    document.title = pagina === 'home' ? `${site.marca} | ${site.subtitulo}` : `${nome} | ${site.marca}`;
  }, [pagina]);

  useEffect(() => {
    const mudou = () => {
      const rota = lerRota();
      const trocar = () => {
        flushSync(() => {
          setPagina(rota.pagina);
          setProjeto(rota.projeto);
        });
        window.scrollTo({ top: 0, behavior: 'instant' });
        principal.current?.focus({ preventScroll: true });
      };
      if (rota.pagina === atual.current) {
        setProjeto(rota.projeto);
        return;
      }
      atual.current = rota.pagina;
      if (document.startViewTransition && !menosMovimento()) document.startViewTransition(trocar);
      else trocar();
    };
    window.addEventListener('hashchange', mudou);
    return () => window.removeEventListener('hashchange', mudou);
  }, []);

  const navegar = useCallback((p: PageId) => {
    if (atual.current === p) window.scrollTo({ top: 0, behavior: menosMovimento() ? 'instant' : 'smooth' });
    else window.location.hash = p;
  }, []);

  const abrirProjeto = useCallback((id: string) => {
    setProjeto(id);
    if (atual.current === 'projetos') history.replaceState(null, '', `#projetos/${id}`);
  }, []);

  const fecharProjeto = useCallback(() => {
    setProjeto(null);
    // o fechamento chega depois de uma troca de página; só limpa se o endereço ainda for o do projeto
    if (window.location.hash.startsWith('#projetos/')) history.replaceState(null, '', '#projetos');
  }, []);

  const pedir = useCallback((texto: string) => {
    setAssunto(texto);
    setProjeto(null);
    window.location.hash = 'contato';
  }, []);

  return (
    <>
      <a className="pular" href="#conteudo" onClick={(e) => { e.preventDefault(); principal.current?.focus(); }}>Ir para o conteúdo</a>
      <Topo site={site} pagina={pagina} onNavegar={navegar} />
      <main id="conteudo" ref={principal} tabIndex={-1}>
        {pagina === 'home' && (
          <HomePage dados={home} projetos={projetos} colecoes={colecoes} politica={politica} onNavegar={navegar} onProjeto={abrirProjeto} />
        )}
        {pagina === 'espaco' && <EspacoPage dados={espaco} onNavegar={navegar} />}
        {pagina === 'projetos' && <ProjetosPage projetos={projetos} onAbrir={abrirProjeto} />}
        {pagina === 'colecoes' && (
          <ColecoesPage dados={colecoes} onPedir={(c) => pedir(`Montei uma combinação no site: ${c}.`)} />
        )}
        {pagina === 'politica' && <PoliticaPage dados={politica} onNavegar={navegar} />}
        {pagina === 'contato' && <ContatoPage site={site} assunto={assunto} />}
      </main>
      <Rodape site={site} onNavegar={navegar} />
      <ProjetoDialogo
        projeto={projetos.find((p) => p.id === projeto) ?? null}
        onFechar={fecharProjeto}
        onPedir={(t) => pedir(`Gostei do projeto ${t} e quero algo nessa linha.`)}
      />
    </>
  );
}
