import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import type { PageId } from '../types';
import { Grade } from '../components/Grade';
import { projetos, projetosPagina as textos } from '../lib/conteudo';
import { menosMovimento } from '../lib/util';

// o 3D só é baixado por quem abre esta página
const ClosetProjetos = lazy(() => import('../components/ClosetProjetos'));

interface Props { aberto: string | null; onAbrir: (id: string) => void; onNavegar: (p: PageId) => void }

function Lista({ onAbrir, onArmario }: { onAbrir: (id: string) => void; onArmario?: () => void }) {
  const [filtro, setFiltro] = useState(textos.filtroTodos);
  const categorias = useMemo(() => [textos.filtroTodos, ...new Set(projetos.map((p) => p.ambiente))], []);
  const lista = filtro === textos.filtroTodos ? projetos : projetos.filter((p) => p.ambiente === filtro);

  return (
    <div className="pagina">
      <header className="pagina__topo">
        <h1>{textos.tituloLista}</h1>
        {onArmario && <button type="button" className="ligacao" onClick={onArmario}>{textos.voltarArmario}</button>}
        <div className="filtro" role="group" aria-label="Filtrar por ambiente">
          {categorias.map((c) => (
            <button key={c} type="button" aria-pressed={filtro === c} onClick={() => setFiltro(c)}>{c}</button>
          ))}
        </div>
      </header>
      <Grade projetos={lista} onAbrir={onAbrir} />
    </div>
  );
}

export function ProjetosPage({ aberto, onAbrir, onNavegar }: Props) {
  const [lista, setLista] = useState(() => textos.abrirCom === 'lista' || menosMovimento());
  const trocar = useCallback((v: boolean) => {
    setLista(v);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const verLista = useCallback(() => trocar(true), [trocar]);

  return (
    <>
      {lista ? (
        <Lista onAbrir={onAbrir} onArmario={menosMovimento() ? undefined : () => trocar(false)} />
      ) : (
        <Suspense fallback={<div className="closet closet--espera" />}>
          <ClosetProjetos aberto={aberto} onAbrir={onAbrir} onLista={verLista} />
        </Suspense>
      )}
      <section className="fecho">
        <h2>{textos.final.titulo}</h2>
        <button type="button" className="botao" onClick={() => onNavegar('contato')}>{textos.final.botao}</button>
      </section>
    </>
  );
}
