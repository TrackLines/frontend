import { expect, test } from 'bun:test';
import { render } from '@/test/i18n';
import { ProjectSwitcher } from './project-switcher';

test('only offers other projects and hides when there are none', () => {
  const current = { id: 'one', name: 'First' };
  const other = { id: 'two', name: 'Second' };
  const props = { currentId: current.id, onSwitch: () => {} };
  expect(render(<ProjectSwitcher {...props} projects={[current]} />)).not.toContain('<select');
  const html = render(<ProjectSwitcher {...props} projects={[current, other]} />);
  expect(html).toContain('value="two">Second');
  expect(html).not.toContain('First');
});
