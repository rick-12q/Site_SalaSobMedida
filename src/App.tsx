import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { PageId } from './types';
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
import { projetos, site } from './lib/conteudo';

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
          <HomePage onNavegar={navegar} onProjeto={abrirProjeto} />
        )}
        {pagina === 'espaco' && <EspacoPage onNavegar={navegar} />}
        {pagina === 'projetos' && <ProjetosPage aberto={projeto} onAbrir={abrirProjeto} onNavegar={navegar} />}
        {pagina === 'colecoes' && (
          <ColecoesPage onPedir={(c) => pedir(`Montei uma combinação no site: ${c}.`)} />
        )}
        {pagina === 'politica' && <PoliticaPage onNavegar={navegar} />}
        {pagina === 'contato' && <ContatoPage assunto={assunto} />}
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
