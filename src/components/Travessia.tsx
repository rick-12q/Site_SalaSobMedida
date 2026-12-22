import { useCallback, useEffect, useRef, useState } from 'react';
import type { HomeData } from '../types';
import { criarCenario } from '../lib/cenario';
import { arquivo, limitar, menosMovimento } from '../lib/util';

interface Props {
  dados: HomeData['travessia'];
  onProjeto: (id: string) => void;
}

/** Capa: a rolagem leva a câmera para dentro da loja e das casas prontas. */
export function Travessia({ dados, onProjeto }: Props) {
  const { cenas } = dados;
  const secao = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const titulo = useRef<HTMLDivElement>(null);
  const fita = useRef<HTMLDivElement>(null);
  const [cena, setCena] = useState(0);
  const [parada, setParada] = useState(menosMovimento);

  useEffect(() => {
    if (parada || !secao.current || !canvas.current) return;
    const sec = secao.current;
    let quadro = 0;
    let atual = -1;
    let sujo = true;
    let visivel = true;
    const mouse: [number, number] = [0, 0];
    const alvoMouse: [number, number] = [0, 0];

    const cenario = criarCenario(canvas.current, cenas, () => {
      sujo = true;
      pedir();
    });
    if (!cenario) {
      setParada(true);
      return;
    }

    const lerRolagem = () => {
      const r = sec.getBoundingClientRect();
      return limitar(-r.top / Math.max(1, r.height - window.innerHeight)) * cenas.length;
    };

    let relogio = 0;
    const passo = (agora: number) => {
      quadro = 0;
      // o amortecimento usa o tempo real, então fica igual em 60 Hz, 120 Hz ou num aparelho lento
      const dt = Math.min(0.1, relogio ? (agora - relogio) / 1000 : 0.016);
      relogio = agora;
      const meta = lerRolagem();
      if (atual < 0) atual = meta;
      const antes = atual;
      atual += (meta - atual) * (1 - Math.exp(-8 * dt));
      if (Math.abs(meta - atual) < 0.0006) atual = meta;
      mouse[0] += (alvoMouse[0] - mouse[0]) * (1 - Math.exp(-4 * dt));
      mouse[1] += (alvoMouse[1] - mouse[1]) * (1 - Math.exp(-4 * dt));
      const mexendo =
        sujo || atual !== antes || Math.abs(alvoMouse[0] - mouse[0]) + Math.abs(alvoMouse[1] - mouse[1]) > 0.004;
      if (mexendo) {
        sujo = false;
        cenario.desenhar(atual, (atual - antes) / dt, mouse);
        if (titulo.current) {
          // o título está no mesmo espaço da câmera: passa por você ao entrar
          const s = limitar(atual / 0.5);
          titulo.current.style.transform = `scale(${1 + s * s * 0.9})`;
          titulo.current.style.opacity = String(1 - limitar(s * 1.5 - 0.15));
          titulo.current.style.visibility = s >= 0.8 ? 'hidden' : 'visible';
        }
        if (fita.current) fita.current.style.transform = `scaleX(${atual / cenas.length})`;
        // a legenda troca quando a próxima foto já domina a tela
        setCena(Math.min(cenas.length - 1, Math.floor(atual + 0.3)));
        pedir();
      } else relogio = 0;
    };
    const pedir = () => {
      if (!quadro && visivel) quadro = requestAnimationFrame(passo);
    };
    const medir = () => {
      cenario.medir();
      sujo = true;
      pedir();
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      alvoMouse[0] = e.clientX / window.innerWidth - 0.5;
      alvoMouse[1] = e.clientY / window.innerHeight - 0.5;
      pedir();
    };
    const perdeu = (e: Event) => {
      e.preventDefault();
      setParada(true);
    };

    const obs = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      pedir();
    });
    obs.observe(sec);
    const tamanho = new ResizeObserver(medir);
    tamanho.observe(canvas.current);
    const el = canvas.current;
    el.addEventListener('webglcontextlost', perdeu);
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('pointermove', mover, { passive: true });
    pedir();

    return () => {
      visivel = false;
      cancelAnimationFrame(quadro);
      obs.disconnect();
      tamanho.disconnect();
      el.removeEventListener('webglcontextlost', perdeu);
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('pointermove', mover);
      cenario.destruir();
    };
  }, [cenas, parada]);

  const irPara = useCallback(
    (posicao: number) => {
      const sec = secao.current;
      if (!sec) return;
      const curso = sec.offsetHeight - window.innerHeight;
      window.scrollTo({ top: sec.offsetTop + (curso * posicao) / cenas.length, behavior: 'smooth' });
    },
    [cenas.length]
  );

  const atual = cenas[cena];
  const saindo = cena === 0;

  return (
    <section
      ref={secao}
      className={`travessia${parada ? ' travessia--parada' : ''}`}
      style={{ '--cenas': cenas.length } as React.CSSProperties}
      aria-label="Visita à loja"
    >
      <div className="travessia__palco">
        <picture>
          {cenas[0].video && <source media="(min-aspect-ratio: 11/10)" srcSet={arquivo(`/videos/${cenas[0].video}-largo.webp`)} />}
          <img
            className="travessia__poster"
            src={arquivo(cenas[0].video ? `/videos/${cenas[0].video}-alto.webp` : cenas[0].imagem!)}
            alt={cenas[0].alt}
            style={{ objectPosition: cenas[0].imagem ? '24% 32%' : undefined }}
            fetchPriority="high"
          />
        </picture>
        {!parada && <canvas ref={canvas} className="travessia__tela" aria-hidden="true" />}
        <div className="travessia__sombra" data-ativa={saindo} aria-hidden="true" />

        <div ref={titulo} className="travessia__titulo">
          <h1>
            {dados.titulo.map((linha) => (
              <span key={linha}>{linha}</span>
            ))}
          </h1>
          <p>{dados.descricao}</p>
        </div>

        {!parada && (
          <div className="travessia__rodape">
            <div className="travessia__legenda" key={atual.legenda} aria-live="polite">
              {saindo ? (
                <button type="button" onClick={() => irPara(1)}>{dados.convite}</button>
              ) : atual.projeto ? (
                <button type="button" onClick={() => onProjeto(atual.projeto!)}>
                  {atual.legenda}
                  <small>{dados.verProjeto}</small>
                </button>
              ) : (
                <span>{atual.legenda}</span>
              )}
            </div>
            <div className="travessia__fita" aria-hidden="true">
              <div ref={fita} />
            </div>
            <button type="button" className="travessia__pular" onClick={() => irPara(cenas.length + 0.2)}>
              {dados.pular}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
