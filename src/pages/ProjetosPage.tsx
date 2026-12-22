import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import type { PageId, ProjetoItem } from '../types';
import { Foto } from '../components/Foto';
import { useVisto } from '../hooks/useVisto';
import { projetos, projetosPagina as textos } from '../lib/conteudo';
import { pintura } from '../components/Movel';

import { menosMovimento } from '../lib/util';

// o 3D só é baixado por quem abre esta página
const ClosetProjetos = lazy(() => import('../components/ClosetProjetos'));

interface Props { aberto: string | null; onAbrir: (id: string) => void; onNavegar: (p: PageId) => void }

function Linha({ projeto, onAbrir }: { projeto: ProjetoItem; onAbrir: (id: string) => void }) {
  const { ref, visto } = useVisto<HTMLLIElement>('0px 0px -28% 0px');
  return (
    <li ref={ref} data-visto={visto}>
      <button type="button" onClick={() => onAbrir(projeto.id)}>
        <span className="lista__fotos">
          {projeto.fotos.slice(0, 2).map((f, i) => (
            <span className="lista__foto" key={f.arquivo}>
              <Foto src={f.arquivo} alt={f.descricao} />
              <i aria-hidden="true" style={{ ...pintura(projeto.porta), '--i': i } as React.CSSProperties} />
            </span>
          ))}
        </span>
        <span className="lista__texto">
          <strong>{projeto.titulo}</strong>
          <span>{projeto.ambiente}</span>
          <span className="lista__conta">{projeto.fotos.length} fotos{projeto.video ? ' e vídeo' : ''}</span>
          <span className="lista__resumo">{projeto.resumo}</span>
          <span className="ligacao">{textos.verProjeto}</span>
        </span>
      </button>
    </li>
  );
}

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
      <ul className="lista">
        {lista.map((p) => <Linha key={p.id} projeto={p} onAbrir={onAbrir} />)}
      </ul>
    </div>
  );
}

export function ProjetosPage({ aberto, onAbrir, onNavegar }: Props) {
  const [lista, setLista] = useState(menosMovimento);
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
        <button type="button" className="botao botao--claro" onClick={() => onNavegar('contato')}>{textos.final.botao}</button>
      </section>
    </>
  );
}
