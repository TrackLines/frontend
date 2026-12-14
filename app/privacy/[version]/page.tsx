import type { Metadata } from 'next';
import { msg } from '@lingui/core/macro';
import { serverI18n } from '@/lib/i18n/server-i18n';
import { VersionPage } from '@/components/legal/legal-history';
import { HISTORY } from '@/lib/legal/legal-history';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await serverI18n())._(msg`Privacy policy (earlier version) · TrackLin.es`) };
}
export const dynamicParams = false; // only published versions
export const generateStaticParams = () => HISTORY.privacy.map((v) => ({ version: v.version }));

export default async function Version({ params }: { params: Promise<{ version: string }> }) {
  return <VersionPage doc="privacy" version={(await params).version} />;
}
