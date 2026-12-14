'use client';

import { Trans } from '@lingui/react/macro';
import Link from 'next/link';

// DeleteAccount: the public account deletion page (TL-738), as Google Play requires one. What's erased
// and kept here follows "How long we keep it" in the privacy policy: change both together.
export function DeleteAccount() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight"><Trans>Delete your TrackLines account</Trans></h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        <Trans>This is for your account in TrackLines, on the web at TrackLin.es and in the TrackLines Android app.</Trans>
      </p>

      <h2 className="mt-8 text-xl font-semibold"><Trans>How to delete it</Trans></h2>
      <ul className="mt-3 list-disc space-y-2 pl-6">
        <li><Trans><strong>In the Android app:</strong> open <strong>You</strong>, choose <strong>Delete account</strong>, and type DELETE to confirm.</Trans></li>
        <li><Trans><strong>If you can&apos;t use the app:</strong> ask us through the <Link href="/contact" className="underline">contact form</Link>, using the email address on your account.</Trans></li>
      </ul>

      <h2 className="mt-8 text-xl font-semibold"><Trans>What we erase</Trans></h2>
      <p className="mt-3"><Trans>Your account details (name, email address and language), your notifications, device notification subscriptions, mentions, time away and the invitations you accepted. Your API keys stop working.</Trans></p>

      <h2 className="mt-8 text-xl font-semibold"><Trans>What we keep</Trans></h2>
      <ul className="mt-3 list-disc space-y-2 pl-6">
        <li><Trans><strong>Your organization&apos;s work:</strong> what you added, such as tickets, comments, ticket history and audit log entries, stays with your organization for as long as it exists, but no longer shows your name.</Trans></li>
        <li><Trans><strong>Revoked API keys:</strong> a record that they existed (their name and a one-way hash, never the key itself).</Trans></li>
        <li><Trans><strong>Billing records:</strong> for as long as tax and accounting law requires.</Trans></li>
        <li><Trans><strong>Logs:</strong> for a short period, for security and troubleshooting.</Trans></li>
      </ul>

      <p className="mt-8 text-sm text-muted-foreground">
        <Trans>The <Link href="/privacy" className="underline">privacy policy</Link> has the full details.</Trans>
      </p>
    </main>
  );
}
