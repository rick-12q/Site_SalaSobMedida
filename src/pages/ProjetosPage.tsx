import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { ProjetoItem } from '../types';
import { ProjectCard } from '../components/ProjectCard';
import { Reveal } from '../components/Reveal';

interface ProjetosPageProps {
  projetos: ProjetoItem[];
  onSelectProject: (projeto: ProjetoItem) => void;
}

export function ProjetosPage({ projetos, onSelectProject }: ProjetosPageProps) {
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('Todos');
  const [busca, setBusca] = useState<string>('');

  const categorias = useMemo(() => {
    const unicas = Array.from(new Set(projetos.map((p) => p.categoria)));
    return ['Todos', ...unicas];
  }, [projetos]);

  const projetosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return projetos.filter((p) => {
      const combinaCategoria =
        categoriaAtiva === 'Todos' || p.categoria === categoriaAtiva;
      if (!combinaCategoria) return false;
      if (!termo) return true;
      return (
        p.titulo.toLowerCase().includes(termo) ||
        p.local.toLowerCase().includes(termo) ||
        p.categoria.toLowerCase().includes(termo) ||
        p.materiais.some((m) => m.toLowerCase().includes(termo))
      );
    });
  }, [projetos, categoriaAtiva, busca]);

  return (
    <div className="animate-page-enter pt-24 md:pt-28 pb-24 ambient-grid-light min-h-[85vh]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Cabeçalho */}
        <header className="max-w-3xl space-y-4 mb-12">
          <p className="text-xs font-semibold tracking-wider text-accent">
            Portfólio Completo
          </p>
          <h1 className="text-[clamp(2.4rem,4.6vw,4rem)] font-medium text-ink leading-[1.05]">
            Projetos executados sob medida
          </h1>
          <p className="text-base text-ink-soft leading-relaxed">
            Explore ambientes residenciais e corporativos pensados para unir
            ergonomia, durabilidade e linguagem atemporal. Clique em qualquer
            projeto para visualizar a galeria e os acabamentos utilizados.
          </p>
        </header>

        {/* Barra de Filtros & Busca com Glassmorphism */}
        <div className="glass-panel rounded-2xl p-3 sm:p-4 mb-12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            role="tablist"
            aria-label="Filtrar projetos por ambiente"
          >
            {categorias.map((cat) => {
              const ativo = categoriaAtiva === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={ativo}
                  onClick={() => setCategoriaAtiva(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    ativo
                      ? 'bg-obsidian text-white shadow-sm'
                      : 'text-ink-soft hover:text-ink hover:bg-black/5'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por projeto, local ou MDF"
              aria-label="Buscar projetos"
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white/80 border border-black/10 text-sm text-ink placeholder:text-muted/80 focus:border-accent transition-colors"
            />
            {busca && (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => setBusca('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Grade de Projetos */}
        {projetosFiltrados.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center space-y-4">
            <h2 className="text-2xl font-medium text-ink">
              Nenhum projeto encontrado
            </h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              Não encontramos resultados para os filtros selecionados. Limpe a
              busca para visualizar todo o portfólio.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoriaAtiva('Todos');
                setBusca('');
              }}
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-obsidian text-white text-xs font-semibold hover:bg-accent transition-colors cursor-pointer"
            >
              Mostrar todos os projetos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {projetosFiltrados.map((projeto, idx) => (
              <Reveal key={projeto.id} delayMs={Math.min(idx * 60, 240)} className="h-full">
                <ProjectCard projeto={projeto} onSelect={onSelectProject} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
