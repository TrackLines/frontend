import { expect, test } from 'bun:test';

const src = (path: string) => Bun.file(new URL(`../${path}`, import.meta.url)).text();

// TL-920: the board's "No tickets match" counts the epic filter, and Clear filters clears it too
test('board: the epic filter counts as a filter and Clear filters clears it (source)', async () => {
  const page = await src('app/boards/[id]/page.tsx');
  expect(page).toContain("assigneeFilter !== 'all' || epicFilter)");
  expect(page).toMatch(/const clearFilters = \(\) => \{[^}]*setEpicFilter\(''\)/);
  expect(page).toContain("epicQuery(ticketFilterQuery(searchParams.toString(), [], []), '')");
});

// TL-920: a failed refresh keeps the last-seen projects and offers Try again
test('dashboard: a failed load is an inline alert, not the whole page (source)', async () => {
  const page = await src('app/dashboard/page.tsx');
  expect(page).not.toMatch(/if \(failed\) return/);
  expect(page).toContain('onClick={load}><Trans>Try again</Trans>');
});
