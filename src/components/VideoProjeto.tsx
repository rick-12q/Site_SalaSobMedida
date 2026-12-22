import { useEffect, useRef, useState } from 'react';
import { arquivo, menosMovimento } from '../lib/util';

interface Props { src: string; capa: string; titulo: string }

/** Toca sem som quando entra na tela e pausa ao sair. Só baixa quando aparece. */
export function VideoProjeto({ src, capa, titulo }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (menosMovimento() || rede?.saveData) return;
    v.muted = true;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.55) v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: [0, 0.55] }
    );
    obs.observe(v);
    return () => obs.disconnect();
  }, [falhou]);

  if (falhou) return null;
  return (
    <video
      ref={ref}
      className="projeto__video"
      src={arquivo(src)}
      poster={arquivo(capa)}
      aria-label={`Vídeo do projeto ${titulo}`}
      preload="none"
      muted
      loop
      playsInline
      controls
      onError={() => setFalhou(true)}
    />
  );
}
