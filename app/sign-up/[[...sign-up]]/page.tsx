import type { Metadata } from 'next';
import { msg } from '@lingui/core/macro';
import { safeRedirect } from '@/lib/server/safe-redirect';
import { serverI18n } from '@/lib/i18n/server-i18n';
import { SignUp } from '@clerk/nextjs';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await serverI18n())._(msg`Create account · TrackLin.es`) };
}

type PageProps = { searchParams: Promise<{ redirect_url?: string | string[] }> };

export default async function SignUpPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect_url);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-6 py-12">
      <SignUp
        path="/sign-up"
        routing="path"
        forceRedirectUrl={redirectTo}
        signInUrl={`/sign-in?redirect_url=${encodeURIComponent(redirectTo)}`}
      />
    </main>
  );
}

