// Helpers for Demo.tsx files only. A piece itself never imports from here,
// so it can be copied into a project on its own.
import { useEffect, useState } from 'react';

export type Lang = 'en' | 'ar';

/** The preview page's language, live: the gallery toolbar flips <html lang dir>. */
export function useLang(): Lang {
  const read = (): Lang => (typeof document !== 'undefined' && document.documentElement.lang === 'ar' ? 'ar' : 'en');
  const [lang, setLang] = useState<Lang>(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setLang(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => obs.disconnect();
  }, []);
  return lang;
}

/** Pick the right string for the current language. */
export const t = (lang: Lang, en: string, ar: string) => (lang === 'ar' ? ar : en);

/** Numbers in the current language, tabular in CSS. */
export const num = (lang: Lang, n: number, opts?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en', opts).format(n);

export type DemoState = 'data' | 'loading' | 'empty' | 'error';

/** The state picked in the gallery, plus a working "Try again": error, then loading, then data. */
export function useDemoState(picked: string | undefined): [DemoState, () => void] {
  const [now, setNow] = useState<DemoState>((picked as DemoState) ?? 'data');
  const [tries, setTries] = useState(0);
  useEffect(() => setNow((picked as DemoState) ?? 'data'), [picked]);
  useEffect(() => {
    if (!tries) return;
    setNow('loading');
    const id = setTimeout(() => setNow('data'), 900);
    return () => clearTimeout(id);
  }, [tries]);
  return [now, () => setTries((n) => n + 1)];
}

// Made-up people, with long and Arabic names on purpose.
export const PEOPLE = [
  { en: 'Jane Doe', ar: 'جين دو' },
  { en: 'Sam Lee', ar: 'سام لي' },
  { en: 'Maximilian Alexander Example-Placeholder', ar: 'ماكسيميليان ألكسندر المثال الطويل' },
  { en: 'Nora Sample', ar: 'نورة نموذج' },
  { en: 'Alex Morgan', ar: 'أليكس مورغان' },
  { en: 'Mia Stone', ar: 'ميا ستون' },
  { en: 'فلان بن علان الفلاني', ar: 'فلان بن علان الفلاني' },
  { en: 'Leo Park', ar: 'ليو بارك' },
  { en: 'Ada Field', ar: 'آدا فيلد' },
  { en: 'John Doe', ar: 'جون دو' },
  { en: 'Lina Placeholder', ar: 'لينا مثال' },
  { en: 'Tom Baker', ar: 'توم بيكر' },
];

/** Small deterministic random, so demos look the same on every load. */
export function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
