import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/site-footer';
import { HelpBot } from '@/components/layout/help-bot';
import { OnboardingGuide } from '@/components/onboarding/guide';
import { ScrollToTop } from '@/components/layout/scroll-to-top';
import { AndroidAppBanner } from '@/components/layout/android-app-banner';
import Image from 'next/image';
import Link from 'next/link';
import { headers } from 'next/headers';
import { ClerkProvider, Show } from '@clerk/nextjs';
import { shadcn } from '@clerk/themes';
import { ThemeProvider } from 'next-themes';
import { THEME } from '@/lib/site/theme';
import { ThemeChooser } from '@/components/layout/theme-chooser';
import { UserMenu } from '@/components/layout/user-menu';
import { ProjectSwitcher } from '@/components/project/project-switcher';
import { QuickAddTicket } from '@/components/ticket/quick-add-ticket';
import { TicketSearch } from '@/components/ticket/ticket-search';
import { NotificationsBell } from '@/components/work/notifications-bell';
import { CacheGuard } from '@/components/layout/cache-guard';
import { OrgSwitcher } from '@/components/layout/org-switcher';
import { FeatureFlags } from '@/components/layout/feature-flags';
import { I18n } from '@/components/layout/i18n-provider';
import { Toaster } from '@/components/ui/sonner';
import { ConfirmProvider } from '@/components/common/confirm-dialog';
import { ErrorReporter } from '@/components/layout/error-reporter';
import { msg } from '@lingui/core/macro';
import type { Locale } from '@/lib/i18n';
import { serverI18n, serverLocale } from '@/lib/i18n/server-i18n';
import { LanguageSync } from '@/components/layout/language-sync';
import { deDE, esES, frFR, nlNL, ptBR } from '@clerk/localizations';
import './globals.css';
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

// Clerk's sign-in and account screens in the same language; Klingon gets English (Clerk has none).
const CLERK: Partial<Record<Locale, typeof nlNL>> = { nl: nlNL, de: deDE, es: esES, pt: ptBR, fr: frFR };

export const metadata: Metadata = {
  title: 'TrackLin.es',
  description: 'Simple project boards and shareable roadmaps.',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // the strict CSP (Clerk middleware, TL-255) allows only inline scripts carrying this request's nonce:
  // next-themes' script (theme before first paint) needs it, or the browser blocks it on every page
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const locale = await serverLocale();
  const i18n = await serverI18n();
  return (
    // suppressHydrationWarning: next-themes sets the theme class on <html> before React hydrates
    <html lang={locale} className={cn("font-sans", geist.variable)} suppressHydrationWarning>
      <body>
        <ThemeProvider {...THEME} nonce={nonce}>
        <ClerkProvider dynamic appearance={{ theme: shadcn }} localization={CLERK[locale]}>
        <FeatureFlags>
        <I18n locale={locale}>
        <ConfirmProvider>
          <LanguageSync current={locale} />
          <CacheGuard />
          <AndroidAppBanner />
          {/* on phones: 16px gutters, tighter gaps, and the name and buttons' words drop to icons (TL-471) */}
          <header className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 py-4 print:hidden">
            <div className="flex min-w-0 items-center gap-2 sm:gap-4">
              <Link href="/" aria-label="TrackLin.es" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
                {/* the logo on its dark tile: its white ring would vanish on a light background */}
                <Image src="/logo-tile.png" alt="" width={28} height={28} className="size-7 rounded-md" priority />
                <span className="hidden sm:inline">TrackLin.es</span>
              </Link>
              <Show when="signed-in"><OrgSwitcher /></Show>
              <Show when="signed-in"><ProjectSwitcher /></Show>
            </div>
            <nav className="flex shrink-0 items-center gap-1.5 sm:gap-4" aria-label={i18n._(msg`Account`)}>
              {/* QuickAddTicket only renders on some pages, so it goes first: the toggle and avatar never move */}
              <Show when="signed-in"><QuickAddTicket /></Show>
              <Show when="signed-in"><TicketSearch /></Show>
              <Show when="signed-in"><OnboardingGuide nonce={nonce} /></Show>
              <Show when="signed-in"><NotificationsBell /></Show>
              <ThemeChooser />
              <Show when="signed-out">
                <Link href="/sign-in" className="text-sm text-muted-foreground hover:text-foreground">{i18n._(msg`Sign in`)}</Link>
                <Link href="/sign-up" className="text-sm font-medium hover:underline">{i18n._(msg`Create account`)}</Link>
              </Show>
              <Show when="signed-in"><UserMenu /></Show>
            </nav>
          </header>
          {children}
          <SiteFooter />
          <ScrollToTop />
          <Show when="signed-in"><HelpBot /></Show>
          {/* bottom left: the hosted drawer and its buttons are on the right */}
          <Toaster position="bottom-left" offset={8} mobileOffset={8} />
          <ErrorReporter />
        </ConfirmProvider>
        </I18n>
        </FeatureFlags>
        </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
