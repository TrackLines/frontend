'use client';

import { Trans } from '@lingui/react/macro';
import Link from 'next/link';

// DocsLink: a guide's way back to the docs, in the reader's language (the guides are server pages).
export function DocsLink() {
  return <Link href="/docs" className="text-sm text-muted-foreground hover:underline">← <Trans>Docs</Trans></Link>;
}
