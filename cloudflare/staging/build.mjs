import { build } from 'esbuild';
import { readFile,writeFile,copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
await build({
  absWorkingDir:process.cwd(),entryPoints:['staging/entry.ts'],outfile:'output/_worker.js',bundle:true, format:'esm',platform:'neutral',
  target:'es2022', external:['node:*'], conditions:['workerd','worker','browser'], mainFields:['module','main'],
  plugins:[{name:'isolated-staging',setup(builder){
    builder.onLoad({filter:/server\/backend\.ts$/},async ({path})=>{
      const source = (await readFile(path,'utf8'))
        .replace('process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL',"'https://mock.invalid'")
        .replace('process.env.SUPABASE_SERVICE_ROLE_KEY',"'mock'")
        .replace('auth: { persistSession','global: { fetch: fixtureFetch }, auth: { persistSession');
      if (!source.includes('fetch: fixtureFetch') || source.includes('process.env.SUPABASE')) throw Error('Unsafe fixture');
      return {loader:'ts',contents:"import { fixtureFetch } from '../cloudflare/staging/fixtures';\n"+source};
    });
    builder.onLoad({filter:/server\/media\.ts$/},async ({path})=>({
      loader:'ts',contents:(await readFile(path,'utf8')).replace('storage.getPublicUrl(path).data.publicUrl',"process.env.VITE_SITE_URL + '/api/preview/' + path.split('/').pop()"),
    }));
  }}],
});
await copyFile('../src/assets/logo.png','output/stage-logo.png');
const html=await readFile('output/index.html','utf8');
await writeFile('output/index.html',html.replace('<head>','<head><meta name="robots" content="noindex,nofollow">'));
