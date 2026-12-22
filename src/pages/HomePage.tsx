import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { HomeData, PageId, ProjetoItem } from '../types';
import { ProjectCard } from '../components/ProjectCard';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  data: HomeData;
  projetos: ProjetoItem[];
  onNavigate: (page: PageId) => void;
  onSelectProject: (projeto: ProjetoItem) => void;
}

export function HomePage({
  data,
  projetos,
  onNavigate,
  onSelectProject,
}: HomePageProps) {
  const featuredProjects = projetos.filter((p) => p.destaque).slice(0, 3);
  const marqueeItems = [...data.marquise, ...data.marquise, ...data.marquise];

  return (
    <div className="animate-page-enter">
      {/* Hero Arquitetônico */}
      <section className="relative min-h-[88vh] flex items-end overflow-hidden bg-obsidian pt-20">
        <div className="absolute inset-0">
          <SafeImage
            src={data.hero.imagemFundo}
            alt={data.hero.imagemAlt}
            loading="eager"
            className="w-full h-full object-cover animate-hero-zoom"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/38 to-black/22" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 pb-14 md:pb-20 pt-24">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#e3dfd6]">
              {data.hero.etiqueta}
            </p>
            <h1 className="text-[clamp(2.6rem,5.4vw,4.75rem)] font-medium text-white leading-[1.03] tracking-[-0.02em]">
              {data.hero.titulo}
            </h1>
            <p className="text-base sm:text-lg text-[#e8e5de]/92 leading-relaxed max-w-xl">
              {data.hero.descricao}
            </p>

            <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate('projetos')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-obsidian text-sm font-semibold hover:bg-[#e8e2d8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {data.hero.ctaPrimario}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('espaco')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full glass-panel-dark text-white text-sm font-medium hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {data.hero.ctaSecundario}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Faixa de Indicadores (Glassmorphism sobre Canvas Claro) */}
      <section className="relative z-20 -mt-8 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {data.indicadores.map((item) => (
            <div key={item.rotulo} className="space-y-1.5">
              <p className="font-display-serif text-3xl sm:text-4xl font-medium text-ink tabular-nums">
                {item.valor}
              </p>
              <p className="text-sm font-semibold text-ink">{item.rotulo}</p>
              <p className="text-xs text-muted leading-relaxed">{item.detalhe}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Marquise Discreta */}
      <section
        aria-label="Ambientes atendidos"
        className="mt-16 border-y border-black/8 py-5 overflow-hidden bg-canvas-alt/60"
      >
        <div className="animate-marquee flex items-center gap-10">
          {marqueeItems.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-10 text-sm font-medium text-ink-soft whitespace-nowrap"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-accent">
                ·
              </span>
            </span>
          ))}
        </div>
      </section>

      {/* Manifesto */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-20 md:py-28">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold tracking-wider text-accent">
                {data.manifesto.etiqueta}
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-ink leading-[1.1]">
                {data.manifesto.titulo}
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-6">
              {data.manifesto.paragrafos.map((p, idx) => (
                <p
                  key={idx}
                  className="text-base sm:text-lg text-ink-soft leading-relaxed max-w-2xl"
                >
                  {p}
                </p>
              ))}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('espaco')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-ink border-b border-ink pb-1 hover:text-accent hover:border-accent transition-colors cursor-pointer"
                >
                  {data.manifesto.cta}
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Pilares em Bloco Escuro com Glassmorphism */}
      <section className="bg-obsidian text-white ambient-grid-dark py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {data.pilares.map((pilar, idx) => (
              <Reveal key={pilar.numero} delayMs={idx * 90}>
                <div className="glass-panel-dark rounded-2xl p-8 h-full flex flex-col justify-between gap-8">
                  <span className="font-mono text-xs text-[#c7b392] tabular-nums">
                    {pilar.numero}
                  </span>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-medium text-white">
                      {pilar.titulo}
                    </h3>
                    <p className="text-sm text-[#c7c9ce] leading-relaxed">
                      {pilar.descricao}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Projetos em Destaque */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-20 md:py-28">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-accent">
                Portfólio Selecionado
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-ink">
                Projetos em Destaque
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projetos')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver todos os projetos
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuredProjects.map((projeto, idx) => (
            <Reveal key={projeto.id} delayMs={idx * 80} className="h-full">
              <ProjectCard projeto={projeto} onSelect={onSelectProject} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA Final em Glassmorphism */}
      <section className="ambient-grid-light pb-24 pt-4">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="glass-panel rounded-3xl p-8 sm:p-12 md:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold tracking-wider text-accent">
                  {data.ctaFinal.etiqueta}
                </p>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium text-ink leading-[1.08]">
                  {data.ctaFinal.titulo}
                </h2>
                <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                  {data.ctaFinal.descricao}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('contato')}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-center"
              >
                {data.ctaFinal.botao}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
