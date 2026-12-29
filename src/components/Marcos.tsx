import type { PoliticaData } from '../types';

/** Prazo e garantias em três números. */
export function Marcos({ marcos }: { marcos: PoliticaData['marcos'] }) {
  return (
    <ol className="marcos">
      {marcos.map((m) => (
        <li key={m.titulo}>
          <strong>{m.valor}</strong>
          <b>{m.titulo}</b>
          <p>{m.resumo}</p>
        </li>
      ))}
    </ol>
  );
}
