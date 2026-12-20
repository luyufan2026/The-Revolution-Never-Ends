import {readdir,readFile,access} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {ASSETS} from '../js/assets.js';
for(const dir of ['js','server','scripts','data'])for(const file of await readdir(dir)){if(!/\.(m?js)$/.test(file))continue;const result=spawnSync(process.execPath,['--check',`${dir}/${file}`],{encoding:'utf8'});if(result.status!==0)throw new Error(result.stderr);}
for(const asset of Object.values(ASSETS))await access(asset);
const html=await readFile('index.html','utf8');if(!html.includes('lang="en"'))throw new Error('Missing default language.');
console.log('JavaScript syntax and all 18 mapped assets verified.');
