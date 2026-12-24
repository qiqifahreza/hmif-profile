import { decodeUpload, storeImage } from '../server/media.js';
import { appRequest, readSession } from '../server/cookie.js';
import type { ApiRequest, ApiResponse } from '../server/http.js';
import { backend } from '../server/backend.js';

interface DataBody {
  type?: unknown;
  payload?: Record<string, unknown> & {
    data?: Record<string, unknown>;
    slug?: string;
    id?: string | number;
  };
}

const collections = new Map([
  ['announcement', 'announcements'],
  ['competition', 'competitions'],
  ['blog', 'blogs'],
]);

export default async function handler(req: ApiRequest<DataBody>, res: ApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Metode tidak didukung' });
  }
  if (req.method === 'POST' && !appRequest(req)) return res.status(403).json({ error: 'Permintaan ditolak' });
  try {
    const { db, authorized } = backend();
    const privateRequest = req.method === 'POST' || req.headers['x-hmif-admin'] === '1';
    const admin = privateRequest && await authorized(readSession(req));
    if (privateRequest && !admin) {
      return res.status(403).json({ error: 'Silakan login ulang.' });
    }
    if (req.method === 'GET') {
      const published = (table: string) => {
        const query = db.from(table).select('*').order('created_at', { ascending: false });
        return (admin ? query : query.eq('is_published', true)).throwOnError();
      };
      const [settings, divisions, announcements, competitions, blogs] = await Promise.all([
        db.from('site_settings').select('*').eq('id', 1).single().throwOnError(),
        db.from('divisions').select('*').order('order_index').throwOnError(),
        published('announcements'),
        db.from('competitions').select('*').order('deadline').throwOnError(),
        published('blogs'),
      ]);
      return res.json({
        settings: settings.data, divisions: divisions.data, announcements: announcements.data,
        competitions: competitions.data, blogs: blogs.data,
      });
    }

    const { type, payload } = req.body || {};
    const invalid = () => res.status(400).json({ error: 'Periksa jenis operasi dan isi formulir.' });
    if (typeof type !== 'string' || !payload || typeof payload !== 'object' || Array.isArray(payload)) return invalid();
    if (type === 'upload-image') {
      const bytes = decodeUpload(payload.image);
      if (!bytes) return res.status(400).json({ error: 'Gunakan gambar JPEG atau PNG maksimal 3 MB.' });
      const url = await storeImage(db, bytes);
      return res.json({ url });
    }
    const { id, ...fields } = payload;
    if (type === 'update-settings') {
      await db.from('site_settings').update(fields).eq('id', 1).select('id').single().throwOnError();
    } else if (type === 'update-division') {
      const { slug, data } = payload;
      if (!slug || !data?.name || !data.leader || !Array.isArray(data.members) || !Array.isArray(data.programs)) return invalid();
      await db.from('divisions').update({
        name: data.name, short_name: data.shortName, about: data.about, leader: data.leader,
        co_leader: data.coLeader ?? null, members: data.members, programs: data.programs,
      }).eq('slug', slug).select('slug').single().throwOnError();
    } else {
      const match = /^(save|delete)-(announcement|competition|blog)$/.exec(type);
      const table = match && collections.get(match[2]);
      if (!table || !match) return invalid();
      const collection = db.from(table);
      if (match[1] === 'delete') {
        if (!id) return invalid();
        await collection.delete().eq('id', id).select('id').single().throwOnError();
      } else if (id) {
        await collection.update(fields).eq('id', id).select('id').single().throwOnError();
      } else {
        await collection.insert(fields).throwOnError();
      }
    }
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Operasi database gagal. Muat ulang dan coba lagi.' });
  }
}
