import type { PageId } from '../types';
import { home as dados, politica, projetos } from '../lib/conteudo';
import { Grade } from '../components/Grade';
import { Marcos } from '../components/Marcos';
import { Foto } from '../components/Foto';

interface Props { onNavegar: (p: PageId) => void; onProjeto: (id: string) => void }

const naHome = projetos.filter((p) => p.mostrarNaHome).slice(0, dados.projetos.quantidade);

export function HomePage({ onNavegar, onProjeto }: Props) {
  return (
    <>
      <section className="capa">
        <h1>{dados.capa.titulo}</h1>
        <div className="capa__texto">
          <p>{dados.capa.descricao}</p>
          <button type="button" className="botao" onClick={() => onNavegar('contato')}>{dados.capa.botao}</button>
        </div>
        <Foto src={dados.capa.imagem} alt={dados.capa.imagemAlt} prioridade />
      </section>

      <section className="abertura">
        <h2>{dados.abertura.titulo}</h2>
        <button type="button" className="ligacao" onClick={() => onNavegar('espaco')}>{dados.abertura.link}</button>
      </section>

      <section className="bloco">
        <header className="bloco__topo">
          <h2>{dados.projetos.titulo}</h2>
          <button type="button" className="ligacao" onClick={() => onNavegar('projetos')}>{dados.projetos.link}</button>
        </header>
        <Grade projetos={naHome} onAbrir={onProjeto} />
      </section>

      <section className="bloco dupla">
        <Foto src={dados.acabamentos.imagem} alt={dados.acabamentos.imagemAlt} />
        <div>
          <h2>{dados.acabamentos.titulo}</h2>
          <p>{dados.acabamentos.descricao}</p>
          <button type="button" className="ligacao" onClick={() => onNavegar('colecoes')}>{dados.acabamentos.link}</button>
        </div>
      </section>

      <section className="bloco">
        <header className="bloco__topo">
          <h2>{politica.titulo}</h2>
          <button type="button" className="ligacao" onClick={() => onNavegar('politica')}>{dados.politicaLink}</button>
        </header>
        <Marcos marcos={politica.marcos} />
      </section>

      <section className="fecho">
        <h2>{dados.contato.titulo}</h2>
        <button type="button" className="botao" onClick={() => onNavegar('contato')}>{dados.contato.botao}</button>
      </section>
    </>
  );
}
