import { useState } from 'react';
import { acabamento, colecoes, nomes as listar } from '../lib/conteudo';
import { Movel, pintura, type Parte } from '../components/Movel';

interface Props { onPedir: (assunto: string) => void }

const PARTES: { id: Parte; nome: string }[] = [
  { id: 'corpo', nome: 'Corpo' },
  { id: 'portas', nome: 'Portas' },
  { id: 'gavetas', nome: 'Gavetas' },
];

export function ColecoesPage({ onPedir }: Props) {
  const { pagina, acabamentos, combinacoes } = colecoes;
  const [parte, setParte] = useState<Parte>('portas');
  const [nomes, setNomes] = useState<string[]>(listar(combinacoes[combinacoes.length - 1]));
  const cores = { corpo: acabamento(nomes[0]), portas: acabamento(nomes[1]), gavetas: acabamento(nomes[2]) };
  const indice = PARTES.findIndex((p) => p.id === parte);

  return (
    <div className="pagina colecoes">
      <header className="pagina__topo">
        <h1>{pagina.titulo}</h1>
        <p>{pagina.descricao}</p>
      </header>

      <div className="colecoes__palco">
        <div className="colecoes__movel">
          <Movel cores={cores} ativa={parte} onParte={setParte} />
          <div className="partes" role="group" aria-label="Parte do móvel que recebe o acabamento">
            {PARTES.map((p, i) => (
              <button key={p.id} type="button" aria-pressed={parte === p.id} onClick={() => setParte(p.id)}>
                {p.nome}
                <span>{nomes[i]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="amostras" role="group" aria-label={`Acabamento para ${PARTES[indice].nome.toLowerCase()}`}>
          {acabamentos.map((a) => (
            <button
              key={a.nome}
              type="button"
              aria-pressed={nomes[indice] === a.nome}
              onClick={() => setNomes((n) => n.map((v, i) => (i === indice ? a.nome : v)))}
            >
              <i style={pintura(a)} aria-hidden="true" />
              {a.nome}
            </button>
          ))}
        </div>
      </div>

      <div className="colecoes__acao">
        <p>{pagina.aviso}</p>
        <button type="button" className="botao" onClick={() => onPedir(`corpo em ${nomes[0]}, portas em ${nomes[1]} e gavetas em ${nomes[2]}`)}>
          {pagina.botao}
        </button>
      </div>

      <section className="prontas">
        <h2>{pagina.tituloCombinacoes}</h2>
        <ul>
          {combinacoes.map(listar).map((c) => (
            <li key={c.join()}>
              <button
                type="button"
                aria-pressed={c.join() === nomes.join()}
                onClick={() => {
                  setNomes(c);
                  document.querySelector('.colecoes__palco')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
              >
                <span aria-hidden="true">{c.map((n) => <i key={n} style={pintura(acabamento(n))} />)}</span>
                {c.join(', ')}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
