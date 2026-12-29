import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../dist-worker/worker.mjs';
const sqlite=new DatabaseSync(':memory:');
for(const f of ['0000_initial.sql','0001_auth.sql'])sqlite.exec(readFileSync('drizzle/'+f,'utf8').replaceAll('--> statement-breakpoint',''));
class Statement{
 constructor(sql,args=[]){this.sql=sql;this.args=args}
 bind(...args){return new Statement(this.sql,args)}
 async all(){return {results:sqlite.prepare(this.sql).all(...this.args)}}
 async first(){return sqlite.prepare(this.sql).get(...this.args)||null}
 async run(){const r=sqlite.prepare(this.sql).run(...this.args);return {meta:{changes:Number(r.changes)}}}
}
const db={prepare:s=>new Statement(s),async batch(stmts){sqlite.exec('BEGIN');try{const result=[];for(const s of stmts)result.push(await s.run());sqlite.exec('COMMIT');return result}catch(e){sqlite.exec('ROLLBACK');throw e}}};
const objects=new Map(),bucket={async put(k,v){objects.set(k,v)},async get(k){return objects.has(k)?{body:objects.get(k)}:null}};
const env={DB:db,BUCKET:bucket,DEMO_ENABLED:'true'};let cookie='';
async function call(path,body,method,ck=cookie){
 if(path==='/api/demo'){const names=['Administrador da plataforma','Administrador da empresa','Gestor de RH','Recrutador','Gestor de departamento','Colaborador','Candidato'];const emails=['plataforma','empresa','rh','recrutador','gestor','colaborador','candidato'];path='/api/login';body={email:emails[names.indexOf(body.role)]+'@diapasao.demo',password:'Diapasao2026!'}}
 const res=await worker.fetch(new Request('https://test.local'+path,{method:method||(body?'POST':'GET'),headers:{...(ck?{cookie:ck}:{}),...(body&&!(body instanceof FormData)?{'content-type':'application/json'}:{})},body:body instanceof FormData?body:body?JSON.stringify(body):undefined}),env);
 const set=res.headers.get('set-cookie');if(set)cookie=set.split(';')[0];
 const result=await res.json();return {status:res.status,...result};
}
assert.equal((await call('/api/demo',{role:'Administrador da empresa'})).status,200);
const originalCookieForTest=cookie;
// Embedded browsers may reject cookies. Verify the session header independently.
const login=await call('/api/demo',{role:'Gestor de RH'});assert.match(login.token,/^[a-f0-9]{64}$/);
const withToken=async(path,token,body)=>worker.fetch(new Request('https://test.local'+path,{method:body?'POST':'GET',headers:{'x-diapasao-session':token,...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined}),env);
assert.equal((await withToken('/api/session',login.token)).status,200);
const switched=await (await withToken('/api/switch',login.token,{role:'Recrutador'})).json();
assert.equal((await withToken('/api/session',login.token)).status,401);
assert.equal((await withToken('/api/session',switched.token)).status,200);
assert.equal((await withToken('/api/logout',switched.token,{})).status,200);
assert.equal((await withToken('/api/session',switched.token)).status,401);
cookie=originalCookieForTest;
const firstCookie=cookie,firstSession=await call('/api/session'),firstRecords=(await call('/api/records')).records;
assert.equal(firstSession.companies.length,3);assert.ok(firstRecords.length>30);
const originalCompany=firstSession.company;
assert.equal((await call('/api/switch',{company:firstSession.companies[1].id})).status,200);
const other=(await call('/api/records')).records;
assert.ok(!other.some(x=>x.id===firstRecords[0].id));
assert.equal((await call('/api/records/'+firstRecords[0].id,{version:1,data:{title:'intrusão'}},'PATCH')).status,404);
assert.equal((await call('/api/switch',{company:originalCompany})).status,200);
let created=await call('/api/records',{kind:'tarefa',data:{title:'Teste operacional',date:'2027-01-01'}});assert.equal(created.status,201);
let ai=await call('/api/assistant',{message:'Crie uma tarefa para o financeiro revisar o contrato',channel:'WhatsApp'});assert.ok(ai.id);
let dup=await call('/api/assistant',{message:'Crie uma tarefa para o financeiro revisar o contrato',channel:'WhatsApp'});assert.equal(dup.id,ai.id);
assert.equal((await call('/api/action',{id:ai.id,action:'Aprovar',title:'Revisar contrato'})).status,200);
assert.equal((await call('/api/action',{id:ai.id,action:'Aprovar'})).status,409);
let reject=await call('/api/assistant',{message:'Agende uma entrevista amanhã'});assert.ok(reject.id);
const before=(await call('/api/records')).records.filter(x=>x.kind==='entrevista').length;
assert.equal((await call('/api/action',{id:reject.id,action:'Rejeitar'})).status,200);
assert.equal((await call('/api/records')).records.filter(x=>x.kind==='entrevista').length,before);
assert.equal((await call('/api/switch',{role:'Candidato'})).status,200);
const candidate=(await call('/api/records')).records;assert.ok(candidate.every(r=>['vaga','candidatura','entrevista','proposta','notificacao'].includes(r.kind)));
const proposal=candidate.find(x=>x.kind==='proposta');assert.ok(proposal);
assert.equal((await call('/api/action',{id:proposal.id,action:'Aceitar'})).status,200);
assert.equal((await call('/api/switch',{role:'Gestor de RH'})).status,200);
assert.equal((await call('/api/action',{id:proposal.id,action:'Iniciar admissão'})).status,200);
assert.equal((await call('/api/action',{id:proposal.id,action:'Iniciar admissão'})).status,409);
assert.equal((await call('/api/switch',{role:'Administrador da empresa'})).status,200);
let person=(await call('/api/records')).records.find(x=>x.kind==='colaborador'&&x.owner==='colaborador-demo');assert.ok(person);
let off=await call('/api/action',{id:person.id,action:'Solicitar desligamento',manager:'Marina Costa'});assert.ok(off.id);
assert.equal((await call('/api/action',{id:off.id,action:'Aprovar'})).status,200);
assert.equal((await call('/api/records')).records.find(x=>x.id===person.id).status,'Inativo');
let auto=await call('/api/records',{kind:'automacao',data:{title:'Teste de automação',trigger:'Tarefa criada',action:'Criar tarefa'}});assert.equal(auto.status,201);
assert.equal((await call('/api/action',{id:auto.id,action:'Ativar'})).status,200);
assert.equal((await call('/api/records',{kind:'tarefa',data:{title:'Disparar evento'}})).status,201);
assert.ok((await call('/api/records')).records.some(x=>x.kind==='execucao'&&x.status==='Executada'));
const old=cookie;await call('/api/demo',{role:'Administrador da empresa'});assert.notEqual(cookie,old);
assert.ok(!(await call('/api/records')).records.some(x=>x.id===created.id));
assert.equal((await call('/api/records/'+created.id,{version:1,data:{title:'cross'}},'PATCH')).status,404);
assert.equal((await call('/api/switch',{company:originalCompany})).status,403);
assert.equal((await worker.fetch(new Request('https://test.local/health'),env)).status,200);
assert.equal((await worker.fetch(new Request('https://test.local/assets/equipe.webp'),env)).status,404);
console.log('OK: sessões, isolamento, tarefas, sugestões, rejeição, admissão, desligamento, automações e assets.');

// Exercise the operational assistant and rule lifecycle in a separate workspace.
await call('/api/demo',{role:'Administrador da empresa'});
const soon=new Date(Date.now()+7*86400000).toISOString().slice(0,10);
await call('/api/records',{kind:'documento',data:{title:'Documento próximo do prazo',date:soon}});
const query=await call('/api/assistant',{message:'Quais documentos estão vencendo?'});
assert.equal(query.status,200);assert.ok(query.sources.every(r=>r.kind==='documento'));
assert.ok(query.sources.some(r=>r.title==='Documento próximo do prazo'));
const suggestion=await call('/api/assistant',{message:'Agende entrevista para a vaga de tecnologia'});
assert.ok(suggestion.id);
const suggestedRecord=(await call('/api/records')).records.find(r=>r.id===suggestion.id);
assert.equal(suggestedRecord.proposed,'entrevista');
const duplicate=await call('/api/assistant',{message:'Agende entrevista para a vaga de tecnologia'});
assert.equal(duplicate.id,suggestion.id);
assert.equal((await call('/api/action',{id:suggestion.id,action:'Aprovar',title:'Entrevista de tecnologia'})).status,200);
assert.ok((await call('/api/records')).records.some(r=>r.kind==='entrevista'&&r.title==='Entrevista de tecnologia'));
assert.equal((await call('/api/records',{kind:'automacao',data:{title:'Inválida',trigger:'Inexistente',action:'Criar tarefa'}})).status,400);
const dueRule=await call('/api/records',{kind:'automacao',data:{title:'Avisar atraso',trigger:'Prazo vencido',action:'Enviar notificação interna',department:'Financeiro'}});
assert.equal(dueRule.status,201);
const dry=await call('/api/action',{id:dueRule.id,action:'Testar'});
assert.match(dry.message,/Nenhuma ação foi executada/);
assert.equal((await call('/api/action',{id:dueRule.id,action:'Ativar'})).status,200);
await call('/api/records',{kind:'tarefa',data:{title:'Tarefa vencida de teste',date:'2000-01-01',department:'Financeiro'}});
const runDue=await call('/api/action',{id:dueRule.id,action:'Executar agora'});
assert.match(runDue.message,/[1-9][0-9]* execução/);
const again=await call('/api/action',{id:dueRule.id,action:'Executar agora'});
assert.match(again.message,/^0 execução/);
assert.equal((await call('/api/switch',{role:'Candidato'})).status,200);
assert.equal((await call('/api/assistant',{message:'Quais tarefas existem?'})).status,403);
console.log('OK: consultas, sugestões, aprovação, regras, idempotência e restrições do assistente.');

assert.equal((await call('/api/switch',{role:'Administrador da empresa'})).status,200);
const candidates=(await call('/api/records')).records.filter(r=>r.kind==='candidatura');
const demoCandidate=candidates.find(r=>r.owner==='candidato-demo');assert.ok(demoCandidate);
assert.equal((await call('/api/records',{kind:'proposta',data:{title:'Sem vínculo'}})).status,400);
const linked=await call('/api/records',{kind:'proposta',data:{title:'Proposta vinculada',source:demoCandidate.id}});
assert.equal(linked.status,201);
assert.equal((await call('/api/switch',{role:'Candidato'})).status,200);
assert.ok((await call('/api/records')).records.some(r=>r.id===linked.id));
assert.equal((await call('/api/action',{id:linked.id,action:'Aceitar'})).status,200);
assert.equal((await call('/api/switch',{role:'Administrador da empresa'})).status,200);
assert.equal((await call('/api/action',{id:linked.id,action:'Iniciar admissão'})).status,200);
assert.ok((await call('/api/records')).records.some(r=>r.kind==='colaborador'&&r.title===demoCandidate.title&&r.source===linked.id));
console.log('OK: proposta vinculada, aceite e admissão com identidade correta.');

// Production accounts cannot change role or cross company boundaries.
const {passwordHash}=await import('../worker/auth.js');
const encoded=await passwordHash('SenhaDeTesteSegura2026!');
sqlite.prepare("INSERT INTO workspaces(id,created_at,mode) VALUES ('real-w',?,'production')").run(new Date().toISOString());
sqlite.exec("INSERT INTO companies VALUES ('real-c','real-w','Empresa real','Serviços'),('real-other','real-w','Outra empresa','Serviços')");
sqlite.prepare("INSERT INTO accounts(id,workspace_id,email,password_hash,role,actor) VALUES ('real-a','real-w','admin@example.com',?,'Administrador da empresa','real-a')").run(encoded);
sqlite.exec("INSERT INTO account_companies VALUES ('real-a','real-c')");
const real=await (await withToken('/api/login','',{email:'admin@example.com',password:'SenhaDeTesteSegura2026!'})).json();
assert.ok(real.token);assert.equal(real.session.mode,'production');assert.equal(real.session.companies.length,1);
assert.equal((await withToken('/api/switch',real.token,{role:'Administrador da plataforma'})).status,403);
assert.equal((await withToken('/api/switch',real.token,{company:'real-other'})).status,403);
assert.equal((await withToken('/api/accounts',real.token,{email:'candidato@example.com',password:'SenhaDeTesteSegura2026!',role:'Candidato'})).status,201);
assert.equal((await withToken('/api/password',real.token,{current:'incorreta',next:'NovaSenhaSegura2026!'})).status,403);
assert.equal((await withToken('/api/password',real.token,{current:'SenhaDeTesteSegura2026!',next:'NovaSenhaSegura2026!'})).status,200);
assert.equal((await withToken('/api/login','',{email:'admin@example.com',password:'SenhaDeTesteSegura2026!'})).status,401);
assert.equal((await withToken('/api/login','',{email:'admin@example.com',password:'NovaSenhaSegura2026!'})).status,200);
assert.equal((await worker.fetch(new Request('https://test.local/api/login',{method:'POST',headers:{origin:'https://evil.example','content-type':'application/json'},body:JSON.stringify({email:'empresa@diapasao.demo',password:'Diapasao2026!'})}),env)).status,403);
assert.equal((await worker.fetch(new Request('https://test.local/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'empresa@diapasao.demo',password:'Diapasao2026!'})}),{...env,DEMO_ENABLED:'false'})).status,401);
await worker.scheduled({},env);
console.log('OK: contas reais, troca de senha, escopo, origem e rotina agendada.');
