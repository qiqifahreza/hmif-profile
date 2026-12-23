import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeUpload, imageInfo } from '../server/media.ts';
import { prepareSettings, prepareDivision } from '../src/lib/media.ts';

test('gambar memerlukan tipe yang sesuai dan jalur stabil', () => {
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
  const bytes = decodeUpload('data:image/png;base64,' + png);
  assert.ok(bytes);
  assert.equal(imageInfo(bytes).path, imageInfo(Buffer.from(png, 'base64')).path);
  assert.equal(decodeUpload('data:image/jpeg;base64,' + png), null);
  assert.equal(decodeUpload('data:image/svg+xml;base64,' + png), null);
  assert.equal(decodeUpload('data:image/png;base64,AA=='), null);
});

test('mengganti hanya media di salinan dan mempertahankan urutan foto', async () => {
  const upload = async (s: string) => 'storage/' + s;
  const settings = { logo_url: 'logo', hero_gallery: [{ image: 'foto', text: 'Judul' }] };
  assert.deepEqual(await prepareSettings(settings, upload), {
    logo_url: 'storage/logo', hero_gallery: [{ image: 'storage/foto', text: 'Judul' }],
  });
  assert.equal(settings.logo_url, 'logo');
  const person = { name: 'A', role: 'B', imageUrl: 'avatar' };
  const doc = { title: 'C', date: '', summary: '', photoUrls: ['1','2'] };
  const source = {
    slug: 'abc', name: 'ABC', shortName: 'A', about: '', leader: person,
    members: [], programs: [{ title: 'C', period: '', description: '', documentation: doc }],
  };
  const result = await prepareDivision(source, upload);
  assert.equal(result.leader.imageUrl, 'storage/avatar');
  assert.deepEqual(result.programs[0].documentation?.photoUrls, ['storage/1','storage/2']);
  assert.deepEqual(doc.photoUrls, ['1','2']);
});
