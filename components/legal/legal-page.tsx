'use client';

import type { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import Link from 'next/link';
import { Markdown } from '@/components/common/markdown';
import { current, longDate, type LegalDoc } from '@/lib/legal/legal-history';

export const legalProse = 'legal mt-8 grid gap-4 leading-7 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mt-1 [&_a]:underline';

// DOC_NAME: each document's title in the reader's language (translate with i18n._). The documents
// themselves stay as published.
export const DOC_NAME: Record<LegalDoc, MessageDescriptor> = { terms: msg`Terms of service`, privacy: msg`Privacy policy` };

// LegalPage: the privacy policy and terms share one readable layout. The date is the newest published
// version's, and links to every earlier version and what changed (TL-424).
export function LegalPage({ body, doc }: { body: string; doc: LegalDoc }) {
  const { i18n } = useLingui();
  const date = longDate(current(doc).version);
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">{i18n._(DOC_NAME[doc])}</h1>
      <p className="mt-2 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
        <span><Trans>Last updated {date}</Trans></span>
        <Link href={`/${doc}/history`} className="underline"><Trans>Earlier versions and what changed</Trans></Link>
      </p>
      <Markdown className={legalProse}>{body}</Markdown>
    </main>
  );
}
