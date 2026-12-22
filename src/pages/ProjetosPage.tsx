import { useMemo, useState } from 'react';
import type { ProjetoItem } from '../types';
import { Foto } from '../components/Foto';
import { useVisto } from '../hooks/useVisto';
import { projetos, projetosPagina as textos } from '../lib/conteudo';
import { pintura } from '../components/Movel';

interface Props { onAbrir: (id: string) => void }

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

export function ProjetosPage({ onAbrir }: Props) {
  const [filtro, setFiltro] = useState(textos.filtroTodos);
  const categorias = useMemo(() => [textos.filtroTodos, ...new Set(projetos.map((p) => p.ambiente))], []);
  const lista = filtro === textos.filtroTodos ? projetos : projetos.filter((p) => p.ambiente === filtro);

  return (
    <div className="pagina">
      <header className="pagina__topo">
        <h1>{textos.titulo}</h1>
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
