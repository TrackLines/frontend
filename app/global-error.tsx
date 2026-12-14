'use client';

import { Trans } from '@lingui/react/macro';
import { useEffect, useState } from 'react';
import { I18n } from '@/components/layout/i18n-provider';
import type { Locale } from '@/lib/i18n';
import { isLocale } from '@/lib/i18n/locale';
import { reportClient } from '@/lib/server/report';

// The root layout itself crashed: reported to Bugfixes (TL-292). It replaces the whole page, so it
// brings its own html and body, without the app's styles: system colours follow light or dark mode,
// and the language is the page's.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // the crashed layout's language: React keeps the one <html> and only updates it, so it's still set here
  const [locale] = useState<Locale>(() => { const lang = typeof document === 'undefined' ? '' : document.documentElement.lang; return isLocale(lang) ? lang : 'en'; });
  useEffect(() => { reportClient('boundary', error); }, [error]);
  return (
    <html lang={locale} style={{ colorScheme: 'light dark' }}>
      <body style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 560, margin: '64px auto', padding: '0 24px', background: 'Canvas', color: 'CanvasText' }}>
        <I18n locale={locale}>
          <h1><Trans>Something went wrong</Trans></h1>
          <p><Trans>We’ve been told about it.</Trans></p>
          <button type="button" onClick={reset}><Trans>Try again</Trans></button>
        </I18n>
      </body>
    </html>
  );
}
