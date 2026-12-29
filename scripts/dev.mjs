import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import worker from '../dist-worker/worker.mjs';
const db=new DatabaseSync('.local-diapasao.sqlite');
db.exec('PRAGMA foreign_keys=ON');
db.exec('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
for(const name of ['0000_initial.sql','0001_auth.sql']){
 if(!db.prepare('SELECT name FROM local_migrations WHERE name=?').get(name)){
  if(name==='0000_initial.sql'&&db.prepare("SELECT name FROM sqlite_master WHERE name='workspaces'").get())db.prepare('INSERT INTO local_migrations VALUES (?)').run(name);
  else {db.exec(readFileSync('drizzle/'+name,'utf8').replaceAll('--> statement-breakpoint',''));db.prepare('INSERT INTO local_migrations VALUES (?)').run(name)}
 }
}
class Statement{
 constructor(sql,args=[]){this.sql=sql;this.args=args}
 bind(...args){return new Statement(this.sql,args)}
 async all(){return {results:db.prepare(this.sql).all(...this.args)}}
 async first(){return db.prepare(this.sql).get(...this.args)||null}
 async run(){return {meta:{changes:Number(db.prepare(this.sql).run(...this.args).changes)}}}
}
const DB={prepare:s=>new Statement(s),async batch(stmts){db.exec('BEGIN');try{let r=[];for(const s of stmts)r.push(await s.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
const files=new Map(),BUCKET={async put(k,v){files.set(k,v)},async get(k){return files.has(k)?{body:files.get(k)}:null},async delete(keys){for(const k of [keys].flat())files.delete(k)}};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://'+req.headers.host);
  if(url.pathname.startsWith('/api/')||url.pathname==='/health'){
   const chunks=[];for await(const c of req)chunks.push(c);
   const request=new Request(url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(chunks)})});
   const response=await worker.fetch(request,{DB,BUCKET,DEMO_ENABLED:'true',APP_ORIGIN:url.origin});
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  const root=resolve('dist'),path=resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
  if(!path.startsWith(root+'/')||!existsSync(path)||!statSync(path).isFile()){res.writeHead(404);res.end();return}
  const headers=readFileSync('dist/_headers','utf8'),csp=headers.match(/Content-Security-Policy: (.+)/)?.[1];
  res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff'});res.end(readFileSync(path));
 }catch(e){res.writeHead(500);res.end(String(e))}
}).listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Diapasão local ready on '+(process.env.PORT||3000)));
