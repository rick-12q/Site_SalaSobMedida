import { useState } from 'react';
import type { Acabamento, ColecoesData } from '../types';
import { Movel, pintura, type Parte } from '../components/Movel';

interface Props { dados: ColecoesData; onPedir: (assunto: string) => void }

const PARTES: { id: Parte; nome: string }[] = [
  { id: 'corpo', nome: 'Corpo' },
  { id: 'portas', nome: 'Portas' },
  { id: 'gavetas', nome: 'Gavetas' },
];

export function ColecoesPage({ dados, onPedir }: Props) {
  const cor = (nome: string) => dados.acabamentos.find((a) => a.nome === nome) as Acabamento;
  const [parte, setParte] = useState<Parte>('portas');
  const [nomes, setNomes] = useState<string[]>(dados.combinacoes[5]);
  const cores = { corpo: cor(nomes[0]), portas: cor(nomes[1]), gavetas: cor(nomes[2]) };
  const indice = PARTES.findIndex((p) => p.id === parte);

  return (
    <div className="pagina colecoes">
      <header className="pagina__topo">
        <h1>{dados.titulo}</h1>
        <p>{dados.descricao}</p>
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
          {dados.acabamentos.map((a) => (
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
        <p>{dados.aviso}</p>
        <button type="button" className="botao" onClick={() => onPedir(`corpo em ${nomes[0]}, portas em ${nomes[1]} e gavetas em ${nomes[2]}`)}>
          Pedir esta combinação
        </button>
      </div>

      <section className="prontas">
        <h2>Combinações da loja</h2>
        <ul>
          {dados.combinacoes.map((c) => (
            <li key={c.join()}>
              <button
                type="button"
                aria-pressed={c.join() === nomes.join()}
                onClick={() => {
                  setNomes(c);
                  document.querySelector('.colecoes__palco')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
              >
                <span aria-hidden="true">{c.map((n) => <i key={n} style={pintura(cor(n))} />)}</span>
                {c.join(', ')}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
