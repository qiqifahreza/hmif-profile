// Synthetic data for the dedicated staging build. No network fallback.
import { DEFAULT_SETTINGS } from '../../src/data/defaults';
const photo = '/stage-logo.png';
const divisions = ['kahim-wakahim','sekretaris','bendahara','psdm','kominfo','ristek','kewirausahaan','humas']
.map((slug,index) => ({
  slug, name:slug.toUpperCase(),short_name:slug.toUpperCase(),about:'Divisi simulasi HMIF',order_index:index,
  leader:{name:'Pengurus Uji', role:'Ketua',imageUrl:photo},
  members:[{name:'Anggota Uji',role:'Staf',imageUrl:photo}],
  programs:Array.from({length:slug==='psdm'?4:slug==='ristek'?1:0},(_,i)=>({
    title:slug.toUpperCase()+' Kegiatan '+(i+1),description:'Contoh program staging',status:'Selesai',
    period:'1 Januari 2026',documentation:{title:'Simulasi',date:'1 Januari 2026',summary:'Foto uji',photoUrls:[photo]},
  })),
}));
const article = {id:'example',title:'Contoh konten staging',content:'Untuk pengujian HMIF',published_date:'2026-01-01',is_published:true,created_at:'2026-01-01'};
const seed = {
  site_settings:[{...DEFAULT_SETTINGS,id:1,cabinet_name:'HMIF · STAGING',hero_title:'Portal uji HMIF UISI',logo_url:photo,hero_gallery:[{image:photo,text:'Logo HMIF'}]}],
  divisions, announcements:[{...article,poster_url:photo}],
  blogs:[{...article,author:'HMIF',tags:['Simulasi'],excerpt:'Contoh',cover_url:photo}],
  competitions:[{id:'example',title:'Kompetisi uji',organizer:'HMIF',deadline:'2030-01-01',registration_link:'https://example.org/',poster_url:photo,status:'Dibuka'}],
};
const cacheKey = (path:string) => process.env.VITE_SITE_URL + '/__fixtures/' + path;
const ttl = {'Cache-Control':'public, max-age=1200'};
export const readPhoto = async (name:string) => await caches.default.match(cacheKey(name)) || new Response('Expired',{status:404});
export async function fixtureFetch(input, init) {
  const req = new Request(input,init);
  const {pathname,searchParams} = new URL(req.url);
  const table = pathname.split('/').pop();
  if (table==='admin_creds') {
    if (req.method!=='GET') return new Response(null,{status:403});
    return Response.json({username:'stage-editor',password:process.env.STAGING_HASH});
  }
  if (/^\/storage\/v1\/object\/hmif-public-media\/images\/[a-f0-9]{64}\.(png|jpg)$/.test(pathname)) {
    const headers = {...ttl,'Content-Type':table.endsWith('png')?'image/png':'image/jpeg','X-Content-Type-Options':'nosniff'};
    await caches.default.put(cacheKey(table), new Response(await req.arrayBuffer(),{headers}));
    return Response.json({Key:table});
  }
  if (!Object.hasOwn(seed,table)) return new Response(null,{status:404});
  const cached = await caches.default.match(cacheKey(table));
  const rows = cached ? await cached.json() : structuredClone(seed[table]);
  const selected = row => [...searchParams].every(([k,v])=>!v.startsWith('eq.') || String(row[k])===v.slice(3));
  if (req.method==='GET') {
    const result = rows.filter(selected);
    return Response.json(table==='site_settings'?result[0]:result);
  }
  const idx = rows.findIndex(selected);
  if (req.method==='POST') rows.push({...await req.json(),id:crypto.randomUUID()});
  else if (idx<0) return new Response(null,{status:404});
  else if (req.method==='PATCH') Object.assign(rows[idx],await req.json());
  else if (req.method==='DELETE') rows.splice(idx,1);
  await caches.default.put(cacheKey(table),Response.json(rows,{headers:ttl}));
  return Response.json({id:1});
}
