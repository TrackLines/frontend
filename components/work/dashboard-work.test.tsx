import { expect, test } from 'bun:test';
import { render as renderToStaticMarkup } from '@/test/i18n';
import { DashboardWorkView, SHOW, SHOW_CREATED } from './dashboard-work';
import type { Mention, TicketSearchResult } from '@/lib/api';

const mine = { id: 't1', key: 'TL-12', title: 'Fix login', column_id: 'c', position: 0, description: '', created_by: 'x', priority: 'urgent', blocked: true,
  project_name: 'TrackLines', board_id: 'b', board_name: 'Backend', column_name: 'In progress', done: false, snippet: '' } as TicketSearchResult;
const raised = { ...mine, id: 't9', key: 'TL-99', title: 'Idea I raised', blocked: false, priority: 'medium', column_name: null } as TicketSearchResult;
const mention: Mention = { ticket_id: 't2', key: 'TL-40', title: 'Old bug', done: true, project_name: 'TrackLines', actor: 'user_bo', comment_id: 'c1', mentioned_at: new Date().toISOString(), muted: false };

test('my assigned tickets and the tickets that mention me', () => {
  const html = renderToStaticMarkup(<DashboardWorkView assigned={[mine]} created={[]} mentioned={[mention, { ...mention, ticket_id: 't3', key: 'TL-41', actor: 'Codex', done: false }]}
    people={[{ id: 'user_bo', label: 'Bo Jones', kind: 'person' }]} />);
  for (const s of ['Assigned to me', 'href="/my-work"', 'TL-12', 'href="/tickets/t1"', 'Fix login', 'Urgent', 'Blocked', 'In progress',
    'Mentions', 'href="/mentions"', 'TL-40', 'href="/tickets/t2"', 'Bo Jones', 'Codex', 'line-through']) expect(html).toContain(s);
  expect(html).not.toContain('Created by me'); // no created tickets → no tab
});

test('the Created by me tab appears only once I have created a ticket', () => {
  const html = renderToStaticMarkup(<DashboardWorkView assigned={[mine]} created={[raised]} mentioned={[]} people={[]} />);
  expect(html).toContain('Assigned to me');
  expect(html).toContain('Created by me');
  expect(html).toContain('TL-99');
  expect(html).toContain('Idea I raised');
});

test('empty sections are not shown (TL-490)', () => {
  // nothing assigned, nothing created, no mentions → nothing renders at all
  expect(renderToStaticMarkup(<DashboardWorkView assigned={[]} created={[]} mentioned={[]} people={[]} />)).toBe('');
  // mentions present but nothing assigned/created → only the Mentions card
  const onlyMentions = renderToStaticMarkup(<DashboardWorkView assigned={[]} created={[]} mentioned={[mention]} people={[]} />);
  expect(onlyMentions).toContain('Mentions');
  expect(onlyMentions).not.toContain('Assigned to me');
  // assigned present but no mentions → no Mentions card
  const onlyWork = renderToStaticMarkup(<DashboardWorkView assigned={[mine]} created={[]} mentioned={[]} people={[]} />);
  expect(onlyWork).toContain('Assigned to me');
  expect(onlyWork).not.toContain('Mentions');
});

test('loading and failed keep the cards', () => {
  const loading = renderToStaticMarkup(<DashboardWorkView assigned={null} created={null} mentioned={null} people={[]} />);
  expect(loading).toContain('Loading…');
  expect(renderToStaticMarkup(<DashboardWorkView assigned="failed" created={[]} mentioned={[]} people={[]} />)).toContain('role="alert"');
  // TL-920: a failed list offers Try again, not "refresh the page"
  const failed = renderToStaticMarkup(<DashboardWorkView assigned="failed" created={[]} mentioned={[]} people={[]} onRetry={() => {}} />);
  expect(failed).toContain('Try again');
  expect(failed).not.toContain('refresh');
});

