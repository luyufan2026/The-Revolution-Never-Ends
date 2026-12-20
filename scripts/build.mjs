import {cp,mkdir,rm,writeFile,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const url=process.env.JANUS_WS_URL||'';
if(url && (!/^wss:\/\//.test(url)||new URL(url).pathname!=='/ws'))throw new Error('JANUS_WS_URL must be the production wss://host/ws endpoint.');
await rm(path.join(root,'dist'),{recursive:true,force:true});await mkdir(path.join(root,'dist/assets'),{recursive:true});
for(const item of ['index.html','css','js','data'])await cp(path.join(root,item),path.join(root,'dist',item),{recursive:true});
for(const item of ['images','icons','fonts','credits.json'])await cp(path.join(root,'assets',item),path.join(root,'dist/assets',item),{recursive:true});
if(url){const file=path.join(root,'dist/js/config.js');await writeFile(file,(await readFile(file,'utf8')).replace("export const SERVER_URL = '';",`export const SERVER_URL = ${JSON.stringify(url)};`));}
await writeFile(path.join(root,'dist/.nojekyll'),'');
console.log(`Static frontend ready: dist/ (${url?'production WSS configured':'same-origin backend ready for localhost and Netlify; set JANUS_WS_URL for other hosts'})`);
