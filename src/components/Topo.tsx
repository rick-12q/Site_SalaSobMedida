import { useEffect, useRef, useState } from 'react';
import type { PageId, SiteData } from '../types';

interface Props { site: SiteData; pagina: PageId; onNavegar: (p: PageId) => void }

export function Topo({ site, pagina, onNavegar }: Props) {
  const [aberto, setAberto] = useState(false);
  const [escondido, setEscondido] = useState(false);
  const [sobreFoto, setSobreFoto] = useState(pagina === 'home');
  const botao = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let antes = window.scrollY;
    const ler = () => {
      const y = window.scrollY;
      const capa = document.querySelector<HTMLElement>('.travessia');
      setSobreFoto(!!capa && y < capa.offsetTop + capa.offsetHeight - window.innerHeight * 1.15);
      if (Math.abs(y - antes) > 6) {
        setEscondido(y > antes && y > 160);
        antes = y;
      }
    };
    ler();
    window.addEventListener('scroll', ler, { passive: true });
    window.addEventListener('resize', ler);
    return () => {
      window.removeEventListener('scroll', ler);
      window.removeEventListener('resize', ler);
    };
  }, [pagina]);

  useEffect(() => {
    if (!aberto) return;
    document.documentElement.style.overflow = 'hidden';
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAberto(false);
        botao.current?.focus();
      }
    };
    const largo = window.matchMedia('(min-width: 960px)');
    const fechar = () => largo.matches && setAberto(false);
    window.addEventListener('keydown', tecla);
    largo.addEventListener('change', fechar);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', tecla);
      largo.removeEventListener('change', fechar);
    };
  }, [aberto]);

  const ir = (p: PageId) => (e: React.MouseEvent) => {
    e.preventDefault();
    setAberto(false);
    onNavegar(p);
  };

  return (
    <header className="topo" data-escondido={escondido && !aberto} data-sobre-foto={sobreFoto && !aberto} data-aberto={aberto}>
      <a className="marca" href="#home" onClick={ir('home')} aria-label={`${site.marca}, página inicial`}>
        <b>sala</b>
        <span>sob medida</span>
      </a>
      <button
        ref={botao}
        type="button"
        className="topo__menu"
        aria-expanded={aberto}
        aria-controls="menu"
        onClick={() => setAberto((v) => !v)}
      >
        {aberto ? 'Fechar' : 'Menu'}
      </button>
      <nav id="menu" className="topo__nav" aria-label="Principal">
        {site.navegacao.map((n, i) => (
          <a
            key={n.id}
            href={`#${n.id}`}
            onClick={ir(n.id)}
            aria-current={pagina === n.id ? 'page' : undefined}
            style={{ '--i': i } as React.CSSProperties}
          >
            {n.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
