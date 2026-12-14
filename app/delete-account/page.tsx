import type { Metadata } from 'next';
import { msg } from '@lingui/core/macro';
import { DeleteAccount } from '@/components/legal/delete-account';
import { serverI18n } from '@/lib/i18n/server-i18n';

export async function generateMetadata(): Promise<Metadata> {
  const i18n = await serverI18n();
  return {
    title: i18n._(msg`Delete your account · TrackLin.es`),
    description: i18n._(msg`How to delete your TrackLines account, and what happens to your data.`),
  };
}

// Public, as Google Play requires a web page for account deletion (TL-738).
export default function DeleteAccountPage() {
  return <DeleteAccount />;
}
