import type { PoliticaData } from '../types';
import { useVisto } from '../hooks/useVisto';

/** Prazo e garantias marcados numa trena que se estende quando aparece. */
export function Trena({ marcos }: { marcos: PoliticaData['marcos'] }) {
  const { ref, visto } = useVisto<HTMLDivElement>();
  return (
    <div className="trena" ref={ref} data-visto={visto}>
      <div className="trena__fita" aria-hidden="true"><i /></div>
      <ol>
        {marcos.map((m) => (
          <li key={m.titulo}>
            <strong>{m.valor}</strong>
            <b>{m.titulo}</b>
            <p>{m.resumo}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
