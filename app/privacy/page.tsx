import type { Metadata } from 'next';
import { msg } from '@lingui/core/macro';
import { LegalPage } from '@/components/legal/legal-page';
import { PRIVACY } from '@/lib/legal/privacy';
import { serverI18n } from '@/lib/i18n/server-i18n';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await serverI18n())._(msg`Privacy policy · TrackLin.es`) };
}

export default function PrivacyPage() {
  return <LegalPage body={PRIVACY} doc="privacy" />;
}
