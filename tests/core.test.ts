import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, matches, issue, valid } from '../server/session.ts';
import { parsePeriodRange } from '../src/utils/prokerStatus.ts';

test('kata sandi disimpan sebagai hash dengan salt unik', async () => {
  const hash = await hashPassword('contoh');
  assert.notEqual(hash, await hashPassword('contoh'));
  assert.ok(await matches('contoh', hash));
  assert.ok(!await matches('salah', hash));
  assert.ok(!await matches('contoh', 'contoh'));
});

test('sesi terikat pada akun, kunci server dan masa berlaku', () => {
  const header = 'Bearer ' + issue('key', 'hash');
  assert.ok(valid(header, 'key', 'hash'));
  assert.ok(!valid(header, 'key', 'new'));
  assert.ok(!valid(header, 'other', 'hash'));
  assert.ok(!valid('Bearer ' + issue('key', 'hash', Date.now() - 1), 'key', 'hash'));
  assert.ok(!valid(undefined, 'key', 'hash'));
});

test('tanggal kalender dan rentang Indonesia', () => {
  assert.equal(parsePeriodRange('2026-02-29'), null);
  assert.equal(parsePeriodRange('2028-02-29')?.start.getDate(), 29);
  assert.equal(parsePeriodRange('11 - 15 Desember 2026')?.start.getDate(), 11);
  assert.equal(parsePeriodRange('16 - 15 Desember 2026'), null);
  assert.equal(parsePeriodRange('x - 15 Desember 2026'), null);
});
