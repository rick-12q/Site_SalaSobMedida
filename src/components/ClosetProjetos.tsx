import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { acabamento, colecoes, projetos, projetosPagina as textos } from '../lib/conteudo';
import { criarCloset, type Closet } from '../lib/closet';
import { limitar } from '../lib/util';

interface Props {
  aberto: string | null;
  onAbrir: (id: string) => void;
  /** Chamado pelo botão de lista e quando o aparelho não consegue desenhar em 3D. */
  onLista: () => void;
}

/** Página de projetos: a rolagem abre o armário e caminha por dentro dele. */
export default function ClosetProjetos({ aberto, onAbrir, onLista }: Props) {
  const secao = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const closet = useRef<Closet | null>(null);
  const titulo = useRef<HTMLDivElement>(null);
  const fita = useRef<HTMLDivElement>(null);
  const acordar = useRef<() => void>(() => undefined);
  const foco = useRef({ meta: 0, valor: 0, alvo: 0 });
  const [parada, setParada] = useState(-1);
  const [pronto, setPronto] = useState(false);
  const total = 1.85 + (projetos.length - 1) * 1.3 + 1.75;

  const irPara = useCallback((posicao: number, suave = true) => {
    const s = secao.current;
    if (!s) return;
    const curso = s.offsetHeight - window.innerHeight;
    window.scrollTo({ top: s.offsetTop + (curso * posicao) / total, behavior: suave ? 'smooth' : 'instant' });
  }, [total]);
  const irProjeto = useCallback((i: number) => irPara(1.85 + i * 1.3), [irPara]);

  /** Vai ao canto anterior ou ao próximo, de onde a pessoa estiver no corredor. */
  const andar = useCallback((lado: 1 | -1) => {
    const s = secao.current;
    if (!s) return;
    const agora = (-s.getBoundingClientRect().top / (s.offsetHeight - window.innerHeight)) * total;
    const paradas = projetos.map((_, i) => 1.85 + i * 1.3);
    const destino = lado > 0 ? paradas.find((x) => x > agora + 0.15) ?? total : [...paradas].reverse().find((x) => x < agora - 0.15) ?? 0;
    irPara(destino);
  }, [irPara, total]);

  const abrir = useCallback((id: string) => {
    const i = projetos.findIndex((p) => p.id === id);
    foco.current.alvo = i;
    foco.current.meta = 1;
    acordar.current();
    window.setTimeout(() => onAbrir(id), 520);
  }, [onAbrir]);

  // fechar o projeto devolve a câmera ao corredor
  useEffect(() => {
    if (aberto) {
      const i = projetos.findIndex((p) => p.id === aberto);
      foco.current.alvo = i;
      foco.current.meta = 1;
    } else foco.current.meta = 0;
    acordar.current();
  }, [aberto]);

  // link direto para um projeto: ao fechar, a pessoa já está em frente a ele
  useEffect(() => {
    const i = projetos.findIndex((p) => p.id === aberto);
    if (i >= 0) requestAnimationFrame(() => irPara(1.85 + i * 1.3, false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sec = secao.current, el = canvas.current;
    if (!sec || !el) return;
    let vivo = true, quadro = 0, relogio = 0, ritmo = 0.012, atual = -1, sujo = true, visivel = true;
    const mouse: [number, number] = [0, 0], alvoMouse: [number, number] = [0, 0];

    const passo = (agora: number) => {
      quadro = 0;
      const c = closet.current;
      if (!c) return;
      const dt = Math.min(0.1, relogio ? (agora - relogio) / 1000 : 0.016);
      relogio = agora;
      // média móvel do tempo por quadro: se ficar abaixo de 25 quadros por segundo, alivia
      if (dt < 0.1) ritmo += (dt - ritmo) * 0.04;
      if (ritmo > 0.04) {
        ritmo = 0.012;
        c.aliviar();
        sujo = true;
      }
      const r = sec.getBoundingClientRect();
      const meta = limitar(-r.top / Math.max(1, r.height - window.innerHeight)) * c.percurso;
      if (atual < 0) atual = meta;
      const antes = atual;
      atual += (meta - atual) * (1 - Math.exp(-6 * dt));
      if (Math.abs(meta - atual) < 0.0008) atual = meta;
      const f = foco.current;
      const fAntes = f.valor;
      f.valor += (f.meta - f.valor) * (1 - Math.exp(-6.5 * dt));
      if (Math.abs(f.meta - f.valor) < 0.002) f.valor = f.meta;
      for (const k of [0, 1] as const) mouse[k] += (alvoMouse[k] - mouse[k]) * (1 - Math.exp(-4 * dt));
      const resto = Math.abs(alvoMouse[0] - mouse[0]) + Math.abs(alvoMouse[1] - mouse[1]);
      if (sujo || atual !== antes || f.valor !== fAntes || resto > 0.004) {
        sujo = false;
        c.desenhar(atual, f.valor, f.alvo, mouse);
        if (titulo.current) {
          const o = 1 - limitar(atual / 0.34);
          titulo.current.style.opacity = String(o);
          titulo.current.style.transform = `translateX(${-(1 - o) * 60}px)`;
          titulo.current.style.visibility = o < 0.02 ? 'hidden' : 'visible';
        }
        if (fita.current) fita.current.style.transform = `scaleX(${atual / c.percurso})`;
        const i = c.paradas.findIndex((x) => Math.abs(x - atual) < 0.5);
        setParada(i);
        pedir();
      } else relogio = 0;
    };
    const pedir = () => {
      if (!quadro && visivel && vivo) quadro = requestAnimationFrame(passo);
    };
    const mudou = () => { sujo = true; pedir(); };
    acordar.current = mudou;

    criarCloset(el, projetos, acabamento, colecoes.acabamentos, mudou).then((c) => {
      if (!vivo) return c.destruir();
      closet.current = c;
      setPronto(true);
      mudou();
    }).catch(() => vivo && onLista());

    const achar = (e: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect();
      return closet.current?.tocar((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) ?? null;
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      alvoMouse[0] = e.clientX / window.innerWidth - 0.5;
      alvoMouse[1] = e.clientY / window.innerHeight - 0.5;
      el.style.cursor = e.target === el && achar(e) ? 'pointer' : '';
      pedir();
    };
    const clicar = (e: MouseEvent) => {
      const id = achar(e);
      if (id) abrir(id);
      else if (atual < 0.6) irPara(1.85);
    };
    const perdeu = (e: Event) => { e.preventDefault(); onLista(); };

    const obs = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; pedir(); });
    obs.observe(sec);
    const tam = new ResizeObserver(() => { closet.current?.medir(); mudou(); });
    tam.observe(el);
    el.addEventListener('click', clicar);
    el.addEventListener('webglcontextlost', perdeu);
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('pointermove', mover, { passive: true });

    return () => {
      vivo = false;
      cancelAnimationFrame(quadro);
      obs.disconnect();
      tam.disconnect();
      el.removeEventListener('click', clicar);
      el.removeEventListener('webglcontextlost', perdeu);
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('pointermove', mover);
      closet.current?.destruir();
      closet.current = null;
    };
  }, [abrir, irPara, onLista]);

  const p = projetos[parada];
  return (
    <section ref={secao} className="closet" style={{ '--telas': total } as React.CSSProperties} data-pronto={pronto} aria-label={textos.titulo}>
      <div className="closet__palco">
        <canvas ref={canvas} className="closet__tela" aria-hidden="true" />
        <div ref={titulo} className="closet__titulo">
          <h1>{textos.titulo}</h1>
          <p>{textos.descricao}</p>
          <button type="button" className="botao" onClick={() => irProjeto(0)}>{textos.entrar}</button>
        </div>

        <div className="closet__ficha" data-ativa={!!p} aria-live="polite">
          {p && (
            <div key={p.id}>
              <h2>{p.titulo}</h2>
              <p className="closet__ambiente">{p.ambiente}</p>
              <p>{p.resumo}</p>
              <button type="button" className="botao botao--claro" onClick={() => abrir(p.id)}>{textos.verProjeto}</button>
            </div>
          )}
        </div>

        <div className="closet__rodape">
          <div className="closet__setas">
            <button type="button" aria-label="Projeto anterior" onClick={() => andar(-1)}><ArrowLeft /></button>
            <button type="button" aria-label="Próximo projeto" onClick={() => andar(1)}><ArrowRight /></button>
          </div>
          <nav className="closet__nomes" aria-label="Projetos no armário">
            {projetos.map((x, i) => (
              <button key={x.id} type="button" aria-current={parada === i ? 'true' : undefined} onClick={() => irProjeto(i)}>{x.titulo}</button>
            ))}
          </nav>
          <button type="button" className="closet__lista" onClick={onLista}>{textos.verLista}</button>
          <div className="closet__fita" aria-hidden="true"><div ref={fita} /></div>
        </div>
      </div>
    </section>
  );
}
