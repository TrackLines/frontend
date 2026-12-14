import type { Metadata } from 'next';
import { msg } from '@lingui/core/macro';
import { LegalPage } from '@/components/legal/legal-page';
import { TERMS } from '@/lib/legal/terms';
import { serverI18n } from '@/lib/i18n/server-i18n';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await serverI18n())._(msg`Terms of service · TrackLin.es`) };
}

export default function TermsPage() {
  return <LegalPage body={TERMS} doc="terms" />;
}
