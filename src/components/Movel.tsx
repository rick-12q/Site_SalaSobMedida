import type { Acabamento } from '../types';
import { arquivo } from '../lib/util';

export type Parte = 'corpo' | 'portas' | 'gavetas';

export const pintura = (a: Acabamento): React.CSSProperties => ({
  backgroundColor: a.cor,
  backgroundImage:
    a.foto ? `url(${arquivo(a.foto)})`
    : a.tipo === 'madeira' ? `url(${arquivo('/texturas/veio-madeira.webp')})`
    : a.tipo === 'pedra' ? `url(${arquivo('/texturas/veio-pedra.webp')})`
    : a.tipo === 'brilho' ? 'linear-gradient(115deg, rgb(255 255 255 / .34), rgb(255 255 255 / 0) 42%)'
    : 'none',
  ...(a.foto ? { backgroundSize: 'cover', backgroundBlendMode: 'normal' } : {}),
});

/** Verdadeiro quando o acabamento pede letra branca por cima. */
export const escuro = (a: Acabamento) => {
  const n = parseInt(a.cor.replace('#', ''), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 126;
};

interface Props { cores: Record<Parte, Acabamento>; ativa?: Parte; onParte?: (p: Parte) => void }

/** Aparador em elevação. As frentes abrem ao passar o mouse e recebem o acabamento escolhido. */
export function Movel({ cores, ativa, onParte }: Props) {
  const frente = (parte: Parte, classe: string) => (
    <div className={`movel__vao ${classe}`} data-ativa={ativa === parte} onClick={onParte && (() => onParte(parte))}>
      <div className="movel__frente" key={cores[parte].nome} style={pintura(cores[parte])}><i /></div>
    </div>
  );
  return (
    <div
      className="movel"
      role="img"
      aria-label={`Aparador com corpo em ${cores.corpo.nome}, portas em ${cores.portas.nome} e gavetas em ${cores.gavetas.nome}`}
    >
      <div className="movel__corpo" style={pintura(cores.corpo)} onClick={onParte && ((e) => e.target === e.currentTarget && onParte('corpo'))}>
        {frente('portas', 'movel__porta movel__porta--e')}
        <div className="movel__gavetas">
          {frente('gavetas', 'movel__gaveta')}
          {frente('gavetas', 'movel__gaveta')}
          {frente('gavetas', 'movel__gaveta')}
        </div>
        {frente('portas', 'movel__porta movel__porta--d')}
      </div>
      <div className="movel__pes"><i /><i /></div>
    </div>
  );
}
