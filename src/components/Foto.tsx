import { useState } from 'react';
import { arquivo } from '../lib/util';

interface Props { src: string; alt: string; className?: string; prioridade?: boolean }

/** Imagem com carregamento tardio e um aviso discreto se o arquivo faltar. */
export function Foto({ src, alt, className = '', prioridade = false }: Props) {
  const [falhou, setFalhou] = useState(false);
  if (falhou) return <div className={`foto foto--falha ${className}`} role="img" aria-label={alt}>Foto indisponível</div>;
  return (
    <img
      className={`foto ${className}`}
      src={arquivo(src)}
      alt={alt}
      width={992}
      height={992}
      loading={prioridade ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFalhou(true)}
    />
  );
}
