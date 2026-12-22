import { useState } from 'react';
import type { Acabamento, ColecoesData, HomeData, PageId, PoliticaData, ProjetoItem } from '../types';
import { Travessia } from '../components/Travessia';
import { Armario } from '../components/Armario';
import { Movel, pintura } from '../components/Movel';
import { Trena } from '../components/Trena';
import { Foto } from '../components/Foto';
import { useVisto } from '../hooks/useVisto';

interface Props {
  dados: HomeData;
  projetos: ProjetoItem[];
  colecoes: ColecoesData;
  politica: PoliticaData;
  onNavegar: (p: PageId) => void;
  onProjeto: (id: string) => void;
}

export function HomePage({ dados, projetos, colecoes, politica, onNavegar, onProjeto }: Props) {
  const [combo, setCombo] = useState(5);
  const { ref, visto } = useVisto<HTMLElement>('0px 0px -30% 0px');
  const cor = (nome: string) => colecoes.acabamentos.find((a) => a.nome === nome) as Acabamento;
  const [corpo, portas, gavetas] = colecoes.combinacoes[combo].map(cor);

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
        <Armario projetos={projetos} onAbrir={onProjeto} />
        <button type="button" className="ligacao" onClick={() => onNavegar('projetos')}>{dados.armario.link}</button>
      </section>

      <section className="vitrine">
        <div className="vitrine__texto">
          <h2>{dados.acabamentos.titulo}</h2>
          <p>{dados.acabamentos.descricao}</p>
          <div className="combos" role="group" aria-label="Combinações">
            {colecoes.combinacoes.map((c, i) => (
              <button key={c.join()} type="button" aria-pressed={combo === i} onClick={() => setCombo(i)}>
                <span className="combos__cores" aria-hidden="true">
                  {c.map((n) => <i key={n} style={pintura(cor(n))} />)}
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
          <button type="button" className="ligacao" onClick={() => onNavegar('politica')}>Ler a política da loja</button>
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
