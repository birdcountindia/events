import { useEffect } from 'react';

const SITE = 'Bird Count India';

/** Sets document.title; pass null for the home page. */
export function usePageTitle(title: string | null | undefined) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} · Event Reports`;
  }, [title]);
}
