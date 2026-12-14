'use client';

import type { I18n } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ApiError, enquiries, type Enquiry } from '@/lib/api';
import { OUR_REQUEST_FORM } from '@/lib/site/our-links';

type State = { status: 'idle' | 'sending' | 'sent' } | { status: 'error'; message: string };

// sendError: what the person sees when their message didn't go.
export function sendError(i18n: I18n, err: unknown): string {
  if (err instanceof ApiError && err.status === 429) return i18n._(msg`Too many messages from your connection. Please try again in a minute.`);
  if (err instanceof ApiError && err.status === 400) return i18n._(msg`Please give your name, a valid email address and a message.`);
  return i18n._(msg`We couldn’t send your message. Please try again.`);
}

// ContactIntro: the contact page's heading and what the form is for.
export function ContactIntro() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight"><Trans>Contact us</Trans></h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        <Trans>Questions about TrackLin.es, billing, privacy, or getting a copy of or deleting your data? Send us a message and we&apos;ll get back to you.
        For product ideas and bugs, our <Link href={OUR_REQUEST_FORM} className="underline">request form</Link> goes straight to the team&apos;s board.</Trans>
      </p>
    </>
  );
}

// ContactForm: reaches the Tracklines team (enquiries are filed in ChewedFeed HQ). The hidden
// "website" field is a honeypot: people never see it, bots fill it in.
export function ContactForm({ sourcePath, send = enquiries.send }: { sourcePath: string; send?: (e: Enquiry) => Promise<void> }) {
  const { i18n } = useLingui();
  const [state, setState] = useState<State>({ status: 'idle' });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? '').trim();
    setState({ status: 'sending' });
    try {
      await send({ name: field('name'), email: field('email'), company: field('company') || undefined, message: field('message'), source_path: sourcePath,
        ...(field('website') && { website: field('website') }) });
      setState({ status: 'sent' });
    } catch (err) {
      setState({ status: 'error', message: sendError(i18n, err) });
    }
  }

  if (state.status === 'sent') {
    return <p role="status" className="rounded-lg border p-6"><Trans>Thanks, your message is on its way. We&apos;ll reply to the email address you gave.</Trans></p>;
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium"><Trans>Name</Trans><Input name="name" required maxLength={160} autoComplete="name" /></label>
        <label className="grid gap-1.5 text-sm font-medium"><Trans>Email</Trans><Input name="email" type="email" required maxLength={320} autoComplete="email" /></label>
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        <span><Trans>Company <span className="font-normal text-muted-foreground">(optional)</span></Trans></span>
        <Input name="company" maxLength={160} autoComplete="organization" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium"><Trans>Message</Trans><Textarea name="message" required maxLength={5000} rows={6} /></label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" defaultValue="" />
      {state.status === 'error' && <p role="alert" className="text-sm text-destructive">{state.message}</p>}
      <Button type="submit" className="justify-self-start" disabled={state.status === 'sending'}>{state.status === 'sending' ? <Trans>Sending…</Trans> : <Trans>Send message</Trans>}</Button>
    </form>
  );
}
