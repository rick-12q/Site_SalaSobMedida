import { ArrowUpRight } from 'lucide-react';
import type { EspacoData, PageId } from '../types';
import { Reveal } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';

interface EspacoPageProps {
  data: EspacoData;
  onNavigate: (page: PageId) => void;
}

export function EspacoPage({ data, onNavigate }: EspacoPageProps) {
  return (
    <div className="animate-page-enter pt-24 md:pt-28">
      {/* Split Hero O Espaço */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold tracking-wider text-accent">
              {data.hero.etiqueta}
            </p>
            <h1 className="text-[clamp(2.3rem,4.2vw,3.85rem)] font-medium text-ink leading-[1.06]">
              {data.hero.titulo}
            </h1>
            <p className="text-base text-ink-soft leading-relaxed">
              {data.hero.descricao}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('contato')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors cursor-pointer"
              >
                {data.cta.botao}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative rounded-3xl overflow-hidden bg-canvas-alt min-h-[340px] lg:min-h-[480px]">
            <SafeImage
              src={data.hero.imagem}
              alt={data.hero.imagemAlt}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* História do Ateliê */}
      <section className="border-t border-black/8 bg-canvas-alt/55 py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
              <h2 className="lg:col-span-5 text-3xl sm:text-4xl font-medium text-ink leading-tight">
                {data.historia.titulo}
              </h2>
              <div className="lg:col-span-7 space-y-5">
                {data.historia.paragrafos.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-base sm:text-lg text-ink-soft leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Ambientes em Exposição */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-20 md:py-28 space-y-20">
        {data.ambientesShowroom.map((amb, idx) => {
          const isReversed = idx % 2 === 1;
          return (
            <Reveal key={amb.numero}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                <div
                  className={`lg:col-span-7 rounded-2xl overflow-hidden bg-canvas-alt aspect-[16/10] ${
                    isReversed ? 'lg:order-2' : ''
                  }`}
                >
                  <SafeImage
                    src={amb.imagem}
                    alt={amb.imagemAlt}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>

                <div
                  className={`lg:col-span-5 space-y-5 ${
                    isReversed ? 'lg:order-1' : ''
                  }`}
                >
                  <span className="font-mono text-xs text-accent tabular-nums">
                    {amb.numero}
                  </span>
                  <h3 className="text-3xl sm:text-4xl font-medium text-ink leading-tight">
                    {amb.titulo}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                    {amb.descricao}
                  </p>
                  <div className="pt-4 border-t border-black/8 text-xs text-muted leading-relaxed">
                    {amb.detalhes.join(' · ')}
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </section>

      {/* Nosso Processo */}
      <section className="bg-obsidian text-white ambient-grid-dark py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="max-w-2xl space-y-3 mb-14">
              <p className="text-xs font-semibold tracking-wider text-[#c7b392]">
                Do Briefing à Montagem
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-white">
                Como conduzimos cada projeto
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.processo.map((step, idx) => (
              <Reveal key={step.numero} delayMs={idx * 70}>
                <div className="glass-panel-dark rounded-2xl p-7 h-full flex flex-col justify-between gap-8">
                  <div className="flex items-center justify-between text-xs font-mono text-[#c7b392] tabular-nums">
                    <span>{step.numero}</span>
                    <span>{step.duracao}</span>
                  </div>
                  <div className="space-y-2.5">
                    <h3 className="text-2xl font-medium text-white">
                      {step.etapa}
                    </h3>
                    <p className="text-sm text-[#c7c9ce] leading-relaxed">
                      {step.descricao}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Showroom */}
      <section className="ambient-grid-light py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="glass-panel rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="max-w-xl space-y-2">
                <h2 className="text-3xl sm:text-4xl font-medium text-ink">
                  {data.cta.titulo}
                </h2>
                <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                  {data.cta.descricao}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('contato')}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-center"
              >
                {data.cta.botao}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
