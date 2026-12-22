import { ArrowUpRight } from 'lucide-react';
import type { ProjetoItem } from '../types';
import { SafeImage } from './SafeImage';

interface ProjectCardProps {
  projeto: ProjetoItem;
  onSelect: (projeto: ProjetoItem) => void;
  featured?: boolean;
}

export function ProjectCard({ projeto, onSelect, featured = false }: ProjectCardProps) {
  return (
    <article className="group flex flex-col h-full">
      <button
        type="button"
        onClick={() => onSelect(projeto)}
        className="text-left flex flex-col h-full w-full rounded-2xl overflow-hidden bg-surface border border-black/8 shadow-[0_10px_30px_-24px_rgba(22,24,26,0.22)] hover:shadow-[0_22px_44px_-24px_rgba(22,24,26,0.28)] transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div
          className={`relative w-full overflow-hidden bg-canvas-alt ${
            featured ? 'aspect-[16/10]' : 'aspect-[4/3]'
          }`}
        >
          <SafeImage
            src={projeto.imagemCapa}
            alt={projeto.titulo}
            fallbackLabel={projeto.titulo}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute bottom-4 right-4 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full glass-panel-hero text-ink">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </div>

        <div className="p-6 flex flex-col flex-1 justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted tabular-nums">
              <span>{projeto.categoria}</span>
              <span aria-hidden="true">·</span>
              <span>{projeto.area}</span>
              <span aria-hidden="true">·</span>
              <span>{projeto.ano}</span>
            </div>
            <h3 className="text-2xl font-medium text-ink tracking-tight group-hover:text-accent transition-colors">
              {projeto.titulo}
            </h3>
            <p className="text-sm text-ink-soft leading-relaxed line-clamp-2">
              {projeto.resumo}
            </p>
          </div>

          <div className="pt-3 border-t border-black/6 flex items-center justify-between text-xs text-muted">
            <span className="truncate">{projeto.local}</span>
            <span className="font-medium text-ink whitespace-nowrap shrink-0 ml-3 inline-flex items-center gap-1">
              Ver detalhes
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
