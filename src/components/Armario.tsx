import { useEffect, useRef, useState } from 'react';
import type { ProjetoItem } from '../types';
import { Foto } from './Foto';
import { escuro, pintura } from './Movel';

/** Distribui qualquer quantidade de portas em fileiras completas de 12 colunas. */
const FILEIRAS: Record<number, number[]> = { 1: [12], 2: [5, 7], 3: [5, 4, 3] };
function larguras(total: number) {
  const saida: number[] = [];
  for (let resta = total, linha = 0; resta > 0; linha++) {
    const n = resta === 4 ? 2 : Math.min(3, resta);
    // a fileira seguinte vem espelhada, para as emendas não se alinharem
    saida.push(...(linha % 2 ? [...FILEIRAS[n]].reverse() : FILEIRAS[n]));
    resta -= n;
  }
  return saida;
}

interface Props { projetos: ProjetoItem[]; onAbrir: (id: string) => void }

/** Os projetos ficam atrás das portas. Abre com o mouse, o teclado ou a rolagem no toque. */
export function Armario({ projetos, onAbrir }: Props) {
  const raiz = useRef<HTMLUListElement>(null);
  const [aberta, setAberta] = useState<string | null>(null);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const toque = window.matchMedia('(hover: none)').matches;
    if (toque) {
      const obs = new IntersectionObserver(
        (es) => es.forEach((e) => {
          const id = (e.target as HTMLElement).dataset.id!;
          setAberta((a) => (e.isIntersecting ? id : a === id ? null : a));
        }),
        { rootMargin: '-38% 0px -38% 0px' }
      );
      el.querySelectorAll('li').forEach((li) => obs.observe(li));
      return () => obs.disconnect();
    }
    // no computador, a primeira porta se abre sozinha para mostrar como funciona
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setAberta((a) => a ?? projetos[0]?.id ?? null);
        obs.disconnect();
      },
      { threshold: 0.45 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [projetos]);

  const colunas = larguras(projetos.length);

  return (
    <ul className="armario" ref={raiz}>
      {projetos.map((p, i) => (
        <li key={p.id} style={{ '--colunas': colunas[i] } as React.CSSProperties} data-id={p.id} data-aberta={aberta === p.id} onPointerEnter={(e) => e.pointerType === 'mouse' && setAberta(p.id)}>
          <button type="button" onClick={() => onAbrir(p.id)} onFocus={() => setAberta(p.id)}>
            <span className="armario__dentro">
              <Foto src={p.fotos[0].arquivo} alt="" />
            </span>
            <span className="armario__porta" style={pintura(p.porta)} data-escura={escuro(p.porta)}>
              <span className="armario__nome">{p.titulo}</span>
              <i aria-hidden="true" />
            </span>
            <span className="armario__texto">
              <strong>{p.titulo}</strong>
              <span>{p.resumo}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
