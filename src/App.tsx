import { useCallback, useEffect, useState } from 'react';
import siteJson from './data/site.json';
import homeJson from './data/home.json';
import espacoJson from './data/espaco.json';
import projetosJson from './data/projetos.json';
import colecoesJson from './data/colecoes.json';
import politicaJson from './data/politica.json';
import type {
  ColecaoItem,
  EspacoData,
  HomeData,
  PageId,
  PoliticaData,
  ProjetoItem,
  SiteData,
} from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { HomePage } from './pages/HomePage';
import { EspacoPage } from './pages/EspacoPage';
import { ProjetosPage } from './pages/ProjetosPage';
import { ColecoesPage } from './pages/ColecoesPage';
import { PoliticaPage } from './pages/PoliticaPage';
import { ContatoPage } from './pages/ContatoPage';

const siteData = siteJson as SiteData;
const homeData = homeJson as HomeData;
const espacoData = espacoJson as EspacoData;
const projetosData = projetosJson as ProjetoItem[];
const colecoesData = colecoesJson as ColecaoItem[];
const politicaData = politicaJson as PoliticaData;

const VALID_PAGES: PageId[] = [
  'home',
  'espaco',
  'projetos',
  'colecoes',
  'politica',
  'contato',
];

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '').trim().toLowerCase();
  if (VALID_PAGES.includes(hash as PageId)) {
    return hash as PageId;
  }
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [selectedProject, setSelectedProject] = useState<ProjetoItem | null>(
    null
  );
  const [contatoAssunto, setContatoAssunto] = useState<string>('');

  const navigate = useCallback((page: PageId) => {
    setActivePage(page);
    setSelectedProject(null);
    if (typeof window !== 'undefined') {
      window.location.hash = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getInitialPage());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleRequestWithSubject = useCallback(
    (subject: string) => {
      setContatoAssunto(subject);
      navigate('contato');
    },
    [navigate]
  );

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header site={siteData} activePage={activePage} onNavigate={navigate} />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            data={homeData}
            projetos={projetosData}
            onNavigate={navigate}
            onSelectProject={setSelectedProject}
          />
        )}

        {activePage === 'espaco' && (
          <EspacoPage data={espacoData} onNavigate={navigate} />
        )}

        {activePage === 'projetos' && (
          <ProjetosPage
            projetos={projetosData}
            onSelectProject={setSelectedProject}
          />
        )}

        {activePage === 'colecoes' && (
          <ColecoesPage
            colecoes={colecoesData}
            onRequestMaterial={handleRequestWithSubject}
          />
        )}

        {activePage === 'politica' && (
          <PoliticaPage data={politicaData} onNavigate={navigate} />
        )}

        {activePage === 'contato' && (
          <ContatoPage site={siteData} assuntoInicial={contatoAssunto} />
        )}
      </main>

      <Footer site={siteData} onNavigate={navigate} />

      <ProjectModal
        projeto={selectedProject}
        onClose={() => setSelectedProject(null)}
        onRequestProject={handleRequestWithSubject}
      />
    </div>
  );
}
