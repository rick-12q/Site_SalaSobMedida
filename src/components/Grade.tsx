import type { ProjetoItem } from '../types';
import { Foto } from './Foto';

interface Props { projetos: ProjetoItem[]; onAbrir: (id: string) => void }

/** Projetos em grade: a foto, o nome e o ambiente. */
export function Grade({ projetos, onAbrir }: Props) {
  return (
    <ul className="grade">
      {projetos.map((p) => (
        <li key={p.id}>
          <button type="button" onClick={() => onAbrir(p.id)}>
            <span className="grade__foto"><Foto src={p.fotos[0].arquivo} alt={p.fotos[0].descricao} /></span>
            <span className="grade__nome">{p.titulo}</span>
            <span className="grade__ambiente">{p.ambiente}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
