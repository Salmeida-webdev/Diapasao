import {readFileSync,writeFileSync,mkdirSync,rmSync,cpSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(p,'utf8'), digest=s=>createHash('sha256').update(s).digest();
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist/assets',{recursive:true});
cpSync('web/assets','dist/assets',{recursive:true});
const extra={
 'pdf.min.mjs':'node_modules/pdfjs-dist/build/pdf.min.mjs',
 'pdf.worker.min.mjs':'node_modules/pdfjs-dist/build/pdf.worker.min.mjs',
 'mammoth.browser.min.js':'node_modules/mammoth/mammoth.browser.min.js',
 ...Object.fromEntries([600,700].map(w=>['anybody-'+w+'.woff2','node_modules/@fontsource/anybody/files/anybody-latin-'+w+'-normal.woff2'])),
 ...Object.fromEntries([400,600,700].map(w=>['hanken-'+w+'.woff2','node_modules/@fontsource/hanken-grotesk/files/hanken-grotesk-latin-'+w+'-normal.woff2']))
};
for(const [name,src] of Object.entries(extra))cpSync(src,'dist/assets/'+name);
const js=read('web/app.js'),css=read('web/style.css');
const j='app.'+digest(js).toString('hex').slice(0,12)+'.js',c='style.'+digest(css).toString('hex').slice(0,12)+'.css';
const sri='sha256-'+digest(js).toString('base64');
writeFileSync('dist/'+j,js);writeFileSync('dist/'+c,css);
writeFileSync('dist/index.html',read('web/index.html').replace('<style>/* STYLES */</style>','<link rel="stylesheet" href="/'+c+'">').replace('<script>/* SCRIPT */</script>','<script src="/'+j+'" integrity="'+sri+'" defer></script>'));
const csp="default-src 'self'; script-src '"+sri+"' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";
writeFileSync('dist/_headers','/*\n  Content-Security-Policy: '+csp+'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), geolocation=(), microphone=(self)\n  Cache-Control: no-cache\n/assets/*\n  Cache-Control: public, max-age=86400\n/'+j+'\n  Cache-Control: public, max-age=31536000, immutable\n/'+c+'\n  Cache-Control: public, max-age=31536000, immutable\n');
