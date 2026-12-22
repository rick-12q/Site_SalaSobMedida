import { useEffect, useRef, useState } from 'react';

/** Fica verdadeiro quando o elemento entra na tela pela primeira vez. */
export function useVisto<T extends HTMLElement>(margem = '0px 0px -18% 0px') {
  const ref = useRef<T>(null);
  const [visto, setVisto] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visto) return;
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisto(true),
      { rootMargin: margem }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [margem, visto]);

  return { ref, visto };
}
