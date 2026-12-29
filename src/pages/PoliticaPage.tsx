import type { PageId } from '../types';
import { politica as dados } from '../lib/conteudo';
import { Marcos } from '../components/Marcos';

interface Props { onNavegar: (p: PageId) => void }

export function PoliticaPage({ onNavegar }: Props) {
  return (
    <div className="pagina">
      <header className="pagina__topo">
        <h1>{dados.titulo}</h1>
        <p>{dados.descricao}</p>
      </header>
      <Marcos marcos={dados.marcos} />
      <div className="clausulas">
        {dados.clausulas.map((c) => (
          <section key={c.titulo}>
            <h2>{c.titulo}</h2>
            <ul>{c.itens.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </div>
      <section className="perguntas">
        <h2>{dados.tituloPerguntas}</h2>
        <div>
          {dados.perguntas.map((p) => (
            <details key={p.pergunta}>
              <summary>{p.pergunta}</summary>
              <p>{p.resposta}</p>
            </details>
          ))}
          <button type="button" className="ligacao" onClick={() => onNavegar('contato')}>{dados.outraPergunta}</button>
        </div>
      </section>
    </div>
  );
}
