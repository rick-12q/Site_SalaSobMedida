import { useState, type FormEvent } from 'react';
import { contato as textos, site } from '../lib/conteudo';
import { linkWhatsapp } from '../lib/util';

interface Props { assunto: string }

export function ContatoPage({ assunto }: Props) {
  const [nome, setNome] = useState('');
  const [ambientes, setAmbientes] = useState<string[]>([]);
  const [mensagem, setMensagem] = useState(assunto);
  const [erro, setErro] = useState('');

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nome.trim()) {
      setErro(textos.erroNome);
      e.currentTarget.querySelector<HTMLInputElement>('#nome')?.focus();
      return;
    }
    const texto = [
      `Olá! Meu nome é ${nome.trim()}.`,
      ambientes.length ? `Quero um projeto para: ${ambientes.join(', ').toLowerCase()}.` : 'Quero conversar sobre um projeto.',
      mensagem.trim(),
    ].filter(Boolean).join('\n');
    window.open(linkWhatsapp(site.whatsappNumero, texto), '_blank', 'noopener');
  };

  const { endereco: e } = site;
  return (
    <div className="pagina contato">
      <header className="pagina__topo">
        <h1>{textos.titulo}</h1>
      </header>

      <form onSubmit={enviar} noValidate>
        <div className="campo">
          <label htmlFor="nome">{textos.nome}</label>
          <input
            id="nome"
            name="name"
            autoComplete="name"
            value={nome}
            aria-invalid={!!erro}
            aria-describedby={erro ? 'erro-nome' : undefined}
            onChange={(ev) => { setNome(ev.target.value); setErro(''); }}
          />
          {erro && <p id="erro-nome" className="campo__erro" role="alert">{erro}</p>}
        </div>
        <fieldset>
          <legend>{textos.pergunta}</legend>
          {textos.ambientes.map((a) => (
            <label key={a}>
              <input
                type="checkbox"
                checked={ambientes.includes(a)}
                onChange={() => setAmbientes((v) => (v.includes(a) ? v.filter((x) => x !== a) : [...v, a]))}
              />
              <span>{a}</span>
            </label>
          ))}
        </fieldset>
        <div className="campo">
          <label htmlFor="mensagem">{textos.mensagem}</label>
          <textarea id="mensagem" rows={4} value={mensagem} onChange={(ev) => setMensagem(ev.target.value)} />
        </div>
        <button type="submit" className="botao">{textos.botao}</button>
        <p className="contato__nota">{textos.nota}</p>
      </form>

      <aside>
        <h2>{textos.tituloLoja}</h2>
        <p>{e.rua}<br />{e.bairro}<br />{e.cidade}</p>
        <a className="ligacao" href={e.mapsUrl} target="_blank" rel="noopener noreferrer">{textos.mapa}</a>
        {site.horarios.length > 0 && (
          <dl>{site.horarios.map((h) => <div key={h.dias}><dt>{h.dias}</dt><dd>{h.horario}</dd></div>)}</dl>
        )}
        <h2>{textos.tituloDireto}</h2>
        <p>
          <a href={linkWhatsapp(site.whatsappNumero, site.redesSociais.whatsappMensagem)} target="_blank" rel="noopener noreferrer">{site.telefoneExibicao}</a>
          <br />
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      </aside>
    </div>
  );
}
