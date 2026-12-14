'use client';

import Link from 'next/link';
import { Trans, useLingui } from '@lingui/react/macro';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LoadError } from '@/components/layout/load-error';
import { ReportView } from '@/components/reports/report-view';
import { RollupView } from '@/components/reports/rollup-view';
import { ExportMenu, PrintCover, rangeDays } from '@/components/reports/export-menu';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ApiError, reports, type BoardReport, type RollupReport } from '@/lib/api';
import { presetOf, presetRange, PRESETS, readQuery, writeQuery, type Preset, type Range } from '@/lib/sprint/sprint-report';
import { useToken } from '@/lib/hooks/use-token';

// /reports?board=<id> | ?project=<id> | ?org=1, &from=&to=: a sprint report (TL-400). The address is the report: share it.
export default function ReportsPage() {
  return <Suspense><Reports /></Suspense>;
}

function Reports() {
  const { t, i18n } = useLingui();
  const token = useToken();
  const router = useRouter();
  const q = useSearchParams();
  const { scope, range } = readQuery(new URLSearchParams(q.toString()));
  const [report, setReport] = useState<BoardReport | null>(null);
  const [rollup, setRollup] = useState<RollupReport | null>(null);
  const [error, setError] = useState<number | null>(null);
  const key = `${scope?.kind}:${scope && 'id' in scope ? scope.id : ''}:${range.from}:${range.to}`;
  const loaded = token !== null;
  useEffect(() => {
    if (!loaded || !scope) return;
    setReport(null);
    setRollup(null);
    setError(null);
    let live = true; // a slower earlier answer mustn't land over this period's (audit)
    const only = <T,>(set: (v: T) => void) => (v: T) => { if (live) set(v); };
    const failed = only((e: unknown) => setError(e instanceof ApiError ? e.status : 500));
    if (scope.kind === 'board') reports.board(scope.id, range, token).then(only(setReport), failed);
    else if (scope.kind === 'project') reports.project(scope.id, range, token).then(only(setRollup), failed);
    else reports.org(range, token).then(only(setRollup), failed);
    return () => { live = false; };
  }, [key, loaded]); // token refreshes must not refetch

  if (!scope) return <Message><Trans>Open a report from a board’s past sprints, a project, or organization settings.</Trans></Message>;
  if (error === 403) return <Message><Trans>Only organization admins can see the organization’s report.</Trans></Message>;
  if (error) return <LoadError status={error} thing={scope.kind === 'project' ? 'project' : 'board'} />;

  const go = (r: Range) => router.replace(writeQuery(scope, r), { scroll: false });
  const preset = presetOf(range);
  const shown = rangeDays(i18n, range);
  return (
    <main className="report-print mx-auto max-w-6xl px-6 py-10 print:max-w-none print:px-0 print:py-0">
      {(report || rollup) && <PrintCover title={report?.board_name ?? rollup!.name} kind={scope.kind === 'board' ? t`board` : scope.kind === 'project' ? t`project` : t`organization`} range={range} />}
      {report && <Link href={`/boards/${report.board_id}`} className="text-sm text-muted-foreground hover:underline print:hidden">← {report.board_name}</Link>}
      {rollup && scope.kind === 'project' && <Link href={`/projects/${scope.id}`} className="text-sm text-muted-foreground hover:underline print:hidden">← {rollup.name}</Link>}
      {rollup && scope.kind === 'org' && <Link href="/settings" className="text-sm text-muted-foreground hover:underline print:hidden">← <Trans>Organization settings</Trans></Link>}
      <header className="mt-2 mb-8 grid gap-4 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
          <p className="text-sm font-medium text-muted-foreground"><Trans>Sprint report</Trans></p>
          {report || rollup
            ? <h1 className="mt-1 text-3xl font-bold tracking-tight">{report?.board_name ?? rollup!.name}</h1>
            : <Skeleton className="mt-1 h-9 w-56" />}
          <p className="mt-1 text-sm text-muted-foreground"><Trans>{shown.from} to {shown.to}</Trans></p>
          </div>
          {(report || rollup) && token && <ExportMenu scope={scope} range={range} name={report?.board_name ?? rollup!.name} token={token} />}
        </div>
        <div className="flex flex-wrap items-end gap-3 print:hidden">
          <ToggleGroup size="sm" variant="outline" aria-label={t`Period`} value={preset ? [preset] : []}
            onValueChange={(v) => { if (v[0]) go(presetRange(v[0] as Preset)); }}>
            {PRESETS.map((p) => <ToggleGroupItem key={p.id} value={p.id}>{i18n._(p.label)}</ToggleGroupItem>)}
          </ToggleGroup>
          <label className="grid gap-1 text-xs text-muted-foreground"><Trans>From</Trans>
            <Input type="date" value={range.from} max={range.to} onChange={(e) => e.target.value && go({ ...range, from: e.target.value })} className="h-8" />
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground"><Trans>To</Trans>
            <Input type="date" value={range.to} min={range.from} onChange={(e) => e.target.value && go({ ...range, to: e.target.value })} className="h-8" />
          </label>
        </div>
      </header>
      {report ? <ReportView report={report} /> : rollup ? <RollupView report={rollup} range={range} /> : <Skeleton role="status" aria-label={t`Loading the report…`} className="h-96 w-full" />}
    </main>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-xl px-6 py-16 text-muted-foreground">{children}</main>;
}
