import { expect, test } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// The browser's confirm()/alert() ignore the theme and the language: use useConfirm()
// from components/common/confirm-dialog (TL-919).
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'node_modules' ? [] : files(path);
    return /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path) ? [path] : [];
  });
}

test('no native confirm() or alert() in app/ or components/', () => {
  const root = join(import.meta.dir, '..');
  const offenders = [...files(join(root, 'app')), ...files(join(root, 'components'))]
    .filter((f) => /(^|[^\w.])(window\.)?(confirm|alert)\(/m.test(readFileSync(f, 'utf8')));
  expect(offenders).toEqual([]);
});
