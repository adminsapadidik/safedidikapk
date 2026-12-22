import test from 'node:test';
import assert from 'node:assert/strict';
import { buildZipBytes, computeCrc32 } from './zipBuilder';

test('computeCrc32 matches standard IEEE 802.3 checksum for "123456789"', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(computeCrc32(bytes), 0xcbf43926);
});

test('buildZipBytes creates a valid PKZIP archive with local, central, and EOCD headers', () => {
  const archive = buildZipBytes([
    { path: 'SafeDidik/version.json', content: '{"versionName":"1.0.3"}' },
    { path: 'SafeDidik/settings.gradle.kts', content: 'rootProject.name = "SafeDidik"\n' },
  ]);

  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50);

  const eocdOffset = archive.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 8, true), 2);
  assert.equal(view.getUint16(eocdOffset + 10, true), 2);
});

test('buildZipBytes handles binary Uint8Array entries with correct checksum and size', () => {
  const payload = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const archive = buildZipBytes([{ path: 'SafeDidik/logo.png', content: payload }]);

  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
  assert.equal(view.getUint32(14, true), computeCrc32(payload));
  assert.equal(view.getUint32(18, true), payload.length);
  assert.equal(view.getUint32(22, true), payload.length);
});
