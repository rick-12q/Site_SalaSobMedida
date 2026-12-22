import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ArrowUpRight } from 'lucide-react';
import type { ProjetoItem } from '../types';
import { SafeImage } from './SafeImage';

interface ProjectModalProps {
  projeto: ProjetoItem | null;
  onClose: () => void;
  onRequestProject: (tituloProjeto: string) => void;
}

export function ProjectModal({
  projeto,
  onClose,
  onRequestProject,
}: ProjectModalProps) {
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [projeto?.id]);

  useEffect(() => {
    if (!projeto) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && projeto.galeria.length > 1) {
        setImageIndex((prev) => (prev + 1) % projeto.galeria.length);
      }
      if (e.key === 'ArrowLeft' && projeto.galeria.length > 1) {
        setImageIndex((prev) =>
          prev === 0 ? projeto.galeria.length - 1 : prev - 1
        );
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [projeto, onClose]);

  if (!projeto) return null;

  const images =
    projeto.galeria && projeto.galeria.length > 0
      ? projeto.galeria
      : [projeto.imagemCapa];
  const currentImg = images[imageIndex] || projeto.imagemCapa;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 md:p-10 animate-backdrop-fade bg-black/55 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhes do projeto ${projeto.titulo}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl glass-panel-hero bg-white/92 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela"
          className="absolute top-4 right-4 z-20 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/90 text-ink border border-black/10 hover:bg-obsidian hover:text-white transition-colors shadow-sm cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Galeria */}
          <div className="lg:col-span-7 relative bg-canvas-alt flex flex-col">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[460px] lg:flex-1 overflow-hidden">
              <SafeImage
                src={currentImg}
                alt={`${projeto.titulo} — imagem ${imageIndex + 1}`}
                fallbackLabel={projeto.titulo}
                loading="eager"
                className="w-full h-full object-cover"
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto anterior"
                    onClick={() =>
                      setImageIndex((prev) =>
                        prev === 0 ? images.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md text-ink flex items-center justify-center border border-black/10 hover:bg-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Próxima foto"
                    onClick={() =>
                      setImageIndex((prev) => (prev + 1) % images.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md text-ink flex items-center justify-center border border-black/10 hover:bg-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="p-4 flex items-center gap-3 bg-white/70 border-t border-black/8">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setImageIndex(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === imageIndex
                        ? 'border-accent opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`Miniatura ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Informações Editoriais */}
          <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="space-y-2 pr-8">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted tabular-nums">
                  <span>{projeto.categoria}</span>
                  <span aria-hidden="true">·</span>
                  <span>{projeto.ano}</span>
                  <span aria-hidden="true">·</span>
                  <span>{projeto.clienteTipo}</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-medium text-ink leading-tight">
                  {projeto.titulo}
                </h2>
              </div>

              <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                {projeto.descricaoCompleta}
              </p>

              <div className="grid grid-cols-2 gap-4 py-5 border-y border-black/8 text-sm">
                <div>
                  <span className="block text-xs text-muted mb-1">Localização</span>
                  <span className="font-medium text-ink">{projeto.local}</span>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Área</span>
                  <span className="font-medium text-ink tabular-nums">
                    {projeto.area}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block text-xs text-muted mb-1">
                    Prazo de execução
                  </span>
                  <span className="font-medium text-ink tabular-nums">
                    {projeto.prazoExecucao}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs text-muted">
                  Acabamentos & Materiais
                </span>
                <p className="text-sm text-ink leading-relaxed">
                  {projeto.materiais.join(' · ')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onRequestProject(projeto.titulo)}
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors cursor-pointer"
            >
              Solicitar projeto semelhante
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
