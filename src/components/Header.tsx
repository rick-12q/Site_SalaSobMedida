import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageId, SiteData } from '../types';

interface HeaderProps {
  site: SiteData;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export function Header({ site, activePage, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [activePage]);

  const handleLinkClick = (page: PageId) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-nav-scrolled' : 'glass-nav'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="font-display-serif text-xl md:text-2xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          {site.marca}
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 lg:gap-9 text-sm font-medium text-ink-soft"
        >
          {site.navegacao.map((item) => {
            const isActive = activePage === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-active={isActive ? 'true' : 'false'}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`nav-link-underline py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-ink font-semibold' : 'hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={`#${site.ctaCabecalho.destino}`}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick(site.ctaCabecalho.destino);
            }}
            className={`hidden md:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide rounded-full transition-all duration-200 whitespace-nowrap shrink-0 ${
              activePage === site.ctaCabecalho.destino
                ? 'bg-accent text-white'
                : 'bg-obsidian text-white hover:bg-accent'
            }`}
          >
            {site.ctaCabecalho.label}
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-ink hover:bg-black/5 transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Glass Drawer */}
      {menuOpen && (
        <div className="md:hidden animate-backdrop-fade border-t border-black/10 bg-white/92 backdrop-blur-xl px-6 py-6 shadow-xl">
          <nav aria-label="Menu móvel" className="flex flex-col gap-1">
            {site.navegacao.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`py-3 text-base border-b border-black/5 transition-colors ${
                    isActive
                      ? 'text-ink font-semibold'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href={`#${site.ctaCabecalho.destino}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(site.ctaCabecalho.destino);
              }}
              className="mt-4 inline-flex items-center justify-center w-full py-3.5 px-5 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors"
            >
              {site.ctaCabecalho.label}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
