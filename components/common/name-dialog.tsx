'use client';

import { Trans, useLingui } from '@lingui/react/macro';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

type Props = {
  open: boolean;
  guide?: 'project';
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  placeholder?: string;
  initialValue?: string;
  submitLabel: string;
  children?: ReactNode;
  // throw to show an error; resolve to close
  onSubmit: (name: string) => Promise<void>;
};

// NameDialog asks for a single name, e.g. "New project" or "New board".
export function NameDialog({ open, guide, onOpenChange, title, description, placeholder, initialValue = '', submitLabel, children, onSubmit }: Props) {
  const { t } = useLingui();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) setName(initialValue);
  }, [open, initialValue]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSubmit(name.trim());
      setName('');
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t`Something went wrong. Please try again.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setError(''); }}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
          <label className="grid gap-1.5 text-sm font-medium">
            <Trans>Name</Trans>
            <Input data-guide={guide && 'project-name'} autoFocus required maxLength={120} placeholder={placeholder} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {children}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button data-guide={guide && 'project-submit'} type="submit" disabled={saving || !name.trim()}>{saving ? <Trans>Saving…</Trans> : submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
