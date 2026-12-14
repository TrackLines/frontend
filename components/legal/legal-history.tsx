'use client';

import { Trans, useLingui } from '@lingui/react/macro';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Markdown } from '@/components/common/markdown';
import { DOC_NAME, legalProse } from '@/components/legal/legal-page';
import { changes, current, HISTORY, longDate, previousOf, versionOf, type LegalDoc } from '@/lib/legal/legal-history';
import { cn } from '@/lib/utils';

// HistoryList: every published version of a document, newest first, each with what changed (TL-424).
export function HistoryList({ doc }: { doc: LegalDoc }) {
  const { i18n } = useLingui();
  const newest = current(doc).version;
  const title = i18n._(DOC_NAME[doc]);
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link href={`/${doc}`} className="text-sm text-muted-foreground hover:underline">← {title}</Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight"><Trans>{title}: every version</Trans></h1>
      <p className="mt-2 text-muted-foreground"><Trans>Each version stays here exactly as it was published, with what changed from the one before.</Trans></p>
      <ol className="mt-8 divide-y rounded-xl border">
        {[...HISTORY[doc]].reverse().map((v) => (
          <li key={v.version} className="grid gap-1 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/${doc}/${v.version}`} className="font-medium hover:underline">{longDate(v.version)}</Link>
              {v.version === newest && <Badge variant="secondary"><Trans>Current</Trans></Badge>}
            </div>
            <p className="text-sm text-muted-foreground">{v.summary}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}

// VersionPage: one published version, with what changed from the version before it.
export function VersionPage({ doc, version }: { doc: LegalDoc; version: string }) {
  const { t, i18n } = useLingui();
  const v = versionOf(doc, version);
  if (!v) notFound();
  const before = previousOf(doc, version);
  const diff = before ? changes(before.body, v.body).filter((c) => c.kind !== 'same') : [];
  const date = longDate(v.version);
  const since = before ? longDate(before.version) : '';
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link href={`/${doc}/history`} className="text-sm text-muted-foreground hover:underline">← <Trans>Every version</Trans></Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{i18n._(DOC_NAME[doc])}</h1>
      <p className="mt-2 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
        <span>{v.version === current(doc).version ? <Trans>Version from {date} (current)</Trans> : <Trans>Version from {date}</Trans>}</span>
        <span>{v.summary}</span>
      </p>
      {before && (
        <section aria-labelledby="changes" className="mt-8 grid gap-2 rounded-xl border p-4">
          <h2 id="changes" className="font-semibold"><Trans>What changed since {since}</Trans></h2>
          {diff.length === 0 ? <p className="text-sm text-muted-foreground"><Trans>Nothing in the text.</Trans></p> : (
            <ul className="grid gap-1 text-sm" aria-label={t`Changes`}>
              {diff.map((c, i) => (
                <li key={i} className={cn('rounded px-2 py-1', c.kind === 'added' ? 'bg-emerald-500/10' : 'bg-destructive/10 text-muted-foreground line-through')}>
                  <span className="sr-only">{c.kind === 'added' ? t`Added:` : t`Removed:`} </span>
                  <span aria-hidden className="mr-1 font-mono">{c.kind === 'added' ? '+' : '−'}</span>{c.text}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      <Markdown className={legalProse}>{v.body}</Markdown>
    </main>
  );
}
