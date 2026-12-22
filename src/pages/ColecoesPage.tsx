import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import type { AcabamentoItem, ColecaoItem } from '../types';
import { SafeImage } from '../components/SafeImage';
import { Reveal } from '../components/Reveal';

interface ColecoesPageProps {
  colecoes: ColecaoItem[];
  onRequestMaterial: (nomeAcabamento: string) => void;
}

function getSwatchTextureClass(textura: AcabamentoItem['textura']) {
  switch (textura) {
    case 'madeira':
      return 'swatch-grain';
    case 'pedra':
      return 'swatch-stone';
    case 'tecido':
      return 'swatch-fabric';
    default:
      return 'swatch-matte';
  }
}

function getTextureLabel(textura: AcabamentoItem['textura']) {
  switch (textura) {
    case 'madeira':
      return 'Amadeirado';
    case 'pedra':
      return 'Mineral / Pedra';
    case 'tecido':
      return 'Têxtil';
    default:
      return 'Fosco Acetinado';
  }
}

export function ColecoesPage({
  colecoes,
  onRequestMaterial,
}: ColecoesPageProps) {
  const [colecaoId, setColecaoId] = useState<string>(colecoes[0]?.id || '');
  const colecaoAtiva = useMemo(
    () => colecoes.find((c) => c.id === colecaoId) || colecoes[0],
    [colecoes, colecaoId]
  );

  const [acabamentoSelecionado, setAcabamentoSelecionado] =
    useState<AcabamentoItem | null>(colecaoAtiva?.acabamentos[0] || null);
  const [codigoCopiado, setCodigoCopiado] = useState<string | null>(null);

  const todosAcabamentos = useMemo(() => {
    const mapa = new Map<string, AcabamentoItem>();
    colecoes.forEach((col) => {
      col.acabamentos.forEach((ac) => {
        if (!mapa.has(ac.codigo)) {
          mapa.set(ac.codigo, ac);
        }
      });
    });
    return Array.from(mapa.values());
  }, [colecoes]);

  const handleTrocarColecao = (col: ColecaoItem) => {
    setColecaoId(col.id);
    setAcabamentoSelecionado(col.acabamentos[0] || null);
  };

  const handleCopiarCodigo = async (codigo: string) => {
    try {
      await navigator.clipboard.writeText(codigo);
      setCodigoCopiado(codigo);
      window.setTimeout(() => setCodigoCopiado(null), 1800);
    } catch {
      setCodigoCopiado(codigo);
      window.setTimeout(() => setCodigoCopiado(null), 1800);
    }
  };

  const detalheAtual =
    acabamentoSelecionado || colecaoAtiva?.acabamentos[0] || null;

  if (!colecaoAtiva) return null;

  return (
    <div className="animate-page-enter pt-24 md:pt-28 pb-24 ambient-grid-light">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Cabeçalho */}
        <header className="max-w-3xl space-y-4 mb-12">
          <p className="text-xs font-semibold tracking-wider text-accent">
            Moodboards & Acabamentos
          </p>
          <h1 className="text-[clamp(2.4rem,4.6vw,4rem)] font-medium text-ink leading-[1.05]">
            Coleções pensadas para dialogar com a sua arquitetura
          </h1>
          <p className="text-base text-ink-soft leading-relaxed">
            Explore nossas composições de MDF, lâminas naturais, texturas
            minerais e foscos acetinados. Clique em cada amostra para conferir o
            código de especificação e a aplicação recomendada.
          </p>
        </header>

        {/* Seletor de Moodboards */}
        <div
          className="inline-flex flex-wrap items-center gap-1.5 glass-pill-bar p-1.5 rounded-full mb-10"
          role="tablist"
          aria-label="Selecionar coleção de acabamentos"
        >
          {colecoes.map((col) => {
            const ativo = col.id === colecaoAtiva.id;
            return (
              <button
                key={col.id}
                type="button"
                role="tab"
                aria-selected={ativo}
                onClick={() => handleTrocarColecao(col)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  ativo
                    ? 'bg-obsidian text-white shadow-sm'
                    : 'text-ink-soft hover:text-ink hover:bg-black/5'
                }`}
              >
                {col.nome}
              </button>
            );
          })}
        </div>

        {/* Visualizador Interativo do Moodboard Ativo */}
        <div className="glass-panel rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch mb-20">
          <div className="lg:col-span-6 relative bg-canvas-alt min-h-[320px] lg:min-h-[500px]">
            <SafeImage
              src={colecaoAtiva.imagemReferencia}
              alt={`Referência da coleção ${colecaoAtiva.nome}`}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white space-y-1.5">
              <p className="text-xs font-medium text-[#e6dfd3]">
                {colecaoAtiva.linha} · {colecaoAtiva.sensacao}
              </p>
              <h2 className="text-3xl sm:text-4xl font-medium">
                {colecaoAtiva.nome}
              </h2>
            </div>
          </div>

          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                {colecaoAtiva.descricao}
              </p>

              <div className="text-xs text-muted">
                <span>Ambientes indicados: </span>
                <span className="text-ink font-medium">
                  {colecaoAtiva.ambientesIndicados.join(' · ')}
                </span>
              </div>

              {/* Amostras Táteis */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-ink">
                  Selecione um padrão para inspecionar
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                  {colecaoAtiva.acabamentos.map((ac) => {
                    const selecionado = detalheAtual?.codigo === ac.codigo;
                    return (
                      <button
                        key={`${colecaoAtiva.id}-${ac.codigo}`}
                        type="button"
                        onClick={() => setAcabamentoSelecionado(ac)}
                        className={`group text-left rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer bg-white ${
                          selecionado
                            ? 'border-accent ring-2 ring-accent/25 -translate-y-0.5'
                            : 'border-black/10 hover:border-black/25'
                        }`}
                      >
                        <div
                          className={`h-20 w-full ${getSwatchTextureClass(ac.textura)}`}
                          style={{ backgroundColor: ac.hex }}
                        />
                        <div className="p-2.5">
                          <p className="text-xs font-semibold text-ink truncate">
                            {ac.nome}
                          </p>
                          <p className="text-[11px] font-mono text-muted truncate">
                            {ac.codigo}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Painel de Inspeção da Amostra */}
            {detalheAtual && (
              <div className="rounded-2xl bg-white/80 border border-black/8 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl shrink-0 border border-black/10 ${getSwatchTextureClass(detalheAtual.textura)}`}
                    style={{ backgroundColor: detalheAtual.hex }}
                  />
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <span>{getTextureLabel(detalheAtual.textura)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{detalheAtual.codigo}</span>
                    </div>
                    <p className="text-base font-semibold text-ink">
                      {detalheAtual.nome}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {detalheAtual.aplicacao}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopiarCodigo(detalheAtual.codigo)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-black/12 bg-white text-xs font-medium text-ink hover:border-accent transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {codigoCopiado === detalheAtual.codigo ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-accent" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copiar código
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestMaterial(
                        `${detalheAtual.nome} (${detalheAtual.codigo})`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-obsidian text-white text-xs font-semibold hover:bg-accent transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Orçar
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cartela Completa */}
        <Reveal>
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/10 pb-6">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-wider text-accent">
                  Biblioteca de Referência
                </p>
                <h2 className="text-3xl sm:text-4xl font-medium text-ink">
                  Todos os padrões disponíveis
                </h2>
              </div>
              <p className="text-xs text-muted tabular-nums">
                {todosAcabamentos.length} acabamentos catalogados
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {todosAcabamentos.map((ac) => (
                <button
                  key={ac.codigo}
                  type="button"
                  onClick={() => handleCopiarCodigo(ac.codigo)}
                  className="text-left rounded-2xl overflow-hidden bg-surface border border-black/8 hover:border-accent/50 transition-all hover:-translate-y-0.5 cursor-pointer group"
                >
                  <div
                    className={`h-24 w-full ${getSwatchTextureClass(ac.textura)}`}
                    style={{ backgroundColor: ac.hex }}
                  />
                  <div className="p-3.5 space-y-1">
                    <p className="text-sm font-semibold text-ink truncate group-hover:text-accent transition-colors">
                      {ac.nome}
                    </p>
                    <p className="text-[11px] text-muted truncate">
                      {getTextureLabel(ac.textura)}
                    </p>
                    <p className="text-[11px] font-mono text-ink-soft pt-1">
                      {codigoCopiado === ac.codigo ? 'Código copiado' : ac.codigo}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
