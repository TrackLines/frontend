import type { Metadata } from 'next';
import { msg } from '@lingui/core/macro';
import { ContactForm, ContactIntro } from '@/components/landing/contact-form';
import { serverI18n } from '@/lib/i18n/server-i18n';

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await serverI18n();
  return { title: i18n._(msg`Contact · TrackLin.es`), description: i18n._(msg`Questions about TrackLin.es, billing, privacy or deleting your data.`) };
}

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <ContactIntro />
      <ContactForm sourcePath="/contact" />
    </main>
  );
}
