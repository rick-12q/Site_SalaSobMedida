import { useState } from 'react';
import type { PageId } from '../types';
import { acabamento, colecoes, home as dados, nomes, politica, projetos } from '../lib/conteudo';
import { Travessia } from '../components/Travessia';
import { Armario } from '../components/Armario';
import { Movel, pintura } from '../components/Movel';
import { Trena } from '../components/Trena';
import { Foto } from '../components/Foto';
import { useVisto } from '../hooks/useVisto';

interface Props { onNavegar: (p: PageId) => void; onProjeto: (id: string) => void }

const naHome = projetos.filter((p) => p.mostrarNaHome).slice(0, dados.armario.quantidade);

export function HomePage({ onNavegar, onProjeto }: Props) {
  const [combo, setCombo] = useState(colecoes.combinacoes.length - 1);
  const { ref, visto } = useVisto<HTMLElement>('0px 0px -30% 0px');
  const [corpo, portas, gavetas] = nomes(colecoes.combinacoes[combo]).map(acabamento);

  return (
    <>
      <Travessia dados={dados.travessia} onProjeto={onProjeto} />

      <section className="abertura" ref={ref} data-visto={visto}>
        <h2 aria-label={dados.abertura.titulo}>
          {dados.abertura.titulo.split(' ').map((p, i) => (
            <span key={i} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>{p} </span>
          ))}
        </h2>
        <button type="button" className="ligacao" onClick={() => onNavegar('espaco')}>{dados.abertura.link}</button>
      </section>

      <section className="bloco">
        <header className="bloco__topo">
          <h2>{dados.armario.titulo}</h2>
          <p>{dados.armario.descricao}</p>
        </header>
        <Armario projetos={naHome} onAbrir={onProjeto} />
        <button type="button" className="ligacao" onClick={() => onNavegar('projetos')}>{dados.armario.link}</button>
      </section>

      <section className="vitrine">
        <div className="vitrine__texto">
          <h2>{dados.acabamentos.titulo}</h2>
          <p>{dados.acabamentos.descricao}</p>
          <div className="combos" role="group" aria-label="Combinações">
            {colecoes.combinacoes.map(nomes).map((c, i) => (
              <button key={i} type="button" aria-pressed={combo === i} onClick={() => setCombo(i)}>
                <span className="combos__cores" aria-hidden="true">
                  {c.map((n) => <i key={n} style={pintura(acabamento(n))} />)}
                </span>
                {c.join(', ')}
              </button>
            ))}
          </div>
          <button type="button" className="botao" onClick={() => onNavegar('colecoes')}>{dados.acabamentos.link}</button>
        </div>
        <Movel cores={{ corpo, portas, gavetas }} />
      </section>

      <section className="bloco">
        <header className="bloco__topo">
          <h2>{politica.titulo}</h2>
          <button type="button" className="ligacao" onClick={() => onNavegar('politica')}>{dados.politicaLink}</button>
        </header>
        <Trena marcos={politica.marcos} />
      </section>

      <section className="convite">
        <Foto src={dados.contato.imagem} alt={dados.contato.imagemAlt} />
        <div>
          <h2>{dados.contato.titulo}</h2>
          <p>{dados.contato.descricao}</p>
          <button type="button" className="botao botao--claro" onClick={() => onNavegar('contato')}>{dados.contato.botao}</button>
        </div>
      </section>
    </>
  );
}