test('a tab that shows only some of my tickets says how many there are, and links to them all (TL-548)', () => {
  const html = renderToStaticMarkup(<DashboardWorkView assigned={[mine]} created={[raised]} mentioned={[]} people={[]} totals={{ assigned: 1, created: 9 }} />);
  expect(html).toContain('1 of 9 tickets');
  expect(html).toContain('href="/my-work?tab=created"');
  expect(html).not.toContain('1 of 1'); // assigned shows everything: no count
  const only = renderToStaticMarkup(<DashboardWorkView assigned={[mine]} created={[]} mentioned={[]} people={[]} totals={{ assigned: 7 }} />);
  expect(only).toContain('1 of 7 tickets');
});

test('Created by me shows 4, so its footer takes the fifth row and the card keeps its height (TL-572)', () => {
  expect(SHOW).toBe(5);
  expect(SHOW_CREATED).toBe(4);
  const four = Array.from({ length: 4 }, (_, i) => ({ ...raised, id: `c${i}`, key: `TL-${i}` }));
  const html = renderToStaticMarkup(<DashboardWorkView assigned={[mine]} created={four} mentioned={[]} people={[]} totals={{ created: 9 }} />);
  expect(html).toContain('of 9 tickets');
});

// TL-588: the panel's mentions have the same watch toggle as the Mentions page
test('mentions in the panel have the watch toggle', () => {
  const html = renderToStaticMarkup(<DashboardWorkView assigned={[]} created={[]} mentioned={[mention, { ...mention, ticket_id: 't3', muted: true }]} people={[]} token="tk" />);
  expect(html).toContain('aria-label="Stop watching"');
  expect(html).toContain('aria-label="Watch again"');
  expect(html).toContain('group-hover:opacity-100'); // only on hover in the panel, so it doesn't look busy
});

// TL-694: on a phone, My work and Mentions are one tabbed panel; the two cards are for wider screens
const mobile = (html: string) => html.slice(html.indexOf('data-mobile-work'), html.indexOf('hidden gap-4 md:grid'));
test('phones get one panel with a tab each for assigned, created and mentions', () => {
  const html = renderToStaticMarkup(<DashboardWorkView assigned={[mine]} created={[raised]} mentioned={[mention]} people={[]} />);
  expect(html).toContain('class="mb-8 md:hidden"'); // the panel is phones only…
  expect(html).toContain('mb-10 hidden gap-4 md:grid md:grid-cols-2'); // …and the cards wider screens only
  const panel = mobile(html);
  for (const tab of ['>Assigned<', '>Created<', '>Mentions<']) expect(panel).toContain(tab);
  expect(panel).toContain('Fix login'); // the first tab's tickets
  expect(panel).toContain('href="/my-work"'); // its "All my work"
  expect(panel.match(/role="tab"/g)).toHaveLength(3);
});

test('the phone panel leaves out tabs with nothing in them', () => {
  const panel = mobile(renderToStaticMarkup(<DashboardWorkView assigned={[]} created={[]} mentioned={[mention]} people={[]} />));
  expect(panel.match(/role="tab"/g)).toHaveLength(1); // mentions only
  expect(panel).toContain('Old bug');
  expect(panel).toContain('href="/mentions"');
  expect(panel).not.toContain('>Assigned<');
});

test('the Latest tab shows on the Mentions card only when switched on, and pages past 5', () => {
  const off = renderToStaticMarkup(<DashboardWorkView assigned={[]} created={[]} mentioned={[mention]} people={[]} />);
  expect(off).not.toContain('Latest');
  const seven = Array.from({ length: 7 }, (_, i) => ({ ...mine, id: `l${i}`, key: `TL-${200 + i}`, title: `New ${i}` }));
  const on = renderToStaticMarkup(<DashboardWorkView assigned={[]} created={[]} mentioned={[]} latest={seven} people={[]} />);
  expect(on).toContain('Latest');
  expect(on).toContain('Mentions'); // the card stays for the tab, even with no mentions
  expect(on).toContain('TL-204');
  expect(on).not.toContain('TL-205'); // page 2
  expect(on).toContain('href="#latest-tickets"');
  const few = renderToStaticMarkup(<DashboardWorkView assigned={[]} created={[]} mentioned={[]} latest={seven.slice(0, 5)} people={[]} />);
  expect(few).not.toContain('href="#latest-tickets"'); // one page: no pager
});
