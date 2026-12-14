'use client';

import { Trans } from '@lingui/react/macro';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

// One themed, translated confirmation for the whole app, in place of the browser's own dialog (TL-919).
// const ask = useConfirm(); if (!(await ask(t`Delete it?`))) return;  (not named confirm: test/native-dialogs bans that call)
export type ConfirmOptions = { action?: ReactNode; destructive?: boolean };
type Ask = (message: ReactNode, options?: ConfirmOptions) => Promise<boolean>;
type Pending = { message: ReactNode; options: ConfirmOptions; resolve: (ok: boolean) => void };

const ConfirmContext = createContext<Ask | null>(null);

export function useConfirm(): Ask {
  const ask = useContext(ConfirmContext);
  if (!ask) throw new Error('useConfirm needs a ConfirmProvider');
  return ask;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const current = useRef<Pending | null>(null);
  const close = (ok: boolean) => { current.current?.resolve(ok); current.current = null; setPending(null); };
  const ask = useCallback<Ask>((message, options = {}) => new Promise<boolean>((resolve) => {
    current.current?.resolve(false); // a second question replaces an unanswered first
    current.current = { message, options, resolve };
    setPending(current.current);
  }), []);
  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <ConfirmDialog open={pending !== null} message={pending?.message} options={pending?.options ?? {}} onAnswer={close} />
    </ConfirmContext.Provider>
  );
}

export function ConfirmDialog({ open, message, options, onAnswer }: { open: boolean; message: ReactNode; options: ConfirmOptions; onAnswer: (ok: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onAnswer(false); }}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle><Trans>Are you sure?</Trans></DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onAnswer(false)}><Trans>Cancel</Trans></Button>
          <Button variant={options.destructive === false ? 'default' : 'destructive'} onClick={() => onAnswer(true)} autoFocus>
            {options.action ?? <Trans>Confirm</Trans>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
