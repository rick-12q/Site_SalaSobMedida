import { ArrowUpRight } from 'lucide-react';
import type { PageId, SiteData } from '../types';

interface FooterProps {
  site: SiteData;
  onNavigate: (page: PageId) => void;
}

export function Footer({ site, onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-obsidian text-[#eceae4] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Coluna Marca */}
          <div className="md:col-span-5 space-y-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="inline-block font-display-serif text-3xl font-medium tracking-tight text-white"
            >
              {site.marca}
            </a>
            <p className="text-sm text-[#b4b6ba] leading-relaxed max-w-sm">
              {site.rodape.resumo}
            </p>
            <div className="pt-2 flex items-center gap-6 text-xs font-medium text-[#d8d5ce]">
              <a
                href={site.redesSociais.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                Instagram <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={site.redesSociais.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                Facebook <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Coluna Navegação */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-[#9ea2a8]">
              Navegação
            </h3>
            <ul className="space-y-2.5 text-sm text-[#d4d2cc]">
              {site.navegacao.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#contato"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('contato');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Contato
                </a>
              </li>
            </ul>
          </div>

          {/* Coluna Endereço & Contato */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-[#9ea2a8]">
              Showroom & Contato
            </h3>
            <div className="space-y-3 text-sm text-[#d4d2cc] leading-relaxed">
              <p>
                {site.endereco.rua} — {site.endereco.bairro}
                <br />
                {site.endereco.cidade} · CEP {site.endereco.cep}
              </p>
              <p className="tabular-nums">
                <a
                  href={`https://wa.me/${site.whatsappNumero}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {site.telefoneExibicao}
                </a>
                <br />
                <a
                  href={`mailto:${site.email}`}
                  className="hover:text-white transition-colors"
                >
                  {site.email}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9ea2a8]">
          <p className="tabular-nums">
            © {currentYear} {site.rodape.direitos}
          </p>
          <p>{site.subtitulo}</p>
        </div>
      </div>
    </footer>
  );
}
