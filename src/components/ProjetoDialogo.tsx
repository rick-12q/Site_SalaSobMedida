import { Fragment, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ProjetoItem } from '../types';
import { projetosPagina as textos } from '../lib/conteudo';
import { Foto } from './Foto';
import { VideoProjeto } from './VideoProjeto';

interface Props { projeto: ProjetoItem | null; onFechar: () => void; onPedir: (titulo: string) => void }

export function ProjetoDialogo({ projeto, onFechar, onPedir }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const trilho = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (projeto && !d.open) {
      d.showModal();
      trilho.current?.scrollTo({ left: 0 });
      document.documentElement.style.overflow = 'hidden';
    }
    if (!projeto && d.open) d.close();
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [projeto]);

  const andar = (lado: 1 | -1) => {
    const t = trilho.current;
    if (t) t.scrollBy({ left: lado * t.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <dialog
      ref={ref}
      className="projeto"
      aria-labelledby="projeto-titulo"
      onClose={onFechar}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') andar(1);
        if (e.key === 'ArrowLeft') andar(-1);
      }}
    >
      {projeto && (
        <div className="projeto__grade" key={projeto.id}>
          <div className="projeto__texto">
            <button type="button" className="projeto__fechar" onClick={() => ref.current?.close()}>{textos.fechar}</button>
            <div>
              <h2 id="projeto-titulo">{projeto.titulo}</h2>
              <p className="projeto__categoria">{projeto.ambiente}</p>
              {projeto.texto.map((p) => <p key={p}>{p}</p>)}
            </div>
            <button type="button" className="botao botao--claro" onClick={() => onPedir(projeto.titulo)}>{textos.botao}</button>
          </div>
          <div className="projeto__fotos">
            <div className="projeto__trilho" ref={trilho} tabIndex={0} role="group" aria-label={`Fotos e vídeo do projeto ${projeto.titulo}`}>
              {projeto.fotos.map((f, i) => (
                <Fragment key={f.arquivo}>
                  <Foto src={f.arquivo} alt={f.descricao} prioridade={i === 0} />
                  {i === 0 && projeto.video && <VideoProjeto src={projeto.video} capa={projeto.fotos[1]?.arquivo ?? f.arquivo} titulo={projeto.titulo} />}
                </Fragment>
              ))}
            </div>
            {projeto.fotos.length > 1 && <div className="projeto__setas">
              <button type="button" onClick={() => andar(-1)} aria-label="Foto anterior"><ArrowLeft /></button>
              <button type="button" onClick={() => andar(1)} aria-label="Próxima foto"><ArrowRight /></button>
            </div>}
          </div>
        </div>
      )}
    </dialog>
  );
}
