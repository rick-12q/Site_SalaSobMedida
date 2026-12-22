import { useMemo, useState } from 'react';
import type { ProjetoItem } from '../types';
import { Foto } from '../components/Foto';
import { useVisto } from '../hooks/useVisto';
import { arquivo } from '../lib/util';

interface Props { projetos: ProjetoItem[]; onAbrir: (id: string) => void }

function Linha({ projeto, onAbrir }: { projeto: ProjetoItem; onAbrir: (id: string) => void }) {
  const { ref, visto } = useVisto<HTMLLIElement>('0px 0px -28% 0px');
  return (
    <li ref={ref} data-visto={visto}>
      <button type="button" onClick={() => onAbrir(projeto.id)}>
        <span className="lista__fotos">
          {projeto.galeria.slice(0, 2).map((f, i) => (
            <span className="lista__foto" key={f.src}>
              <Foto src={f.src} alt={f.alt} />
              <i aria-hidden="true" style={{ backgroundImage: `url(${arquivo(`/texturas/${projeto.porta}.webp`)})`, '--i': i } as React.CSSProperties} />
            </span>
          ))}
        </span>
        <span className="lista__texto">
          <strong>{projeto.titulo}</strong>
          <span>{projeto.categoria}</span>
          <span className="lista__resumo">{projeto.resumo}</span>
          <span className="ligacao">Ver o projeto</span>
        </span>
      </button>
    </li>
  );
}

export function ProjetosPage({ projetos, onAbrir }: Props) {
  const [filtro, setFiltro] = useState('Todos');
  const categorias = useMemo(() => ['Todos', ...new Set(projetos.map((p) => p.categoria))], [projetos]);
  const lista = filtro === 'Todos' ? projetos : projetos.filter((p) => p.categoria === filtro);

  return (
    <div className="pagina">
      <header className="pagina__topo">
        <h1>Projetos entregues, casa por casa.</h1>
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
