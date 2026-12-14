import type { Metadata } from 'next';
import { msg } from '@lingui/core/macro';
import { serverI18n } from '@/lib/i18n/server-i18n';
import { HistoryList } from '@/components/legal/legal-history';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await serverI18n())._(msg`Terms of service: every version · TrackLin.es`) };
}

export default function History() {
  return <HistoryList doc="terms" />;
}
