import { expect, test } from 'bun:test';
import { render } from '@/test/i18n';
import { ProjectSelect } from './project-switcher';

const current = { id: 'one', name: 'First' };
const other = { id: 'two', name: 'Second' };
const props = { currentId: current.id, onSwitch: () => {} };

test('shows the project you are in, and hides when there is no other', () => {
  expect(render(<ProjectSelect {...props} projects={[]} />)).toBe('');
  expect(render(<ProjectSelect {...props} projects={[current]} />)).toBe('');
  const html = render(<ProjectSelect {...props} projects={[current, other]} />);
  expect(html).toContain('data-slot="select-trigger"'); // the shadcn select, not a native one
  expect(html).toContain('aria-label="Switch project"');
  expect(html).toContain('data-guide="project-switcher"'); // the guide points at it
  expect(html).toContain('>First<');
});

test('a project missing from the list (archived) shows the prompt, not its id', () => {
  const html = render(<ProjectSelect {...props} currentId="gone" projects={[other]} />);
  expect(html).toContain('>Switch project<');
  expect(html).not.toContain('gone');
});

test('it lives in the header, not on the project page', async () => {
  const read = (path: string) => Bun.file(new URL(path, import.meta.url)).text();
  expect(await read('../../app/layout.tsx')).toContain('<ProjectSwitcher />');
  expect(await read('../../app/projects/[id]/page.tsx')).not.toContain('ProjectSwitcher');
});
