// Manifest tests for Focus Familiar.
// Run with: npm test (node:test, no extra dependencies)
// Reads the real public/manifest.webmanifest and checks that it parses
// and has the fields an installable PWA needs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..');
const manifestPath = join(repoRoot, 'public', 'manifest.webmanifest');

function readManifest(): Record<string, unknown> {
  return JSON.parse(readFileSync(manifestPath, 'utf8'));
}

test('manifest parses as JSON', () => {
  const manifest = readManifest();
  assert.equal(typeof manifest, 'object');
  assert.ok(manifest !== null);
});

test('manifest has the required fields', () => {
  const manifest = readManifest();
  assert.equal(typeof manifest.name, 'string');
  assert.ok((manifest.name as string).length > 0);
  assert.equal(typeof manifest.short_name, 'string');
  assert.ok((manifest.short_name as string).length > 0);
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#17100b');
});

test('manifest lists 192 and 512 PNG icons that exist on disk', () => {
  const manifest = readManifest();
  const icons = manifest.icons as Array<{
    src: string;
    sizes: string;
    type: string;
    purpose?: string;
  }>;
  assert.ok(Array.isArray(icons));
  assert.ok(icons.length > 0);

  const png = icons.filter((icon) => icon.type === 'image/png');
  const has192 = png.some((icon) => icon.sizes === '192x192');
  const has512 = png.some((icon) => icon.sizes === '512x512');
  assert.ok(has192, 'expected a 192x192 PNG icon entry');
  assert.ok(has512, 'expected a 512x512 PNG icon entry');

  for (const icon of png) {
    const iconPath = join(repoRoot, 'public', icon.src.replace(/^\//, ''));
    const bytes = readFileSync(iconPath);
    assert.ok(bytes.length > 0, `${icon.src} is empty`);
    assert.equal(
      bytes.subarray(0, 8).toString('hex'),
      '89504e470d0a1a0a',
      `${icon.src} is not a real PNG`,
    );
  }
});
