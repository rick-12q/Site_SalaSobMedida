import type { PageId } from '../types';
import { espaco as dados } from '../lib/conteudo';
import { Foto } from '../components/Foto';

interface Props { onNavegar: (p: PageId) => void }

export function EspacoPage({ onNavegar }: Props) {
  return (
    <>
      <section className="espaco-capa">
        <div>
          <h1>{dados.titulo}</h1>
          <p>{dados.descricao}</p>
        </div>
        <Foto src={dados.imagem} alt={dados.imagemAlt} prioridade />
      </section>

      <section className="espaco-historia">
        {dados.historia.map((p) => <p key={p}>{p}</p>)}
      </section>

      <section className="estante" aria-label="Ambientes do showroom">
        {dados.estante.map((n) => (
          <figure key={n.imagem} tabIndex={0}>
            <Foto src={n.imagem} alt={n.alt} />
            <figcaption>{n.texto}</figcaption>
          </figure>
        ))}
      </section>

      <section className="bloco processo">
        <h2>{dados.processo.titulo}</h2>
        <ol>
          {dados.processo.etapas.map((e) => (
            <li key={e.etapa}>
              <h3>{e.etapa}</h3>
              <p>{e.descricao}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="fecho">
        <h2>{dados.cta.titulo}</h2>
        <button type="button" className="botao botao--claro" onClick={() => onNavegar('contato')}>{dados.cta.botao}</button>
      </section>
    </>
  );
}
