import type { PageId, SiteData } from '../types';
import { linkWhatsapp } from '../lib/util';

interface Props { site: SiteData; onNavegar: (p: PageId) => void }

export function Rodape({ site, onNavegar }: Props) {
  const { endereco: e, credito } = site;
  return (
    <footer className="rodape">
      <div className="rodape__grade">
        <address>
          <a href={e.mapsUrl} target="_blank" rel="noopener noreferrer">
            {e.rua}
            <br />
            {e.bairro}, {e.cidade}
          </a>
          <a href={linkWhatsapp(site.whatsappNumero, site.redesSociais.whatsappMensagem)} target="_blank" rel="noopener noreferrer">
            {site.telefoneExibicao}
          </a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </address>
        <nav aria-label="Rodapé">
          {site.navegacao.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={(ev) => { ev.preventDefault(); onNavegar(n.id); }}>
              {n.label}
            </a>
          ))}
        </nav>
        <nav aria-label="Redes sociais">
          <a href={site.redesSociais.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={site.redesSociais.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
        </nav>
      </div>
      <p className="rodape__marca" aria-hidden="true">sala sob medida</p>
      <div className="rodape__fim">
        <span>© {new Date().getFullYear()} {site.marca}</span>
        <span>
          {credito.texto}{' '}
          {credito.url ? <a href={credito.url} target="_blank" rel="noopener">{credito.nome}</a> : <b>{credito.nome}</b>}
        </span>
      </div>
    </footer>
  );
}
