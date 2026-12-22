import { useState } from 'react';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import type { PageId, PoliticaData } from '../types';
import { Reveal } from '../components/Reveal';

interface PoliticaPageProps {
  data: PoliticaData;
  onNavigate: (page: PageId) => void;
}

export function PoliticaPage({ data, onNavigate }: PoliticaPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="animate-page-enter pt-24 md:pt-28 pb-24 ambient-grid-light">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Cabeçalho */}
        <header className="max-w-3xl space-y-4 mb-14">
          <p className="text-xs font-semibold tracking-wider text-accent">
            {data.hero.etiqueta}
          </p>
          <h1 className="text-[clamp(2.4rem,4.6vw,4rem)] font-medium text-ink leading-[1.05]">
            {data.hero.titulo}
          </h1>
          <p className="text-base text-ink-soft leading-relaxed">
            {data.hero.descricao}
          </p>
        </header>

        {/* Destaques de Garantia & Prazo */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {data.destaques.map((item, idx) => (
            <Reveal key={item.titulo} delayMs={idx * 70}>
              <div className="glass-panel rounded-2xl p-8 h-full space-y-3">
                <p className="font-display-serif text-4xl sm:text-5xl font-medium text-ink tabular-nums">
                  {item.valor}
                </p>
                <h2 className="text-xl font-medium text-ink">{item.titulo}</h2>
                <p className="text-sm text-ink-soft leading-relaxed">
                  {item.resumo}
                </p>
              </div>
            </Reveal>
          ))}
        </section>

        {/* Cláusulas Numeradas */}
        <section className="space-y-6 mb-20">
          {data.clausulas.map((clausula, idx) => (
            <Reveal key={clausula.numero} delayMs={Math.min(idx * 60, 180)}>
              <article className="bg-surface rounded-2xl border border-black/8 p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12">
                <div className="lg:col-span-5 space-y-2.5">
                  <span className="font-mono text-xs text-accent tabular-nums">
                    {clausula.numero}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-medium text-ink leading-tight">
                    {clausula.titulo}
                  </h2>
                  <p className="text-sm text-muted leading-relaxed">
                    {clausula.resumo}
                  </p>
                </div>

                <ul className="lg:col-span-7 space-y-3.5 text-sm sm:text-base text-ink-soft leading-relaxed border-t lg:border-t-0 lg:border-l border-black/8 pt-5 lg:pt-0 lg:pl-10">
                  {clausula.itens.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </section>

        {/* Perguntas Frequentes */}
        <section className="max-w-4xl space-y-8 mb-16">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-accent">
              Dúvidas Comuns
            </p>
            <h2 className="text-3xl sm:text-4xl font-medium text-ink">
              Perguntas Frequentes
            </h2>
          </div>

          <div className="glass-panel rounded-2xl divide-y divide-black/8 overflow-hidden">
            {data.perguntasFrequentes.map((faq, idx) => {
              const aberto = openFaq === idx;
              return (
                <div key={faq.pergunta}>
                  <button
                    type="button"
                    aria-expanded={aberto}
                    onClick={() => setOpenFaq(aberto ? null : idx)}
                    className="w-full px-6 sm:px-8 py-5 flex items-center justify-between gap-4 text-left hover:bg-black/[0.02] transition-colors cursor-pointer"
                  >
                    <span className="text-base font-medium text-ink">
                      {faq.pergunta}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-accent shrink-0 transition-transform duration-300 ${
                        aberto ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {aberto && (
                    <div className="px-6 sm:px-8 pb-6 text-sm sm:text-base text-ink-soft leading-relaxed">
                      {faq.resposta}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Suporte */}
        <Reveal>
          <div className="glass-panel rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-medium text-ink">
                Precisa de suporte técnico ou esclarecer uma cláusula?
              </h2>
              <p className="text-sm text-ink-soft">
                Nossa equipe de pós-venda responde diretamente pelos canais
                oficiais da loja.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contato')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
            >
              Falar com a equipe
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
