import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { McpConnect } from '@/components/settings/mcp-connect';
import { FEATURES } from '@/components/landing/features';
import { BoardPreview } from '@/components/landing/board-preview';
import { Card } from '@/components/ui/card';
import type { I18n } from '@lingui/core';
import { msg } from '@lingui/core/macro';

import { OUR_REQUEST_FORM, OUR_ROADMAP } from '@/lib/site/our-links';
import { billing, type PlanInfo } from '@/lib/api';
import { formatPrice, PLAN_NAMES } from '@/lib/org/plans';
import { serverI18n } from '@/lib/i18n/server-i18n';
import { siteOrigin } from '@/lib/server/origin';

// who we are, for agents and search (schema.org Organization + WebSite)
const siteIdentity = (origin: string) => JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'TrackLin.es', url: origin, logo: `${origin}/logo-tile.png`, sameAs: ['https://github.com/TrackLines'] },
    { '@type': 'WebSite', '@id': `${origin}/#website`, name: 'TrackLin.es', url: origin, publisher: { '@id': `${origin}/#organization` } },
  ],
}).replace(/</g, '\\u003c');

export default async function Home() {
  const { userId } = await auth();
  if (userId) redirect('/dashboard');
  // prices come from Stripe via the backend (TL-290); without them the plans still show their limits
  const i18n = await serverI18n();
  const prices = Object.fromEntries((await billing.plans().catch(() => [] as PlanInfo[])).map((p) => [p.id, formatPrice(i18n, p.price)]));

  const origin = await siteOrigin();

  return (
    <main>
      <link rel="ai-catalog" href="/.well-known/ai-catalog.json" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteIdentity(origin) }} />
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 md:pt-20">
        <h1 className="max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
          {i18n._(msg`Work moves forward. Everyone can see where.`)}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
          {i18n._(msg`Plan on simple boards with your team, hand tickets to your AI agents, and share a roadmap with anyone, no account needed to read it.`)}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/sign-up" className={buttonVariants({ size: 'lg' })}>{i18n._(msg`Start free`)}</Link>
          <Link href="/sign-in" className={buttonVariants({ size: 'lg', variant: 'outline' })}>{i18n._(msg`Sign in`)}</Link>
        </div>
        <BoardPreview />
      </section>

      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-3xl font-bold tracking-tight">{i18n._(msg`What makes it different`)}</h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => <Feature key={f.title.id} i18n={i18n} {...f} />)}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2 md:items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{i18n._(msg`Your agents pick up tickets like teammates`)}</h2>
          <p className="mt-4 text-muted-foreground">
            {i18n._(msg`Give an agent its own API key and it can read the board, claim the highest-priority ticket, move it along and leave a comment when it’s done. Every change shows who made it, person or agent.`)}
          </p>
          <p className="mt-3 text-muted-foreground">
            {i18n._(msg`You stay in charge: on boards with review turned on, an agent’s finished work waits for a person to approve it before it counts as done.`)}
          </p>
          <p className="mt-3 text-muted-foreground">
            {i18n._(msg`Connect Claude, Codex or any MCP client to the built-in MCP server and just ask it to pick up work. Prefer to script it? The same actions are a documented HTTP API, with the same permissions.`)}
          </p>
          <div className="mt-6">
            <McpConnect keyHint={i18n._(msg`Sign up, then create an API key for each agent in Your settings → API keys; every change it makes shows its name.`)} />
          </div>
        </div>
        <pre className="overflow-x-auto rounded-lg border bg-card p-5 font-mono text-xs leading-6 text-muted-foreground">
{`# connect Claude Code (or any MCP client)
claude mcp add -s user --transport http tracklines \\
  https://api.tracklin.es/mcp \\
  --header "Authorization: Bearer tl_ai_…"

# then just ask
> pick up the most urgent ticket on Backend

  list_backlog → claim_ticket → move_ticket
  … does the work …
  add_comment "Fixed in #42, tests pass"
  → needs review: you approve, it's Done`}
        </pre>
      </section>

      <section className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-12">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight">{i18n._(msg`Got an idea or found a bug?`)}</h2>
            <p className="mt-2 text-muted-foreground">
              {i18n._(msg`Tell us on our own request form, no account needed, and see what’s coming on our public roadmap. They’re the same form and roadmap you can share with your customers, so you’ll see exactly what they see.`)}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={OUR_REQUEST_FORM} className={buttonVariants({ size: 'lg', variant: 'outline' })}>{i18n._(msg`Send us a suggestion`)}</Link>
            <Link href={OUR_ROADMAP} className={buttonVariants({ size: 'lg', variant: 'ghost' })}>{i18n._(msg`See our roadmap`)}</Link>
          </div>
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-3xl font-bold tracking-tight">{i18n._(msg`Simple pricing`)}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <Plan name={PLAN_NAMES.free} price={prices.free || i18n._(msg`Free`)} blurb={i18n._(msg`One project and up to 20 members, with unlimited boards, tickets and roadmaps.`)} cta={i18n._(msg`Start free`)} href="/sign-up" />
            <Plan name={PLAN_NAMES.pro} primary price={prices.pro} blurb={i18n._(msg`Five projects and up to 20 members, for teams running a few things at once. Includes an audit log of the last year.`)} cta={i18n._(msg`Start free, upgrade any time`)} href="/sign-up" />
            <Plan name={PLAN_NAMES.enterprise} price={prices.enterprise} blurb={i18n._(msg`Unlimited projects and members, for the whole company, with an audit log kept for as long as you’re with us.`)} cta={i18n._(msg`Start free, upgrade any time`)} href="/sign-up" />
          </div>
        </div>
      </section>
    </main>
  );
}


function Feature({ i18n, icon: Icon, title, body, links }: (typeof FEATURES)[number] & { i18n: I18n }) {
  return (
    <li className="flex gap-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" aria-hidden /></span>
      <span>
        <strong className="font-semibold">{i18n._(title)}</strong>
        <span className="mt-1 block text-sm text-muted-foreground">{i18n._(body)}</span>
        {links && <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{links.map((l) => <Link key={l.href} href={l.href} className="text-sm font-medium text-primary hover:underline"
          {...(l.href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{i18n._(l.label)}</Link>)}</span>}
      </span>
    </li>
  );
}

function Plan({ name, price, blurb, cta, href, primary = false }: { name: string; price?: string; blurb: string; cta: string; href: string; primary?: boolean }) {
  return (
    <Card className="rounded-lg p-6">
      <h3 className="text-xl font-semibold">{name}</h3>
      {price && <p className="text-3xl font-bold tracking-tight">{price}</p>}
      <p className="text-muted-foreground">{blurb}</p>
      <Link href={href} className={buttonVariants({ variant: primary ? 'default' : 'outline', className: 'w-fit' })}>{cta}</Link>
    </Card>
  );
}
