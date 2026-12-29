import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const auth=read('worker/auth.js').replace(/^export /gm,'');
const api=read('worker/index.js').replace(/^import .*? from '\.\/auth\.js';\n/,'');
mkdirSync('dist-worker',{recursive:true});
writeFileSync('dist-worker/worker.mjs',auth+'\n'+api);
