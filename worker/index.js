import {DEMO_EMAILS,DEMO_PASSWORD,passwordHash,verifyPassword} from './auth.js';
const roles = ['Administrador da plataforma','Administrador da empresa','Gestor de RH','Recrutador','Gestor de departamento','Colaborador','Candidato'];
const kinds = ['departamento','cargo','colaborador','vaga','candidatura','entrevista','proposta','admissao','onboarding','documento','jornada','avaliacao','desligamento','projeto','tarefa','solicitacao','mensagem','automacao','conhecimento','acao','execucao','notificacao'];
const permissions = {
  'Administrador da plataforma': ['*'],
  'Administrador da empresa': ['*'],
  'Gestor de RH': ['departamento','cargo','colaborador','vaga','candidatura','entrevista','proposta','admissao','onboarding','documento','jornada','avaliacao','desligamento','solicitacao','acao','conhecimento','notificacao'],
  'Recrutador': ['vaga','candidatura','entrevista','proposta','acao','notificacao'],
  'Gestor de departamento': ['colaborador','vaga','candidatura','entrevista','projeto','tarefa','solicitacao','mensagem','avaliacao','acao','notificacao'],
  'Colaborador': ['colaborador','onboarding','documento','jornada','avaliacao','projeto','tarefa','solicitacao','mensagem','acao','notificacao'],
  'Candidato': ['vaga','candidatura','entrevista','proposta','notificacao']
};
const writable = {
  'Administrador da plataforma': ['*'], 'Administrador da empresa':['*'],
  'Gestor de RH':['departamento','cargo','colaborador','vaga','entrevista','proposta','admissao','onboarding','documento','jornada','avaliacao','desligamento','solicitacao','conhecimento'],
  'Recrutador':['vaga','entrevista','proposta','candidatura'],
  'Gestor de departamento':['vaga','projeto','tarefa','solicitacao','mensagem','avaliacao'],
  'Colaborador':['tarefa','solicitacao','mensagem','jornada','avaliacao','documento'],
  'Candidato':['candidatura']
};
const has = (list,k)=>list?.includes('*') || list?.includes(k);
const now=()=>new Date().toISOString();
const uid=()=>crypto.randomUUID();
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}});
const fail=(message,status=400)=>json({error:message},status);
const stmt=(db,sql,...args)=>db.prepare(sql).bind(...args);
const rows=async(db,sql,...args)=>(await stmt(db,sql,...args).all()).results||[];
const first=async(db,sql,...args)=>stmt(db,sql,...args).first();
const run=async(db,sql,...args)=>stmt(db,sql,...args).run();
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(b=>b.toString(16).padStart(2,'0')).join('');
const cookie=(token,req)=>'dia_session='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800'+(new URL(req.url).protocol==='https:'?'; Secure':'');
async function session(req,db){
  const bearer=(req.headers.get('x-diapasao-session')||'').match(/^([a-f0-9]{64})$/)?.[1];
  const token=bearer||(req.headers.get('cookie')||'').match(/(?:^|;\s*)dia_session=([a-f0-9]{64})/)?.[1];
  if(!token)return null;
  return first(db,'SELECT s.*,w.mode FROM sessions s JOIN workspaces w ON w.id=s.workspace_id LEFT JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.revoked=0 AND s.expires_at>? AND (s.account_id IS NULL OR a.enabled=1)',await hash(token),Date.now());
}
async function audit(db,s,action,detail){
  await run(db,'INSERT INTO audit VALUES (?,?,?,?,?,?,?)',uid(),s.workspace_id,s.company_id,s.actor,action,JSON.stringify(detail),now());
}
function unpack(r){return {...JSON.parse(r.data),id:r.id,kind:r.kind,version:r.version,updated_at:r.updated_at}}
async function getRecord(db,s,id){return first(db,'SELECT * FROM records WHERE id=? AND workspace_id=? AND company_id=?',id,s.workspace_id,s.company_id)}
function visible(s,r){
  if(!has(permissions[s.role],r.kind))return false;
  if(s.role==='Candidato')return r.kind==='vaga'?r.status==='Aberta':r.owner===s.actor;
  if(s.role==='Colaborador' && ['colaborador','onboarding','documento','jornada','avaliacao','solicitacao','acao','notificacao','tarefa','mensagem'].includes(r.kind))return r.owner===s.actor;
  if(s.mode==='production'&&s.role==='Gestor de departamento'&&['colaborador','vaga','candidatura','entrevista','projeto','tarefa','solicitacao','mensagem','avaliacao','acao'].includes(r.kind))return !!s.department&&r.department===s.department;
  return true;
}
function seed(company,idx){
  const a=[];const add=(kind,title,status,extra={})=>{const id=company+'-'+kind+'-'+(a.filter(x=>x.kind===kind).length+1);a.push({id,kind,data:{title,status,...extra}});return id};
  const deps=['Tecnologia','Pessoas e Cultura','Financeiro','Comercial','Marketing','Operações'];
  deps.forEach((d,i)=>{add('departamento',d,'Ativo',{unit:i<3?'Matriz':'Filial',manager:['Marina Costa','Ana Ribeiro','Pedro Lima'][i%3],description:'Equipe de '+d})});
  ['Desenvolvedor pleno','Analista de RH','Coordenador'].forEach(d=>add('cargo',d,'Ativo'));
  const people=['Marina Costa','João Almeida','Ana Ribeiro','Pedro Lima','Luiza Santos','Rafael Moreira','Camila Duarte','Bruno Rocha','Beatriz Alves','Daniel Freitas','Carolina Dias','Lucas Nunes'];
  people.forEach((p,i)=>add('colaborador',p,'Ativo',{department:deps[i%6],role:['Líder de equipe','Analista','Especialista'][i%3],manager:'Marina Costa',owner:i===4?'colaborador-demo':'pessoa-'+i,date:'2026-09-01',description:'Colaborador da equipe de '+deps[i%6]}));
  ['Desenvolvedor Full Stack','Analista de Pessoas','Especialista de Dados','Coordenador de Operações'].forEach((p,i)=>add('vaga',p,'Aberta',{department:deps[i],mode:i%2?'Híbrido':'Remoto',location:'São Paulo',requirements:i?'Gestão, análise':'React, SQL, APIs',description:'Oportunidade para integrar a equipe de '+deps[i]+'.',date:'2026-12-01'}));
  ['Gabriel Martins','Isabela Ferreira','Felipe Azevedo','Nina Oliveira','Thiago Mendes','Alice Ramos'].forEach((p,i)=>add('candidatura',p,['Triagem inicial','Entrevista RH','Análise curricular','Avaliação técnica','Aguardando decisão','Proposta enviada'][i],{job:company+'-vaga-'+(i%4+1),department:deps[i%4],description:'Experiência declarada em '+(i%2?'gestão de equipes':'React, SQL e APIs'),owner:i===0?'candidato-demo':'candidato-'+(i+1),date:'2026-12-15'}));
  add('entrevista','Entrevista com Gabriel Martins','Agendada',{date:'2026-12-30',owner:'candidato-demo',description:'Entrevista de RH'});
  add('proposta','Proposta de especialista','Enviada',{owner:'candidato-demo',description:'Proposta demonstrativa',date:'2026-12-30'});
  add('admissao','Integração de Luiza Santos','Em andamento',{owner:'colaborador-demo',date:'2026-12-29'});
  add('onboarding','Jornada de integração','Em andamento',{owner:'colaborador-demo',checklist:['Conhecer a equipe','Configurar acessos','Ler políticas'],done:1});
  add('documento','Política de trabalho híbrido','Aprovado',{description:'Orientações sobre jornada híbrida.',owner:'colaborador-demo',date:'2027-03-01'});
  add('documento','Termo de equipamentos','Pendente',{owner:'colaborador-demo',date:'2027-01-15'});
  add('jornada','Solicitação de férias','Pendente',{owner:'colaborador-demo',date:'2027-01-12'});
  add('avaliacao','Ciclo de desenvolvimento','Em andamento',{owner:'colaborador-demo',description:'Avaliação de competências profissionais'});
  ['Portal de pessoas','Integração de dados','Experiência do colaborador'].forEach((p,i)=>add('projeto',p,'Em andamento',{department:deps[i],description:'Projeto interno de '+deps[i],date:'2027-01-20'}));
  ['Revisar acessos da equipe','Validar roteiro de entrevista','Preparar relatório mensal','Organizar documentos','Revisar integração','Atualizar plano de projeto','Agendar reunião de equipe','Conferir equipamentos'].forEach((p,i)=>add('tarefa',p,['A fazer','Em andamento','Concluída'][i%3],{department:deps[i%6],owner:'colaborador-demo',priority:i%2?'Média':'Alta',date:i<2?'2026-12-20':'2027-01-10',description:'Atividade da equipe'}));
  add('solicitacao','Solicitação de notebook','Pendente',{owner:'colaborador-demo',department:'Tecnologia',description:'Equipamento para integração'});
  add('mensagem','Equipe de Tecnologia','Enviada',{channel:'Slack',description:'O planejamento da semana está disponível.',owner:'colaborador-demo'});
  add('automacao','Integração de novos colaboradores','Ativa',{trigger:'Proposta aceita',action:'Criar tarefa',description:'Preparar checklist de integração'});
  add('conhecimento','Política de integração','Publicado',{description:'O onboarding começa com apresentação da equipe, leitura de políticas e configuração de acessos.'});
  add('notificacao','Revisão de documentos','Não lida',{owner:'colaborador-demo',description:'Há documentos aguardando revisão.'});
  return a;
}
async function newWorkspace(db,role){
  const workspace=uid(), companies=['Nexo Tecnologia','Atlas Industrial','Vértice Serviços'].map((name,i)=>({id:uid(),name,segment:['Tecnologia','Indústria','Serviços'][i]}));
  const stamp=now(), seeded=companies.map(c=>({company:c,records:seed(c.id)}));
  // JSON expansion keeps workspace creation within a single atomic D1 batch.
  await db.batch([
    stmt(db,"INSERT INTO workspaces(id,created_at,mode) VALUES (?,?,'demo')",workspace,stamp),
    ...companies.map(c=>stmt(db,'INSERT INTO companies VALUES (?,?,?,?)',c.id,workspace,c.name,c.segment)),
    ...seeded.map(({company,records})=>stmt(db,
      "INSERT INTO records(id,workspace_id,company_id,kind,data,updated_at) SELECT json_extract(value,'$.id'),?,?,json_extract(value,'$.kind'),json_extract(value,'$.data'),? FROM json_each(?)",
      workspace,company.id,stamp,JSON.stringify(records)))
  ]);
  return {workspace,companies,initial:seeded[0].records.map(r=>({...r.data,id:r.id,kind:r.kind,version:1,updated_at:stamp}))};
}
const actorFor=role=>role==='Candidato'?'candidato-demo':role==='Colaborador'?'colaborador-demo':role==='Recrutador'?'recrutador':'gestor-demo';
async function issue(db,req,workspace,company,role,actor=actorFor(role),accountId=null,department=''){
  const token=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join('');
  await run(db,'INSERT INTO sessions(token_hash,workspace_id,company_id,role,actor,expires_at,account_id,department) VALUES (?,?,?,?,?,?,?,?)',await hash(token),workspace,company,role,actor,Date.now()+28800000,accountId,department);
  return {token,header:cookie(token,req)};
}
async function insertRecord(db,s,kind,data,key=null){
  const id=uid();await run(db,'INSERT INTO records(id,workspace_id,company_id,kind,data,updated_at,unique_key) VALUES (?,?,?,?,?,?,?)',id,s.workspace_id,s.company_id,kind,JSON.stringify(data),now(),key);
  return id;
}
function clean(input){
  const out={};for(const k of ['title','status','description','department','role','date','priority','mode','location','requirements','job','owner','channel','trigger','action','unit','manager','benefits','schedule','salary','checklist','done','source','evidence','reason','fileKey','fileName','project','target','original','proposed','permissions','stage','endDate','type','proposedTitle']){
    const v=input?.[k];if(typeof v==='string')out[k]=v.slice(0,4000);else if(typeof v==='number'&&Number.isFinite(v))out[k]=v;else if(k==='checklist'&&Array.isArray(v))out[k]=v.slice(0,40).map(x=>String(x).slice(0,200));
  }return out;
}
// Local text retrieval uses normalized term vectors. No external service receives CVs.
const stop=new Set(['para','como','quais','uma','com','que','dos','das','de','do','da','em','meu','minha','os','as','o','a','e']);
function tokens(text){return String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>w.length>1&&!stop.has(w))||[]}
function similarity(query,documents){
 const q=tokens(query), docs=documents.map(tokens), weights=new Map();
 for(const t of new Set(q))weights.set(t,Math.log(1+(docs.length+1)/(1+docs.filter(d=>d.includes(t)).length)));
 const qnorm=Math.sqrt([...weights.values()].reduce((a,v)=>a+v*v,0))||1;
 return docs.map(d=>{let dot=0,n=0;for(const [t,idf] of weights){const v=d.filter(x=>x===t).length*idf;dot+=v*idf;n+=v*v}return dot/(qnorm*(Math.sqrt(n)||1))});
}
// A small local multinomial text classifier routes Portuguese requests.
const intentExamples={
 tarefa:['crie uma tarefa para revisar contrato','prepare atividade para financeiro','adicione tarefa ao projeto','preciso distribuir uma atividade'],
 vaga:['abra uma vaga para desenvolvedor','crie vaga de analista','prepare uma oportunidade de contratação'],
 entrevista:['agende entrevista amanhã','reagende reunião com equipe','marque entrevista com candidato'],
 documento:['quais documentos estão vencendo','listar documentos pendentes'],
 admissao:['quais admissões estão pendentes','consultar processos admissionais'],
 jornada:['quem está de férias esta semana','listar ausências e jornada'],
 projeto:['resuma o andamento do projeto','consultar progresso dos projetos'],
 conhecimento:['qual a política de integração','consultar manual e procedimento interno']
};
function classify(text){
 const entries=Object.entries(intentExamples), query=tokens(text);
 const bags=entries.map(([label,examples])=>({label,words:examples.flatMap(tokens)}));
 const vocab=new Set(bags.flatMap(b=>b.words)), scores=bags.map(b=>({label:b.label,score:query.reduce((sum,w)=>sum+Math.log((b.words.filter(x=>x===w).length+1)/(b.words.length+vocab.size)),0)}));
 scores.sort((a,b)=>b.score-a.score);
 const matched=new Set(query.filter(w=>vocab.has(w))).size;
 return matched>=2&&scores[0].score-scores[1].score>0.7?scores[0].label:null;
}
const ruleTriggers=['Nova candidatura','Entrevista agendada','Proposta aceita','Admissão iniciada','Colaborador contratado','Tarefa criada','Prazo vencido','Solicitação recebida','Desligamento aprovado'];
const normalize=text=>String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function ruleValid(rule){return ruleTriggers.includes(rule.trigger)&&['Criar tarefa','Enviar notificação interna'].includes(rule.action)}
async function fireRules(db,s,event,source,department='',onlyRule=null){
 const rules=(await rows(db,"SELECT * FROM records WHERE workspace_id=? AND company_id=? AND kind='automacao' AND json_extract(data,'$.status')='Ativa'",s.workspace_id,s.company_id)).map(unpack);
 let executed=0;
 for(const rule of rules.filter(r=>ruleValid(r)&&(!onlyRule||r.id===onlyRule)&&r.trigger===event&&(!r.department||normalize(r.department)===normalize(department)))){
  const key='auto:'+rule.id+':'+source,id=uid(),log=uid(),stamp=now(),kind=rule.action==='Criar tarefa'?'tarefa':'notificacao';
  const data={title:rule.title,status:kind==='tarefa'?'A fazer':'Não lida',description:'Gerado pela automação '+rule.title,department,source};
  const result=await db.batch([
   stmt(db,'INSERT OR IGNORE INTO records(id,workspace_id,company_id,kind,data,updated_at,unique_key) VALUES (?,?,?,?,?,?,?)',id,s.workspace_id,s.company_id,kind,JSON.stringify(data),stamp,key),
   stmt(db,'INSERT INTO records(id,workspace_id,company_id,kind,data,updated_at) SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM records WHERE id=?)',log,s.workspace_id,s.company_id,'execucao',JSON.stringify({title:rule.title,status:'Executada',source}),stamp,id)
  ]);
  executed+=Number(result[0].meta?.changes||0);
 }
 return executed;
}
// Process overdue items on workspace activity. Unique keys make repeated checks idempotent.
async function processOverdue(db,s,onlyRule=null){
 const rules=(await rows(db,"SELECT * FROM records WHERE workspace_id=? AND company_id=? AND kind='automacao' AND json_extract(data,'$.status')='Ativa' AND json_extract(data,'$.trigger')='Prazo vencido'",s.workspace_id,s.company_id)).map(unpack).filter(r=>ruleValid(r)&&(!onlyRule||r.id===onlyRule));
 let total=0;
 for(const rule of rules){
  const due=await rows(db,"SELECT id,data FROM records t WHERE workspace_id=? AND company_id=? AND kind='tarefa' AND json_extract(data,'$.date')<? AND json_extract(data,'$.status')!='Concluída' AND (?='' OR lower(json_extract(data,'$.department'))=lower(?)) AND NOT EXISTS (SELECT 1 FROM records e WHERE e.workspace_id=t.workspace_id AND e.company_id=t.company_id AND e.unique_key='auto:'||?||':'||t.id) LIMIT 100",s.workspace_id,s.company_id,now().slice(0,10),rule.department||'',rule.department||'',rule.id);
  for(const item of due)total+=await fireRules(db,s,'Prazo vencido',item.id,JSON.parse(item.data).department||'',rule.id);
 }
 return total;
}
const stages=['Candidatura recebida','Triagem inicial','Análise curricular','Entrevista RH','Avaliação técnica','Entrevista gestor','Aguardando decisão','Proposta enviada','Proposta aceita','Contratado','Banco de talentos','Processo encerrado'];
async function api(req,env){
 const db=env.DB;if(!db)return fail('Banco D1 indisponível.',503);
 const url=new URL(req.url), p=url.pathname, method=req.method;
 if(method!=='GET'&&req.headers.get('origin') && ![url.origin,env.APP_ORIGIN].includes(req.headers.get('origin')))return fail('Origem inválida.',403);
 if(Number(req.headers.get('content-length')||0)>5*1024*1024)return fail('Requisição muito grande.',413);
 if(p==='/api/login'&&method==='POST'){
  const b=await req.json(),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
  if(email.length>254||password.length>256||!email||!password)return fail('Credenciais inválidas.',401);
  const ip=await hash(req.headers.get('cf-connecting-ip')||'local'),bucket=Math.floor(Date.now()/600000),key='login:'+ip+':'+bucket;
  const rate=await run(db,'INSERT INTO rate_limits(key,count,expires_at) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1',key,(bucket+1)*600000);
  const attempts=await first(db,'SELECT count FROM rate_limits WHERE key=?',key);
  if(attempts.count>120)return fail('Muitas tentativas. Tente novamente em alguns minutos.',429);
  const index=DEMO_EMAILS.indexOf(email);
  if(env.DEMO_ENABLED==='true'&&index>=0&&password===DEMO_PASSWORD){
   const role=roles[index],w=await newWorkspace(db,role),issued=await issue(db,req,w.workspace,w.companies[0].id,role);
   const sessionData={role,actor:actorFor(role),company:w.companies[0].id,companies:w.companies,roles,mode:'demo'};
   return json({token:issued.token,session:sessionData,records:w.initial.filter(r=>visible({role,actor:sessionData.actor,mode:'demo'},r))},200,{'Set-Cookie':issued.header});
  }
  const account=await first(db,'SELECT a.* FROM accounts a JOIN workspaces w ON w.id=a.workspace_id WHERE a.email=? AND a.enabled=1 AND w.mode=\'production\'',email);
  if(!account||!await verifyPassword(password,account.password_hash))return fail('Credenciais inválidas.',401);
  const companies=await rows(db,'SELECT c.id,c.name,c.segment FROM companies c JOIN account_companies ac ON ac.company_id=c.id WHERE ac.account_id=? AND c.workspace_id=?',account.id,account.workspace_id);
  if(!companies.length||!roles.includes(account.role))return fail('Acesso indisponível.',403);
  const issued=await issue(db,req,account.workspace_id,companies[0].id,account.role,account.actor,account.id,account.department);
  const s={role:account.role,actor:account.actor,company:companies[0].id,companies,roles,mode:'production'};
  const records=(await rows(db,'SELECT * FROM records WHERE workspace_id=? AND company_id=? ORDER BY updated_at DESC LIMIT 1000',account.workspace_id,companies[0].id)).map(unpack).filter(r=>visible({...account,mode:'production'},r));
  await audit(db,{workspace_id:account.workspace_id,company_id:companies[0].id,actor:account.actor},'login',{});
  return json({token:issued.token,session:s,records},200,{'Set-Cookie':issued.header});
 }
 const s=await session(req,db);if(!s)return fail('Sessão expirada. Entre novamente.',401);
 if(p==='/api/session'&&method==='GET'){
  const companies=s.mode==='demo'?await rows(db,'SELECT id,name,segment FROM companies WHERE workspace_id=?',s.workspace_id):await rows(db,'SELECT c.id,c.name,c.segment FROM companies c JOIN account_companies ac ON ac.company_id=c.id WHERE ac.account_id=? AND c.workspace_id=?',s.account_id,s.workspace_id);
  return json({role:s.role,actor:s.actor,company:s.company_id,companies,roles,mode:s.mode});
 }
 if(p==='/api/switch'&&method==='POST'){
  const b=await req.json();const c=await first(db,'SELECT id FROM companies WHERE id=? AND workspace_id=?',b.company||s.company_id,s.workspace_id);
  if(!c||!roles.includes(b.role||s.role))return fail('Perfil ou empresa inválidos.',403);
  const role=b.role||s.role;
  if(s.mode!=='demo'){
   if(role!==s.role)return fail('Troca de perfil restrita.',403);
   if(!await first(db,'SELECT company_id FROM account_companies WHERE account_id=? AND company_id=?',s.account_id,c.id))return fail('Empresa não autorizada.',403);
  }
  if(role==='Colaborador'){
   const person=await first(db,"SELECT id FROM records WHERE workspace_id=? AND company_id=? AND kind='colaborador' AND json_extract(data,'$.owner')='colaborador-demo' AND json_extract(data,'$.status')='Inativo'",s.workspace_id,c.id);
   if(person)return fail('Vínculo encerrado. O acesso foi revogado.',403);
  }
  const issued=await issue(db,req,s.workspace_id,c.id,role,s.mode==='demo'?actorFor(role):s.actor,s.account_id,s.department);
  await run(db,'UPDATE sessions SET revoked=1 WHERE token_hash=?',s.token_hash);
  return json({ok:true,token:issued.token},200,{'Set-Cookie':issued.header});
 }
 if(p==='/api/logout'&&method==='POST'){await run(db,'UPDATE sessions SET revoked=1 WHERE token_hash=?',s.token_hash);return json({ok:true},200,{'Set-Cookie':'dia_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'});}
 if(p==='/api/password'&&method==='POST'){
  if(s.mode!=='production'||!s.account_id)return fail('Disponível apenas para contas próprias.',403);
  const b=await req.json(),old=String(b.current||''),next=String(b.next||'');
  if(old.length>256||next.length<12||next.length>256)return fail('A nova senha deve ter de 12 a 256 caracteres.');
  const a=await first(db,'SELECT password_hash FROM accounts WHERE id=? AND enabled=1',s.account_id);
  if(!a||!await verifyPassword(old,a.password_hash))return fail('Senha atual inválida.',403);
  const encoded=await passwordHash(next);
  await db.batch([stmt(db,'UPDATE accounts SET password_hash=? WHERE id=?',encoded,s.account_id),stmt(db,'UPDATE sessions SET revoked=1 WHERE account_id=? AND token_hash<>?',s.account_id,s.token_hash)]);
  await audit(db,s,'senha_alterada',{});return json({ok:true});
 }
 if(p==='/api/accounts'&&method==='GET'){
  if(s.mode!=='production'||!['Administrador da plataforma','Administrador da empresa','Gestor de RH'].includes(s.role))return fail('Acesso restrito.',403);
  return json({accounts:await rows(db,'SELECT a.id,a.email,a.role,a.department,a.enabled FROM accounts a JOIN account_companies ac ON ac.account_id=a.id WHERE ac.company_id=? AND a.workspace_id=? ORDER BY a.email',s.company_id,s.workspace_id)});
 }
 if(p.startsWith('/api/accounts/')&&method==='PATCH'){
  if(s.mode!=='production'||!['Administrador da plataforma','Administrador da empresa'].includes(s.role))return fail('Acesso restrito.',403);
  const id=p.split('/').pop(),a=await first(db,'SELECT a.* FROM accounts a JOIN account_companies ac ON ac.account_id=a.id WHERE a.id=? AND a.workspace_id=? AND ac.company_id=?',id,s.workspace_id,s.company_id);
  if(!a||id===s.account_id||(a.role==='Administrador da plataforma'&&s.role!=='Administrador da plataforma'))return fail('Conta não autorizada.',403);
  if(s.role!=='Administrador da plataforma'&&Number((await first(db,'SELECT COUNT(*) AS n FROM account_companies WHERE account_id=?',id)).n)>1)return fail('Conta vinculada a outras empresas.',403);
  const b=await req.json();if(typeof b.enabled!=='boolean')return fail('Estado inválido.');
  await db.batch([stmt(db,'UPDATE accounts SET enabled=? WHERE id=? AND workspace_id=?',b.enabled?1:0,id,s.workspace_id),stmt(db,'UPDATE sessions SET revoked=1 WHERE account_id=?',id)]);
  await audit(db,s,'conta_atualizada',{id,enabled:b.enabled});return json({ok:true});
 }
 if(p==='/api/accounts'&&method==='POST'){
  if(s.mode!=='production'||!['Administrador da plataforma','Administrador da empresa'].includes(s.role))return fail('Acesso restrito.',403);
  const b=await req.json(),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||''),role=b.role,department=String(b.department||'').trim().slice(0,100);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||password.length<12||password.length>256||!roles.includes(role))return fail('Informe e-mail, perfil e senha de 12 a 256 caracteres.');
  if(s.role!=='Administrador da plataforma'&&role==='Administrador da plataforma')return fail('Perfil restrito.',403);
  if(role==='Gestor de departamento'&&!department)return fail('Informe o departamento.');
  if(await first(db,'SELECT id FROM accounts WHERE email=?',email))return fail('E-mail indisponível.',409);
  const id=uid(),encoded=await passwordHash(password);
  await db.batch([stmt(db,'INSERT INTO accounts(id,workspace_id,email,password_hash,role,actor,department) VALUES (?,?,?,?,?,?,?)',id,s.workspace_id,email,encoded,role,id,department),stmt(db,'INSERT INTO account_companies VALUES (?,?)',id,s.company_id)]);
  await audit(db,s,'conta_criada',{id,role});return json({id},201);
 }
 if(p==='/api/company'&&method==='POST'){
  if(s.role!=='Administrador da plataforma')return fail('Acesso restrito.',403);
  const b=await req.json(),name=String(b.name||'').trim().slice(0,100),segment=String(b.segment||'').trim().slice(0,80);
  if(!name||!segment)return fail('Informe nome e segmento.');
  const id=uid();await run(db,'INSERT INTO companies VALUES (?,?,?,?)',id,s.workspace_id,name,segment);
  if(s.account_id)await run(db,'INSERT INTO account_companies VALUES (?,?)',s.account_id,id);
  await audit(db,s,'empresa_criada',{id,name});return json({id},201);
 }
 if(p==='/api/records'&&method==='GET'){
  await processOverdue(db,s);
  const all=await rows(db,'SELECT * FROM records WHERE workspace_id=? AND company_id=? ORDER BY updated_at DESC LIMIT 1000',s.workspace_id,s.company_id);
  return json({records:all.map(unpack).filter(r=>visible(s,r))});
 }
 if(p==='/api/audit'&&method==='GET'){
  if(!['Administrador da plataforma','Administrador da empresa','Gestor de RH'].includes(s.role))return fail('Acesso restrito.',403);
  return json({records:await rows(db,'SELECT * FROM audit WHERE workspace_id=? AND company_id=? ORDER BY created_at DESC LIMIT 200',s.workspace_id,s.company_id)});
 }
 if(p==='/api/records'&&method==='POST'){
  const b=await req.json(),kind=b.kind;if(!kinds.includes(kind)||!has(writable[s.role],kind)||['acao','execucao','notificacao','desligamento'].includes(kind))return fail('Operação não autorizada.',403);
  const data=clean(b.data);if(!data.title?.trim())return fail('Informe um título.');
  const defaults={vaga:'Rascunho',tarefa:'A fazer',projeto:'Planejado',colaborador:'Ativo',departamento:'Ativo',cargo:'Ativo',entrevista:'Agendada',proposta:'Enviada',solicitacao:'Pendente',documento:'Pendente',jornada:'Pendente',avaliacao:'Em andamento',onboarding:'Em andamento',automacao:'Inativa',mensagem:'Enviada',conhecimento:'Publicado',candidatura:'Candidatura recebida',admissao:'Em andamento'};
  data.status=defaults[kind]||'Ativo';
  if(kind==='vaga'&&b.data.status==='Aberta')data.status='Aberta';
  if(kind==='proposta'){
   const raw=await getRecord(db,s,data.source||'');
   if(!raw||raw.kind!=='candidatura')return fail('Vincule a proposta a uma candidatura deste ambiente.');
   const candidate=unpack(raw);data.owner=candidate.owner||'candidato-demo';
  }
  if(kind==='entrevista'&&data.source){
   const raw=await getRecord(db,s,data.source);if(!raw||raw.kind!=='candidatura')return fail('Candidatura de origem inválida.');
   data.owner=unpack(raw).owner||'candidato-demo';
  }
  if(kind==='automacao'){data.status='Inativa';if(!ruleValid(data))return fail('Gatilho ou ação de automação inválidos.');}
  if(kind==='mensagem'&&!['Slack','WhatsApp'].includes(data.channel))return fail('Canal inválido.');
  if(s.role==='Candidato'){
   const job=await getRecord(db,s,data.job||'');if(!job||job.kind!=='vaga'||unpack(job).status!=='Aberta')return fail('Vaga indisponível.');
   if(data.source){const doc=await getRecord(db,s,data.source);if(!doc||doc.kind!=='documento'||unpack(doc).owner!==s.actor)return fail('Documento não autorizado.',403);}
   data.owner=s.actor;data.status='Candidatura recebida';
  }
  if(s.role==='Colaborador'){data.owner=s.actor; if(kind!=='tarefa')data.status='Pendente';}
  if(s.mode==='production'&&s.role==='Gestor de departamento'){
   data.department=s.department;
  }
  if(s.mode==='production'&&s.role!=='Colaborador'&&s.role!=='Candidato'){
   if(data.owner){
    const owner=await first(db,'SELECT a.id FROM accounts a JOIN account_companies ac ON ac.account_id=a.id WHERE a.id=? AND a.workspace_id=? AND ac.company_id=? AND a.enabled=1',data.owner,s.workspace_id,s.company_id);
    if(!owner)return fail('Responsável não autorizado.',403);
   }
   if(kind==='colaborador'&&!data.owner)data.owner='';
  }
  if(kind==='candidatura'&&s.role==='Candidato'){
   const dup=await first(db,'SELECT id FROM records WHERE workspace_id=? AND company_id=? AND unique_key=?',s.workspace_id,s.company_id,'application:'+s.actor+':'+data.job);
   if(dup)return fail('Você já se candidatou a esta vaga.',409);
  }
  const key=kind==='candidatura'&&s.role==='Candidato'?'application:'+s.actor+':'+data.job:null;
  const id=await insertRecord(db,s,kind,data,key);await audit(db,s,'criar',{kind,id});
  const events={candidatura:'Nova candidatura',entrevista:'Entrevista agendada',tarefa:'Tarefa criada',solicitacao:'Solicitação recebida'};
  if(events[kind])await fireRules(db,s,events[kind],id,data.department||'');
  return json({id},201);
 }
 if(p.startsWith('/api/records/')&&method==='PATCH'){
  const id=p.split('/').pop(),raw=await getRecord(db,s,id);if(!raw)return fail('Registro não encontrado.',404);
  const r=unpack(raw);if(s.role==='Candidato'||!has(writable[s.role],r.kind)||!visible(s,r)||['acao','execucao','desligamento','proposta','admissao'].includes(r.kind))return fail('Alteração restrita ao fluxo de aprovação.',403);
  const b=await req.json();if(b.version!==r.version)return fail('Registro alterado em outra sessão. Atualize a página.',409);
  const patch=clean(b.data);if(r.kind==='automacao'&&!ruleValid({...r,...patch}))return fail('Gatilho ou ação de automação inválidos.');
  if(s.role==='Colaborador'){for(const k of Object.keys(patch))if(!['status','done','description','checklist'].includes(k))delete patch[k];}
  if(r.kind==='candidatura'&&patch.status&&!stages.includes(patch.status))return fail('Etapa inválida.');
  delete patch.owner;delete patch.fileKey;
  const data={...JSON.parse(raw.data),...patch};
  const result=await run(db,'UPDATE records SET data=?,version=version+1,updated_at=? WHERE id=? AND workspace_id=? AND company_id=? AND version=?',JSON.stringify(data),now(),id,s.workspace_id,s.company_id,r.version);
  if(result.meta?.changes===0)return fail('Conflito de atualização.',409);
  await audit(db,s,'editar',{id,kind:r.kind});
  if(r.kind==='entrevista'&&data.status==='Agendada'&&r.status!=='Agendada')await fireRules(db,s,'Entrevista agendada',id,data.department||'');
  return json({ok:true});
 }
 if(p==='/api/assistant'&&method==='POST'){
  const b=await req.json(),q=String(b.message||'').trim().slice(0,1200),channel=['WhatsApp','Slack','Assistente'].includes(b.channel)?b.channel:'Assistente';
  if(!q)return fail('Escreva uma solicitação.');
  if(s.role==='Candidato')return fail('Assistente operacional restrito à equipe.',403);
  const norm=normalize(q);
  if(/salari|remunera|cpf|sensiv|dados pessoais/.test(norm)&&s.role==='Colaborador'){
   await audit(db,s,'bloqueio',{channel,reason:'Dados restritos'});return json({answer:'Seu perfil não tem acesso a essas informações.'});
  }
  const kindsByWords=[
   ['tarefa',/\btarefas?\b|atividades?/],['vaga',/\bvagas?\b|oportunidades?/],
   ['entrevista',/entrevistas?/],['documento',/documentos?/],['admissao',/admiss(ao|oes)/],
   ['onboarding',/onboarding|integracao/],['projeto',/projetos?/],['solicitacao',/solicitac(ao|oes)|pedidos?/],
   ['jornada',/ferias|ausencias?|jornada/],['candidatura',/candidaturas?/],['proposta',/propostas?/],
   ['automacao',/automac(ao|oes)/],['colaborador',/colaboradores?/]
  ];
  const matches=kindsByWords.map(([kind,re])=>({kind,index:norm.search(re)})).filter(x=>x.index>=0).sort((a,b)=>a.index-b.index);
  const kind=matches[0]?.kind||(/\b(qual|quais|liste|listar|consultar|resuma|mostrar)\b/.test(norm)?classify(q):null);
  const create=/\b(crie|criar|cria|abra|abrir|prepare|preparar|agende|agendar|marque|marcar)\b/.test(norm);
  if(create){
   const target=kind||(/agend|marqu/.test(norm)?'entrevista':null);
   if(!target||!['tarefa','vaga','entrevista'].includes(target))return json({answer:'Posso preparar tarefas, vagas e entrevistas para revisão. Indique o tipo e a atividade desejada.'});
   if(!has(writable[s.role],target))return fail('Seu perfil não pode propor esta ação.',403);
   const key='suggestion:'+s.actor+':'+await hash(norm);
   const existing=await first(db,'SELECT id FROM records WHERE workspace_id=? AND company_id=? AND unique_key=?',s.workspace_id,s.company_id,key);
   if(existing)return json({answer:'Esta solicitação já possui uma sugestão registrada na Central de ações.',id:existing.id});
   const department=['Tecnologia','Pessoas e Cultura','Financeiro','Comercial','Marketing','Operações'].find(d=>norm.includes(normalize(d)))||'';
   const phrase=q.replace(/^(crie|criar|cria|abra|abrir|prepare|preparar|agende|agendar|marque|marcar)\s+(uma?\s+)?(tarefa|vaga|entrevista)\s*/i,'').trim();
   const proposedTitle=phrase&&phrase!==q?(phrase[0].toLocaleUpperCase('pt-BR')+phrase.slice(1)):q;
   const id=await insertRecord(db,s,'acao',{title:'Revisar '+target,status:'Pendente',original:q,description:q,proposed:target,proposedTitle,owner:s.actor,source:channel,department,reason:'Requer aprovação humana'},key);
   await audit(db,s,'sugestao',{id,channel});return json({answer:'Sugestão preparada para '+target+'. Revise o título e o prazo na Central de ações antes de aprovar.',id});
  }
  if(/politica|procedimento|manual|conhecimento|como funciona/.test(norm)){
   const docs=(await rows(db,"SELECT * FROM records WHERE workspace_id=? AND company_id=? AND kind='conhecimento'",s.workspace_id,s.company_id)).map(unpack).filter(r=>visible(s,r));
   const scores=similarity(q,docs.map(r=>r.title+' '+r.description));
   const matches=docs.map((r,i)=>({r,score:scores[i]})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
   await audit(db,s,'consulta_base',{matches:matches.map(x=>x.r.id)});
   return json({answer:matches.length?matches.map(x=>x.r.description).join('\n\n'):'Não encontrei uma fonte autorizada suficiente.',sources:matches.map(x=>({id:x.r.id,title:x.r.title,kind:x.r.kind}))});
  }
  if(!kind)return json({answer:'Posso consultar tarefas, vagas, entrevistas, documentos, admissões, integrações, projetos e solicitações autorizadas. Também preparo tarefas, vagas e entrevistas para revisão.'});
  if(!has(permissions[s.role],kind))return fail('Consulta restrita ao seu perfil.',403);
  let list=(await rows(db,"SELECT * FROM records WHERE workspace_id=? AND company_id=? AND kind=? ORDER BY updated_at DESC LIMIT 1000",s.workspace_id,s.company_id,kind)).map(unpack).filter(r=>visible(s,r));
  if(/atrasad|vencid/.test(norm))list=list.filter(r=>r.date&&r.date<now().slice(0,10)&&!['Concluída','Concluído','Aprovado','Cancelada'].includes(r.status));
  if(/pendente/.test(norm))list=list.filter(r=>['Pendente','Aguardando decisão','Não lida'].includes(r.status));
  if(/abert[ao]s?/.test(norm))list=list.filter(r=>['Aberta','A fazer','Em andamento'].includes(r.status));
  if(/vencendo|vence em breve/.test(norm)){
   const end=new Date(Date.now()+30*86400000).toISOString().slice(0,10),start=now().slice(0,10);
   list=list.filter(r=>r.date&&r.date>=start&&r.date<=end&&!['Arquivado','Concluída'].includes(r.status));
  }
  const dept=['Tecnologia','Pessoas e Cultura','Financeiro','Comercial','Marketing','Operações'].find(d=>norm.includes(normalize(d)));
  if(dept)list=list.filter(r=>normalize(r.department)===normalize(dept));
  const scores=similarity(q,list.map(r=>r.title+' '+(r.description||'')));
  list=list.map((r,i)=>({r,score:scores[i]})).sort((a,b)=>b.score-a.score).map(x=>x.r);
  await audit(db,s,'consulta_assistente',{kind,channel,count:list.length});
  const labels={tarefa:'tarefas',vaga:'vagas',entrevista:'entrevistas',documento:'documentos',admissao:'admissões',onboarding:'integrações',projeto:'projetos',solicitacao:'solicitações',jornada:'jornadas',candidatura:'candidaturas',proposta:'propostas',automacao:'automações',colaborador:'colaboradores'};
  const sources=list.slice(0,8).map(r=>({id:r.id,title:r.title,status:r.status,kind:r.kind,date:r.date}));
  return json({answer:list.length?'Encontrei '+list.length+' registro(s) de '+labels[kind]+'. '+sources.slice(0,4).map(r=>r.title+' · '+r.status).join('; ')+'.':'Nenhum registro autorizado corresponde à consulta.',sources});
 }
 if(p==='/api/action'&&method==='POST'){
  const b=await req.json(), raw=await getRecord(db,s,b.id||'');if(!raw)return fail('Registro não encontrado.',404);
  const r=unpack(raw);if(!visible(s,r))return fail('Acesso restrito.',403);
  if(r.kind==='colaborador'&&b.action==='Solicitar desligamento'&&['Administrador da plataforma','Administrador da empresa','Gestor de RH'].includes(s.role)){
   const key='offboard:'+r.id;
   const prev=await first(db,'SELECT id FROM records WHERE workspace_id=? AND company_id=? AND unique_key=?',s.workspace_id,s.company_id,key);
   if(prev)return fail('Já existe solicitação de desligamento.',409);
   const id=await insertRecord(db,s,'desligamento',{title:'Desligamento de '+r.title,status:'Pendente',source:r.id,owner:r.owner||'',manager:String(b.manager||'Gestor responsável').slice(0,120),checklist:['Transferir tarefas','Devolver equipamentos','Revogar acessos','Arquivar documentos']},key);
   await audit(db,s,'desligamento_solicitado',{id,person:r.id});return json({ok:true,id});
  }
  if(r.kind==='desligamento'&&['Aprovar','Rejeitar'].includes(b.action)&&['Administrador da plataforma','Administrador da empresa','Gestor de RH'].includes(s.role)){
   if(r.status!=='Pendente')return fail('Solicitação já decidida.',409);
   const changes=[stmt(db,"UPDATE records SET data=json_set(data,'$.status',?),version=version+1,updated_at=? WHERE id=? AND version=?",b.action==='Aprovar'?'Aprovado':'Rejeitado',now(),r.id,r.version)];
   if(b.action==='Aprovar'){
    changes.push(stmt(db,"UPDATE records SET data=json_set(data,'$.status','Inativo'),version=version+1,updated_at=? WHERE id=? AND workspace_id=? AND company_id=?",now(),r.source,s.workspace_id,s.company_id));
    if(r.owner){
     changes.push(stmt(db,'UPDATE sessions SET revoked=1 WHERE workspace_id=? AND company_id=? AND actor=?',s.workspace_id,s.company_id,r.owner));
     changes.push(stmt(db,"UPDATE records SET data=json_set(data,'$.owner','gestor-demo','$.manager',?),version=version+1,updated_at=? WHERE workspace_id=? AND company_id=? AND kind='tarefa' AND json_extract(data,'$.owner')=? AND json_extract(data,'$.status')!='Concluída'",r.manager||'Gestor responsável',now(),s.workspace_id,s.company_id,r.owner));
     changes.push(stmt(db,"UPDATE records SET data=json_set(data,'$.status','Arquivado'),version=version+1,updated_at=? WHERE workspace_id=? AND company_id=? AND kind='documento' AND json_extract(data,'$.owner')=?",now(),s.workspace_id,s.company_id,r.owner));
    }
   }
   await db.batch(changes);await audit(db,s,'desligamento_decidido',{id:r.id,action:b.action});
   if(b.action==='Aprovar')await fireRules(db,s,'Desligamento aprovado',r.id,r.department||'');return json({ok:true});
  }
  if(r.kind==='acao'){
   if(!['Administrador da plataforma','Administrador da empresa','Gestor de RH','Gestor de departamento','Recrutador'].includes(s.role))return fail('Aprovação restrita.',403);
   if(r.status!=='Pendente')return fail('Sugestão já processada.',409);
   if(b.action==='Aprovar'&&!has(writable[s.role],['tarefa','vaga','entrevista'].includes(r.proposed)?r.proposed:'tarefa'))return fail('Perfil sem permissão para executar a ação.',403);
   if(!['Aprovar','Rejeitar'].includes(b.action))return fail('Ação inválida.');
   const data=JSON.parse(raw.data);const next=b.action==='Aprovar'?'Aprovada':'Rejeitada';
   const changes=[stmt(db,"UPDATE records SET data=json_set(data,'$.status',?),version=version+1,updated_at=? WHERE id=? AND workspace_id=? AND company_id=? AND version=?",next,now(),r.id,s.workspace_id,s.company_id,r.version)];
   if(b.action==='Aprovar'){
    const target=['tarefa','vaga','entrevista'].includes(data.proposed)?data.proposed:'tarefa';
    const payload={title:String(b.title||data.proposedTitle||data.original).slice(0,200),description:data.original,status:target==='vaga'?'Rascunho':target==='entrevista'?'Agendada':'A fazer',owner:s.mode==='demo'?'colaborador-demo':data.owner,manager:data.manager,department:data.department||'',date:String(b.date||now().slice(0,10)),source:r.id};
    changes.push(stmt(db,"INSERT OR IGNORE INTO records(id,workspace_id,company_id,kind,data,updated_at,unique_key) SELECT ?,?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM records WHERE id=? AND version=? AND json_extract(data,'$.status')='Aprovada')",uid(),s.workspace_id,s.company_id,target,JSON.stringify(payload),now(),'execution:'+r.id,r.id,r.version+1));
   }
   const result=await db.batch(changes);
   if(result[0].meta?.changes===0)return fail('Sugestão já processada.',409);
   if(b.action==='Aprovar'&&data.proposed==='tarefa')await fireRules(db,s,'Tarefa criada',r.id,data.department||'');
   if(b.action==='Aprovar'&&data.proposed==='entrevista')await fireRules(db,s,'Entrevista agendada',r.id,data.department||'');
   await audit(db,s,'decisao_assistente',{id:r.id,decision:next});return json({ok:true});
  }
  if(r.kind==='proposta'&&['Aceitar','Recusar'].includes(b.action)&&s.role==='Candidato'){
   if(r.status!=='Enviada')return fail('Proposta já respondida.',409);
   await run(db,"UPDATE records SET data=json_set(data,'$.status',?),version=version+1,updated_at=? WHERE id=?",b.action==='Aceitar'?'Aceita':'Recusada',now(),r.id);
   await audit(db,s,'resposta_proposta',{id:r.id,action:b.action});
   if(b.action==='Aceitar')await fireRules(db,s,'Proposta aceita',r.id,r.department||'');
   return json({ok:true});
  }
  if(r.kind==='proposta'&&b.action==='Iniciar admissão'&&['Administrador da empresa','Administrador da plataforma','Gestor de RH'].includes(s.role)){
   if(r.status!=='Aceita')return fail('A proposta precisa ser aceita primeiro.');
   const key='admission:'+r.id;
   const existing=await first(db,'SELECT id FROM records WHERE workspace_id=? AND company_id=? AND unique_key=?',s.workspace_id,s.company_id,key);
   if(existing)return fail('Admissão já iniciada.',409);
   const person=uid(),stamp=now();
   const origin=r.source?await getRecord(db,s,r.source):null;
   const personName=origin?.kind==='candidatura'?unpack(origin).title:r.title.replace(/^Proposta para /i,'');
   const items=[
    [person,'colaborador',{title:personName,status:'Ativo',description:'Convertido de proposta aceita',source:r.id},key],
    [uid(),'admissao',{title:r.title,status:'Em andamento',source:person},null],
    [uid(),'onboarding',{title:'Integração de '+r.title,status:'Em andamento',source:person,checklist:['Solicitar documentos','Configurar acessos','Entregar equipamento','Apresentar equipe','Concluir treinamento'],done:0},null],
    [uid(),'tarefa',{title:'Preparar acessos de '+r.title,status:'A fazer',department:'Tecnologia',source:person},null]
   ];
   await db.batch(items.map(([id,kind,data,unique])=>stmt(db,'INSERT INTO records(id,workspace_id,company_id,kind,data,updated_at,unique_key) VALUES (?,?,?,?,?,?,?)',id,s.workspace_id,s.company_id,kind,JSON.stringify(data),stamp,unique)));
   await audit(db,s,'admissao',{proposal:r.id,person});
   await fireRules(db,s,'Admissão iniciada',person,r.department||'');
   await fireRules(db,s,'Colaborador contratado',person,r.department||'');return json({ok:true});
  }
  if(r.kind==='solicitacao'&&['Aprovar','Rejeitar'].includes(b.action)&&['Administrador da plataforma','Administrador da empresa','Gestor de RH','Gestor de departamento'].includes(s.role)){
   if(r.status!=='Pendente')return fail('Solicitação já decidida.',409);
   await run(db,"UPDATE records SET data=json_set(data,'$.status',?),version=version+1,updated_at=? WHERE id=?",b.action==='Aprovar'?'Aprovada':'Rejeitada',now(),r.id);
   if(b.action==='Aprovar')await insertRecord(db,s,'tarefa',{title:r.title,status:'A fazer',department:r.department,source:r.id},'request:'+r.id);
   await audit(db,s,'solicitacao_decidida',{id:r.id,action:b.action});return json({ok:true});
  }
  if(r.kind==='onboarding'&&b.action==='Concluir etapa'&&has(writable[s.role],'onboarding')){
   const done=Math.min((r.done||0)+1,(r.checklist||[]).length);
   await run(db,"UPDATE records SET data=json_set(data,'$.done',?,'$.status',?),version=version+1,updated_at=? WHERE id=?",done,done===(r.checklist||[]).length?'Concluída':'Em andamento',now(),r.id);
   await audit(db,s,'onboarding_etapa',{id:r.id,done});return json({ok:true});
  }
  if(r.kind==='automacao'&&['Ativar','Desativar','Testar','Executar agora'].includes(b.action)&&has(writable[s.role],'automacao')){
   if(!ruleValid(r))return fail('Gatilho ou ação de automação inválidos.');
   if(b.action==='Testar'){
    const kindMap={'Nova candidatura':'candidatura','Entrevista agendada':'entrevista','Proposta aceita':'proposta','Admissão iniciada':'admissao','Colaborador contratado':'colaborador','Tarefa criada':'tarefa','Prazo vencido':'tarefa','Solicitação recebida':'solicitacao','Desligamento aprovado':'desligamento'};
    const sample=await rows(db,"SELECT id,data FROM records WHERE workspace_id=? AND company_id=? AND kind=? LIMIT 100",s.workspace_id,s.company_id,kindMap[r.trigger]);
    const matches=sample.filter(x=>{const d=JSON.parse(x.data);return (!r.department||normalize(d.department)===normalize(r.department))&&(r.trigger!=='Prazo vencido'||d.date&&d.date<now().slice(0,10)&&d.status!=='Concluída')}).length;
    const message='Regra válida. '+matches+' registro(s) de exemplo compatível(is). Nenhuma ação foi executada.';
    await insertRecord(db,s,'execucao',{title:r.title,status:'Teste validado',source:r.id,description:message});
    await audit(db,s,'automacao_testada',{id:r.id,valid:true,matches});return json({ok:true,message});
   }
   if(b.action==='Executar agora'){
    if(r.status!=='Ativa')return fail('Ative a regra antes de executar.');
    if(r.trigger!=='Prazo vencido')return fail('Este gatilho depende de um evento operacional.');
    const count=await processOverdue(db,s,r.id);
    await audit(db,s,'automacao_verificada',{id:r.id,executions:count});return json({ok:true,message:count+' execução(ões) registrada(s).'});
   }
   await run(db,"UPDATE records SET data=json_set(data,'$.status',?),version=version+1,updated_at=? WHERE id=?",b.action==='Ativar'?'Ativa':'Inativa',now(),r.id);
   await audit(db,s,'automacao',{id:r.id,action:b.action});return json({ok:true});
  }
  return fail('Ação indisponível para este registro.',403);
 }
 if(p==='/api/upload'&&method==='POST'){
  if(!env.BUCKET)return fail('Armazenamento de arquivos indisponível.',503);
  const form=await req.formData(),file=form.get('file');if(!file||typeof file==='string'||file.size>4*1024*1024||!(/\.(pdf|docx)$/i.test(file.name)))return fail('Envie PDF ou DOCX de até 4 MB.');
  if(!['Candidato','Administrador da empresa','Administrador da plataforma','Gestor de RH','Recrutador','Colaborador'].includes(s.role))return fail('Acesso restrito.',403);
  const key=s.workspace_id+'/'+s.company_id+'/'+uid();
  await env.BUCKET.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type||'application/octet-stream'}});
  const id=await insertRecord(db,s,'documento',{title:file.name,status:'Pendente',owner:s.actor,fileKey:key,fileName:file.name});
  return json({id},201);
 }
 if(p.startsWith('/api/file/')&&method==='GET'){
  const raw=await getRecord(db,s,p.split('/').pop());if(!raw)return fail('Arquivo não encontrado.',404);
  const r=unpack(raw);
  let authorized=visible(s,r);
  if(!authorized&&r.kind==='documento'){
   if(s.role==='Candidato'&&r.owner===s.actor)authorized=true;
   else if(has(permissions[s.role],'candidatura')){
    const linked=await rows(db,"SELECT * FROM records WHERE workspace_id=? AND company_id=? AND kind='candidatura' AND json_extract(data,'$.source')=?",s.workspace_id,s.company_id,r.id);
    authorized=linked.map(unpack).some(x=>visible(s,x));
   }
  }
  if(!authorized||!r.fileKey)return fail('Acesso restrito.',403);
  const file=await env.BUCKET.get(r.fileKey);if(!file)return fail('Arquivo não encontrado.',404);
  return new Response(file.body,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(r.fileName||'documento'),'Cache-Control':'no-store'}});
 }
 return fail('Rota não encontrada.',404);
}
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  try{
   if(url.pathname.startsWith('/api/'))return await api(req,env);
   if(url.pathname==='/health'&&req.method==='GET')return json({service:'diapasao-api',status:env.DB&&env.BUCKET?'configured':'unconfigured'},env.DB&&env.BUCKET?200:503);
   return fail('Rota não encontrada.',404);
  }catch(e){console.error('Request failed',String(e));return fail('Não foi possível concluir a operação. Tente novamente.',500);}
 },
 async scheduled(event,env){
  const db=env.DB;
  if(!db)return;
  const active=await rows(db,"SELECT DISTINCT workspace_id,company_id FROM records WHERE kind='automacao' AND json_extract(data,'$.status')='Ativa' AND json_extract(data,'$.trigger')='Prazo vencido'");
  for(const s of active)await processOverdue(db,s);
  await run(db,'DELETE FROM rate_limits WHERE expires_at<?',Date.now());
  await run(db,'DELETE FROM sessions WHERE expires_at<? OR revoked=1',Date.now());
  // Demo workspaces contain synthetic data and expire after 24 hours.
  const expired=await rows(db,"SELECT id FROM workspaces WHERE mode='demo' AND created_at<? LIMIT 10",new Date(Date.now()-86400000).toISOString());
  for(const {id} of expired){
   const docs=await rows(db,"SELECT json_extract(data,'$.fileKey') AS key FROM records WHERE workspace_id=? AND json_extract(data,'$.fileKey') IS NOT NULL",id);
   if(env.BUCKET&&docs.length)await env.BUCKET.delete(docs.map(d=>d.key));
   await db.batch(['audit','records','sessions','companies'].map(t=>stmt(db,'DELETE FROM '+t+' WHERE workspace_id=?',id)).concat(stmt(db,'DELETE FROM workspaces WHERE id=? AND mode=\'demo\'',id)));
  }
 }
};
