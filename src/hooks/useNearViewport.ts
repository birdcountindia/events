import { useEffect, useState } from 'react';

/**
 * True once the element comes within `rootMargin` of the viewport (and stays
 * true). Used to start an image download a little before it scrolls into view;
 * the browser's own `loading="lazy"` starts 1250–2500 px ahead, which on a
 * page of 50 tiles means downloading nearly all of them up front.
 * Without IntersectionObserver support it reports true straight away.
 */
export function useNearViewport<T extends Element>(enabled: boolean, rootMargin = '600px 0px') {
  const [node, setNode] = useState<T | null>(null);
  const [near, setNear] = useState(() => !enabled || typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (near || !node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near, node, rootMargin]);

  return [setNode, near] as const;
}
