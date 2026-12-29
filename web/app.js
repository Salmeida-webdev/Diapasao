const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal-root');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 home:'<path d="M3 10l9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
 people:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0114 0v2zM16 5a3 3 0 010 6m2 3a6 6 0 014 6"/>',
 brief:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18"/>',
 layers:'<path d="M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 spark:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
 chart:'<path d="M3 21h18M6 17v-5m6 5V6m6 11V9"/>',
 check:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 12l3 3 7-7"/>',
 file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18"/>',
 message:'<path d="M3 4h18v13H9l-6 5z"/>',
 flow:'<rect x="2" y="3" width="7" height="6" rx="1"/><rect x="15" y="15" width="7" height="6" rx="1"/><path d="M5 9v9h10M9 6h9v9"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',
 bell:'<path d="M5 17h14l-2-4V9a5 5 0 00-10 0v4zM10 20h4"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 x:'<path d="M5 5l14 14M19 5L5 19"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 logout:'<path d="M10 3H4v18h6M9 12h12m-5-5l5 5-5 5"/>',
 org:'<rect x="8" y="2" width="8" height="6" rx="1"/><path d="M12 8v5H5v4m7-4h7v4"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/>',
 shield:'<path d="M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 arrow:'<path d="M4 12h16m-6-6l6 6-6 6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[n]||icons.grid)+'</svg>';
const symbol=n=>'<span class="symbol">'+icon(n)+'</span>';
const brand=(cls='brand')=>'<img class="'+cls+'" src="/assets/logo.png" alt="Diapasão">';
const footer=()=>'<footer class="footer"><div class="wrap"><span>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</span><small>DEMO · Dados fictícios</small></div></footer>';
const roles=['Administrador da plataforma','Administrador da empresa','Gestor de RH','Recrutador','Gestor de departamento','Colaborador','Candidato'];
const demoEmails=['plataforma','empresa','rh','recrutador','gestor','colaborador','candidato'].map(x=>x+'@diapasao.demo');
const demoPassword='Diapasao2026!';
const modules={
 departamento:['Estrutura organizacional','org'],cargo:['Cargos e funções','brief'],colaborador:['Colaboradores','people'],
 vaga:['Vagas','brief'],candidatura:['Pipeline de seleção','layers'],entrevista:['Entrevistas','calendar'],proposta:['Propostas','file'],
 admissao:['Admissões','check'],onboarding:['Onboarding','layers'],documento:['Documentos','file'],jornada:['Jornada e ausências','clock'],
 avaliacao:['Desenvolvimento','chart'],desligamento:['Desligamentos','logout'],projeto:['Projetos','layers'],tarefa:['Tarefas','check'],
 solicitacao:['Solicitações','file'],mensagem:['Comunicação','message'],automacao:['Automações','flow'],conhecimento:['Base de conhecimento','file'],
 acao:['Central de ações','shield'],execucao:['Execuções','clock'],notificacao:['Notificações','bell']
};
const groups=[
 ['Pessoas',['departamento','cargo','colaborador','admissao','onboarding','documento','jornada','avaliacao','desligamento']],
 ['Recrutamento',['vaga','candidatura','entrevista','proposta']],
 ['Operações',['projeto','tarefa','solicitacao','mensagem']],
 ['Inteligência',['assistente','acao','conhecimento','automacao','execucao','relatorios','auditoria']]
];
const perms=[
 ['*'],['*'],
 ['departamento','cargo','colaborador','vaga','candidatura','entrevista','proposta','admissao','onboarding','documento','jornada','avaliacao','desligamento','solicitacao','acao','conhecimento','notificacao','assistente','relatorios','auditoria'],
 ['vaga','candidatura','entrevista','proposta','acao','notificacao','assistente'],
 ['colaborador','vaga','candidatura','entrevista','projeto','tarefa','solicitacao','mensagem','avaliacao','acao','notificacao','assistente'],
 ['colaborador','onboarding','documento','jornada','avaliacao','projeto','tarefa','solicitacao','mensagem','acao','notificacao','assistente'],
 ['vaga','candidatura','entrevista','proposta','notificacao']
];
const writes=[['*'],['*'],['departamento','cargo','colaborador','vaga','entrevista','proposta','admissao','onboarding','documento','jornada','avaliacao','desligamento','solicitacao','conhecimento'],['vaga','entrevista','proposta','candidatura'],['vaga','projeto','tarefa','solicitacao','mensagem','avaliacao'],['tarefa','solicitacao','mensagem','jornada','avaliacao','documento'],['candidatura']];
let state={session:null,records:[],page:'overview',view:'cards',filter:'',channel:'Slack',chat:[],month:new Date(),career:false};
const allowed=k=>{let p=perms[roles.indexOf(state.session?.role)]||[];return p.includes('*')||p.includes(k)};
const can=k=>{let p=writes[roles.indexOf(state.session?.role)]||[];return p.includes('*')||p.includes(k)};
const records=k=>state.records.filter(r=>r.kind===k);
const statusClass=s=>['Ativo','Aberta','Concluída','Aprovada','Aceita','Aprovado','Ativa','Contratado'].includes(s)?'good':['Pendente','A fazer','Aguardando decisão','Não lida'].includes(s)?'warn':['Rejeitada','Recusada','Inativa','Processo encerrado'].includes(s)?'bad':'';
const tag=s=>'<span class="tag '+statusClass(s)+'">'+esc(s||'Sem situação')+'</span>';
const btn=(text,action,cl='btn',extra='')=>'<button type="button" class="'+cl+'" data-action="'+action+'" '+extra+'>'+text+'</button>';
// A short-lived session token also supports browsers that block embedded cookies.
let accessToken='';
try{accessToken=sessionStorage.getItem('diapasao-session')||''}catch{}
function setToken(token){
 accessToken=token||'';
 try{if(accessToken)sessionStorage.setItem('diapasao-session',accessToken);else sessionStorage.removeItem('diapasao-session')}catch{}
}
async function api(path,body,method){
 const headers={...(accessToken?{'X-Diapasao-Session':accessToken}:{}),...(body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{})};
 let res;
 try{
  res=await fetch('/api/'+path,{method:method||(body?'POST':'GET'),headers,body:body instanceof FormData?body:body?JSON.stringify(body):undefined,...(typeof AbortSignal.timeout==='function'?{signal:AbortSignal.timeout(45000)}:{})});
 }catch(e){throw Error(e.name==='TimeoutError'?'O acesso demorou além do esperado. Tente novamente.':'Não foi possível conectar ao servidor. Verifique a conexão e tente novamente.')}
 let data;try{data=await res.json()}catch{throw Error('O servidor retornou uma resposta inválida. Tente novamente.')}
 if(!res.ok){if(res.status===401&&path!=='login')setToken('');throw Error(data.error||'Falha na operação.')}
 return data;
}
let toastTimer;
function toast(t){const el=$('#toast');el.textContent=t;el.className='toast-visible';clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.className='';el.textContent=''},3800)}
function dialog(title,body){modal.innerHTML='<div class="overlay"><section class="dialog" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="dialog-head"><h2>'+esc(title)+'</h2>'+btn(icon('x'),'close','icon-btn','aria-label="Fechar"')+'</div>'+body+'</section></div>';setTimeout(()=>modal.querySelector('input,select,textarea,button')?.focus(),0)}
function close(){modal.innerHTML=''}
async function refresh(){state.session=await api('session');state.records=(await api('records')).records}
function setPage(page){stopVoice();state.page=page;state.view=['candidatura','tarefa'].includes(page)?'board':'cards';state.showEmpty=false;state.filter='';state.chat=[];state.channel='Slack';location.hash='painel/'+page;close();renderShell();window.scrollTo(0,0)}
function footerApp(){return '<footer class="app-footer">Desenvolvido por LMX Soluções Digitais/Segundo Almeida'+(state.session?.mode==='demo'?' · DEMO':'')+'</footer>'}
const roleInfo=[
 ['Plataforma','Empresas, governança e auditoria'],
 ['Empresa','Visão completa da organização'],
 ['Pessoas','Admissões, jornadas e desenvolvimento'],
 ['Seleção','Vagas, entrevistas e propostas'],
 ['Equipes','Projetos, pessoas e solicitações'],
 ['Colaborador','Sua jornada, tarefas e documentos'],
 ['Candidato','Oportunidades e candidaturas']
];
function landing(){
 state.career=false;
 const features=[
  ['01','Recrutamento','Da vaga à proposta','Organize candidaturas, entrevistas e decisões em um pipeline que acompanha cada etapa.','interview'],
  ['02','Pessoas','Uma integração acompanhada','Centralize admissão, documentos e onboarding com responsáveis e etapas visíveis.','onboarding'],
  ['03','Operações','Trabalho em sintonia','Conecte projetos, tarefas e solicitações para acompanhar prazos e entregas.','projetos']
 ];
 app.innerHTML='<header class="site-head"><nav class="site-nav wrap">'+brand()+'<div class="site-links"><a href="#solucao">Plataforma</a><a href="#modulos">Soluções</a><a href="#jornada">Jornada</a>'+btn('Carreiras','careers','link-btn')+'</div><div class="head-actions">'+btn('Acessar plataforma '+icon('arrow'),'login','btn')+'</div></nav></header>'+
 '<main class="landing-main"><section class="landing-hero"><div class="wrap landing-hero-inner"><div class="landing-copy"><span class="hero-kicker">GESTÃO DE PESSOAS E OPERAÇÕES</span><h1>Pessoas em<br><em>sintonia.</em><br>Operações em ação.</h1><p>Uma plataforma para conectar recrutamento, jornadas e trabalho em equipe. Cada decisão com contexto, cada etapa com acompanhamento.</p><div class="hero-actions">'+btn('Explorar plataforma '+icon('arrow'),'login','btn lime')+btn('Conhecer carreiras','careers','btn hero-outline')+'</div></div>'+
 '<div class="landing-photo"><img src="/assets/team.webp" alt="Equipe brasileira planejando um projeto em escritório contemporâneo" fetchpriority="high" width="1200" height="800"><div class="photo-caption"><span>01 / 03</span><b>Colaboração em foco</b></div></div></div></section>'+
 '<div class="signal-strip"><div class="wrap signal-inner"><span><b>01</b> Recrutamento</span><span><b>02</b> Gestão de pessoas</span><span><b>03</b> Operações conectadas</span></div></div>'+
 '<section id="solucao" class="section landing-section wrap"><div class="editorial-heading"><div><span class="eyebrow">A plataforma</span><h2>Uma visão integrada<br>do trabalho com pessoas.</h2></div><p>Da atração de talentos ao acompanhamento das equipes, o Diapasão reúne informações e fluxos em um ambiente organizado por perfil.</p></div>'+
 '<div id="modulos" class="editorial-cards">'+features.map(([n,k,t,d,img])=>'<article class="editorial-card"><div class="editorial-image"><img src="/assets/'+img+'.webp" alt="" loading="lazy" width="800" height="520"></div><div class="editorial-body"><small>'+k+'</small><h3>'+t+'</h3><p>'+d+'</p></div></article>').join('')+'</div></section>'+
 '<section id="jornada" class="journey-section"><div class="wrap journey-layout"><div class="journey-photo"><img src="/assets/architecture.webp" alt="Arquitetura contemporânea em azul e verde-lima" loading="lazy" width="1000" height="800"></div><div><span class="eyebrow">Jornada conectada</span><h2>Do primeiro contato à evolução.</h2><div class="journey-steps">'+
 [['Atrair','Publique vagas e acompanhe os critérios de cada candidatura.'],['Integrar','Organize propostas, admissão e o checklist de entrada.'],['Desenvolver','Acompanhe tarefas, solicitações e ciclos de desenvolvimento.']].map(([t,d],i)=>'<div><b>0'+(i+1)+'</b><section><h3>'+t+'</h3><p>'+d+'</p></section></div>').join('')+'</div></div></div></section>'+
 '<section class="section landing-section wrap"><div class="insight-band"><div><span class="eyebrow">Decisão assistida</span><h2>Contexto para decidir.<br>Controle para agir.</h2><p>Consulte informações autorizadas, revise sugestões do assistente e aprove ações com histórico de operação.</p>'+btn('Conhecer os ambientes '+icon('arrow'),'login','btn')+'</div><div class="insight-visual"><div class="insight-card"><small>Revisão de ações</small><strong>Decisão humana</strong><div class="insight-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span>Contexto · Revisão · Registro</span></div></div></div></section>'+
 '<section class="landing-section wrap use-cases"><div class="editorial-heading"><div><span class="eyebrow">Na prática</span><h2>Explore os fluxos.</h2></div><p>Veja como cada área acompanha uma atividade do início à decisão.</p></div>'+
 '<div class="case-tabs" role="tablist" aria-label="Fluxos da plataforma">'+['Recrutamento','Integração','Operações'].map((t,i)=>'<button type="button" role="tab" aria-selected="'+(i===0)+'" data-action="case-tab" data-value="'+i+'" class="'+(i===0?'active':'')+'">'+t+'</button>').join('')+'</div><div id="case-panel" role="tabpanel"></div></section>'+
 '<section class="roles-section"><div class="wrap"><span class="eyebrow">Acesso por perfil</span><h2>Uma área para cada equipe.</h2><div class="landing-role-grid">'+[1,2,3,4,5,6].map(i=>'<button data-action="open-role" data-value="'+esc(roles[i])+'"><b>'+esc(roles[i])+'</b><small>'+esc(roleInfo[i][1])+'</small><span>Entrar</span></button>').join('')+'</div></div></section>'+
 '<section class="landing-section wrap faq-section"><div><span class="eyebrow">Perguntas frequentes</span><h2>Antes de começar.</h2></div><div>'+
 [['Como os dados são organizados?','Cada espaço reúne empresas e registros próprios. O acesso aos módulos acompanha as permissões do perfil selecionado.'],['Como funciona a aprovação de ações?','O assistente prepara sugestões a partir dos registros autorizados. Uma pessoa revisa e aprova ou rejeita cada ação antes da execução.'],['Posso acompanhar uma candidatura?','No perfil Candidato, consulte as vagas e acompanhe as candidaturas e propostas disponíveis para esse perfil.']].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div></section>'+
 '<section class="wrap final-cta"><div><span class="hero-kicker">DIAPASÃO</span><h2>Escolha seu ambiente de trabalho.</h2></div>'+btn('Acessar plataforma '+icon('arrow'),'login','btn lime')+'</section></main>'+footer();
 renderCase(0);
}
const caseExamples=[
 {title:'Da candidatura à proposta',image:'interview',steps:['Triagem curricular','Entrevista com RH','Decisão e proposta'],role:3},
 {title:'Da admissão ao primeiro dia',image:'onboarding',steps:['Registro de admissão','Documentos e acessos','Checklist de integração'],role:2},
 {title:'Da solicitação à entrega',image:'work-02',steps:['Solicitação interna','Revisão do responsável','Tarefa e acompanhamento'],role:4}
];
function renderCase(i){
 const c=caseExamples[i]||caseExamples[0],el=$('#case-panel');if(!el)return;
 el.innerHTML='<div class="case-layout"><img src="/assets/'+c.image+'.webp" alt="" loading="lazy"><div><h3>'+c.title+'</h3><ol>'+c.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol>'+btn('Acessar este perfil','open-role','btn','data-value="'+esc(roles[c.role])+'"')+'</div></div>';
 document.querySelectorAll('.case-tabs button').forEach(b=>{const active=Number(b.dataset.value)===i;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});
}
function login(role=roles[1]){
 const index=Math.max(0,roles.indexOf(role));
 dialog('Acessar plataforma','<p class="access-intro">Selecione um perfil de demonstração para preencher as credenciais ou informe sua conta.</p><form id="login-form"><input type="hidden" name="role" value="'+esc(role)+'"><div class="role-grid">'+roles.map((r,i)=>'<button type="button" class="role-option '+(r===role?'selected':'')+'" data-action="select-role" data-value="'+esc(r)+'" aria-pressed="'+(r===role)+'"><span><b>'+esc(r)+'</b><small>'+esc(roleInfo[i][1])+'</small></span></button>').join('')+'</div><div class="form-grid login-fields"><div class="field"><label for="login-email">E-mail</label><input id="login-email" name="email" type="email" autocomplete="username" required value="'+esc(demoEmails[index])+'"></div><div class="field"><label for="login-password">Senha</label><input id="login-password" name="password" type="password" autocomplete="current-password" required value="'+esc(demoPassword)+'"></div></div><p id="login-error" class="login-error" role="alert" hidden></p><div class="dialog-actions"><button class="btn" type="submit">Acessar ambiente '+icon('arrow')+'</button></div></form>');
 modal.querySelector('.dialog').classList.add('access-dialog');
 modal.querySelector('.role-option.selected')?.focus();
}
function navItem(k,label,ico){return btn(icon(ico)+'<span>'+esc(label)+'</span>','navigate','nav-item '+(state.page===k?'active':''),'data-page="'+k+'"')}
function renderShell(){
 const s=state.session;if(!s){landing();return}
 app.innerHTML='<div class="shell"><aside class="sidebar" id="sidebar"><div class="side-brand">'+brand()+btn(icon('x'),'menu','icon-btn sidebar-close','aria-label="Fechar navegação"')+'</div><nav>'+navItem('overview','Visão geral','home')+
 (s.role==='Administrador da plataforma'?navItem('empresas','Empresas','org'):'')+
 (s.mode==='production'&&['Administrador da plataforma','Administrador da empresa'].includes(s.role)?navItem('usuarios','Usuários','people'):'')+
 groups.map(([label,items])=>{let visible=items.filter(allowed);return visible.length?'<div class="side-group">'+label+'</div>'+visible.map(k=>navItem(k,...(modules[k]||({assistente:['Assistente IA','spark'],relatorios:['Relatórios','chart'],auditoria:['Auditoria','shield']}[k])))).join(''):''}).join('')+'</nav><div class="side-foot">'+btn(icon('logout')+' Sair do ambiente','logout','nav-item')+'</div></aside>'+
 '<main class="main"><header class="topbar">'+btn(icon('menu'),'menu','icon-btn mobile-toggle','aria-label="Abrir navegação"')+'<span class="top-title">Área de trabalho</span><div class="top-actions"><select id="company" aria-label="Empresa">'+s.companies.map(c=>'<option value="'+esc(c.id)+'" '+(c.id===s.company?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select>'+
 btn(icon('search'),'search','icon-btn','aria-label="Pesquisa global"')+btn(icon('bell'),'notifications','icon-btn','aria-label="Notificações"')+btn(icon('people'),'profile','icon-btn','aria-label="Trocar perfil"')+'</div></header><div id="content" class="content"></div>'+footerApp()+'</main></div>';
 $('#company').addEventListener('change',e=>switchSession({company:e.target.value}));renderContent();
}
function renderContent(){
 const el=$('#content');if(!el)return;
 if(state.page==='overview')el.innerHTML=overview();
 else if(state.page==='usuarios'){
  el.innerHTML=title('Usuários','Acessos da empresa selecionada.',btn('Novo usuário','account-create','btn'))+'<div id="account-list" class="cards"></div>';
  api('accounts').then(({accounts})=>{const list=$('#account-list');if(!list)return;list.innerHTML=accounts.map(a=>'<article class="record-card compact-card"><div class="record-body"><span class="card-category">'+esc(a.role)+'</span><h3>'+esc(a.email)+'</h3><p>'+esc(a.department||'Empresa')+'</p><div class="record-bottom">'+tag(a.enabled?'Ativo':'Inativo')+btn(a.enabled?'Desativar':'Ativar','account-toggle','card-link','data-id="'+esc(a.id)+'" data-value="'+(a.enabled?'0':'1')+'"')+'</div></div></article>').join('')||'<p>Nenhum usuário.</p>'}).catch(e=>toast(e.message));
 }
 else if(state.page==='assistente')el.innerHTML=assistantPage();
 else if(state.page==='mensagem')el.innerHTML=messagePage();
 else if(state.page==='relatorios')el.innerHTML=reportsPage();
 else if(state.page==='empresas')el.innerHTML=title('Empresas','Ambientes isolados desta plataforma.',btn(icon('plus')+' Nova empresa','company-create','btn'))+'<div class="cards">'+state.session.companies.map(c=>'<article class="record-card compact-card"><div class="record-body"><span class="card-category">Empresa</span><h3>'+esc(c.name)+'</h3><p class="record-meta">'+esc(c.segment)+'</p><div class="record-bottom">'+btn('Abrir ambiente','company-open','card-link','data-id="'+esc(c.id)+'"')+'</div></div></article>').join('')+'</div>';
 else if(state.page==='auditoria'){el.innerHTML='<div class="empty">Carregando auditoria…</div>';api('audit').then(r=>{if(state.page==='auditoria')el.innerHTML=title('Auditoria','Histórico de operações e decisões.')+'<div class="cards">'+r.records.map(a=>'<article class="record-card audit-card"><small>'+formatDate(a.created_at)+'</small><h3>'+esc(a.action.replaceAll('_',' '))+'</h3><details><summary>Ver registro</summary><p>'+esc(a.detail)+'</p></details></article>').join('')+'</div>'}).catch(e=>toast(e.message))}
 else el.innerHTML=modulePage(state.page);
}
function title(t,d,action=''){return '<div class="page-title"><div><h1>'+esc(t)+'</h1><p>'+esc(d)+'</p></div>'+action+'</div>'}
const formatDate=d=>{if(!d)return 'Sem prazo';let x=new Date(d.length===10?d+'T12:00:00':d);return isNaN(x)?esc(d):x.toLocaleDateString('pt-BR')};
const wave='<svg class="wave" viewBox="0 0 200 95" aria-hidden="true">'+Array.from({length:5},(_,j)=>'<path d="'+Array.from({length:101},(_,i)=>(i?'L':'M')+(i*2)+' '+(47+Math.sin(i/100*Math.PI*4)*(10+j*7))).join(' ')+'"/>').join('')+'</svg>';
function overview(){
 const counts=[['Colaboradores','colaborador',records('colaborador').filter(r=>r.status==='Ativo').length],['Vagas abertas','vaga',records('vaga').filter(r=>r.status==='Aberta').length],['Tarefas em aberto','tarefa',records('tarefa').filter(r=>r.status!=='Concluída').length],['Ações pendentes','acao',records('acao').filter(r=>r.status==='Pendente').length]].filter(x=>allowed(x[1]));
 const deps=records('departamento').map(d=>({name:d.title,n:records('colaborador').filter(r=>r.department===d.title).length}));const max=Math.max(1,...deps.map(d=>d.n));
 const pending=state.records.filter(r=>['Pendente','Não lida','Aguardando decisão'].includes(r.status)).slice(0,5);
 const stagesView=['Triagem inicial','Entrevista RH','Avaliação técnica','Aguardando decisão'];
 return '<div class="overview-hero"><div><span class="eyebrow">Visão executiva</span><h1>Central de operações</h1><p>'+esc(state.session.companies.find(c=>c.id===state.session.company)?.name)+' · '+esc(state.session.role)+'</p></div>'+wave+'</div>'+
 '<div class="metrics executive-metrics">'+counts.map(([label,k,n],i)=>'<button class="metric" data-action="navigate" data-page="'+k+'"><strong>'+n+'</strong><span class="label">'+label+'</span></button>').join('')+'</div>'+
 '<div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><span class="eyebrow">Pessoas</span><h2>Distribuição por área</h2><p class="hint">Colaboradores por departamento</p></div></div>'+
 (deps.length?deps.map((d,i)=>'<div class="bar-row"><span>'+esc(d.name)+'</span><div class="track"><div class="fill" style="width:'+d.n/max*100+'%;opacity:'+(1-i*.08)+'"></div></div><b>'+d.n+'</b></div>').join(''):'<p class="muted">Dados limitados ao seu perfil.</p>')+'</section>'+
 '<section class="panel"><div class="panel-head"><div><span class="eyebrow">Acompanhamento</span><h2>Revisão e pendências</h2></div></div>'+
 (pending.length?pending.map(r=>'<div class="activity"><span class="activity-mark"></span><div class="text"><b>'+esc(r.title)+'</b><small>'+esc(modules[r.kind]?.[0])+'</small></div>'+btn('Ver','detail','btn secondary small','data-id="'+esc(r.id)+'"')+'</div>').join(''):'<p class="hint">Nenhuma pendência neste ambiente.</p>')+
 (allowed('assistente')?'<div class="dialog-actions">'+btn('Abrir assistente '+icon('arrow'),'navigate','btn small','data-page="assistente"')+'</div>':'')+'</section></div>'+
 (allowed('candidatura')?'<section class="panel"><div class="panel-head"><div><span class="eyebrow">Recrutamento</span><h2>Pipeline de seleção</h2><p class="hint">Candidaturas por etapa</p></div>'+btn('Abrir pipeline','navigate','btn secondary small','data-page="candidatura"')+'</div><div class="metrics pipeline-metrics">'+stagesView.map((s,i)=>'<div class="pipeline-step"><strong>'+records('candidatura').filter(r=>r.status===s).length+'</strong><b>'+s+'</b><div class="track"><div class="fill" style="width:'+Math.round(100*records('candidatura').filter(r=>r.status===s).length/Math.max(1,records('candidatura').length))+'%"></div></div></div>').join('')+'</div></section>':'');
}
const stages=['Candidatura recebida','Triagem inicial','Análise curricular','Entrevista RH','Avaliação técnica','Entrevista gestor','Aguardando decisão','Proposta enviada','Proposta aceita','Contratado','Banco de talentos','Processo encerrado'];
const today=()=>new Date().toISOString().slice(0,10);
// Use square portraits at their native ratio and landscape photos only for relevant records.
function seedIndex(r){
 const match=String(r.id||'').match(/(?:colaborador|candidatura|vaga|projeto|public)-(\d+)$/);
 return match?Number(match[1])-1:-1;
}
function recordVisual(r){
 const index=seedIndex(r);
 if(index<0)return '';
 if(['colaborador','candidatura'].includes(r.kind)){
  const mapping=r.kind==='colaborador'?[0,3,2,1,5,6,7,4,8,9,10,11]:[6,7,11,8,9,10];
  const n=mapping[index%mapping.length];
  return '<div class="record-avatar"><img src="/assets/portrait-'+String(n).padStart(2,'0')+'.webp" alt="" loading="lazy" width="72" height="72"></div>';
 }
 if(r.kind==='vaga'){
  return '<div class="record-photo job-photo"><img src="/assets/work-0'+(index%4)+'.webp" alt="" loading="lazy" width="887" height="444"></div>';
 }
 if(r.kind==='projeto'){
  const img=['projetos','equipe','team'][index%3];
  return '<div class="record-photo project-photo"><img src="/assets/'+img+'.webp" alt="" loading="lazy" width="1100" height="619"></div>';
 }
 return '';
}
function card(r,options={}){
 const visual=recordVisual(r),avatar=visual.startsWith('<div class="record-avatar"');
 const meta=[r.department,r.date?formatDate(r.date):''].filter(Boolean).join(' · ');
 const progress=r.kind==='onboarding'&&r.checklist?.length?'<div class="card-progress"><div class="track"><div class="fill" style="width:'+Math.min(100,100*(r.done||0)/r.checklist.length)+'%"></div></div><small>'+Number(r.done||0)+' de '+r.checklist.length+' etapas</small></div>':'';
 const heading='<h3>'+esc(r.title)+'</h3>';
 const status=options.lane?'':tag(r.status);
 const header=avatar?'<div class="record-person">'+visual+'<div>'+heading+(r.department?'<p class="record-meta">'+esc(r.department)+'</p>':'')+'</div></div>':heading;
 return '<article class="record-card refined-card kind-'+esc(r.kind)+(avatar?' has-avatar':'')+'">'+(avatar?'':visual)+'<div class="record-body">'+header+
  (meta&&!avatar?'<p class="record-meta">'+esc(meta)+'</p>':'')+progress+
  '<div class="record-bottom">'+status+btn('Abrir registro','detail','card-link','data-id="'+esc(r.id)+'" aria-label="Abrir '+esc(r.title)+'"')+'</div></div></article>';
}
function modulePage(k){
 const m=modules[k];if(!m)return '<div class="empty">Área indisponível.</div>';
 const views=k==='tarefa'?['board','calendar','gantt','cards']:k==='candidatura'?['board','cards']:['cards'];
 const create=can(k)&&!['acao','execucao','notificacao','desligamento'].includes(k);
 return title(m[0],descriptions[k]||'Acompanhe os registros e consulte seus detalhes.',create?btn(icon('plus')+' Novo registro','create','btn','data-kind="'+k+'"')+(k==='documento'?btn('Enviar arquivo','upload-doc','btn secondary'):''):'')+
 '<div class="toolbar"><input id="filter" placeholder="Pesquisar nesta área" aria-label="Pesquisar registros" value="'+esc(state.filter)+'">'+
 (views.length>1?'<div class="pillbar">'+views.map(v=>btn({board:'Quadro',calendar:'Calendário',gantt:'Cronograma',cards:'Cartões'}[v],'view',state.view===v?'active':'','data-view="'+v+'"')).join('')+'</div>':'')+
 (k==='departamento'?'<select id="unit-filter" aria-label="Unidade"><option value="">Todas as unidades</option><option>Matriz</option><option>Filial</option></select>':'')+'</div><div id="records-view">'+recordsView(k)+'</div>';
}
const descriptions={
 departamento:'Organograma expansível por departamento e unidade.',vaga:'Oportunidades publicadas e em preparação.',candidatura:'Movimente candidaturas e revise evidências profissionais.',
 colaborador:'Perfis e trajetória dos colaboradores.',onboarding:'Jornadas de integração e etapas de conclusão.',
 documento:'Documentos, validade e revisão de arquivos.',jornada:'Registros de jornada e ausências.',
 tarefa:'Acompanhe prioridades, responsáveis e prazos.',acao:'Revise sugestões antes de executar ações.',
 automacao:'Configure gatilhos, condições e ações para a operação.',proposta:'Acompanhe propostas e aceites.',
 conhecimento:'Fontes internas disponíveis para consulta.',solicitacao:'Pedidos internos e decisões de aprovação.'
};
function filtered(k){let q=state.filter.toLocaleLowerCase('pt-BR');return records(k).filter(r=>!q||[r.title,r.department,r.status,r.description].join(' ').toLocaleLowerCase('pt-BR').includes(q))}
function recordsView(k){
 let list=filtered(k);
 if(k==='departamento'){
  const unit=$('#unit-filter')?.value||'';if(unit)list=list.filter(r=>r.unit===unit);
  return list.map(r=>'<details class="panel org-group"><summary>'+esc(r.title)+' · '+esc(r.unit||'Matriz')+'</summary><p class="hint">Gestão · '+esc(r.manager||'A definir')+'</p><div class="cards">'+records('colaborador').filter(c=>c.department===r.title).map(r=>card(r)).join('')+'</div></details>').join('')||'<div class="empty">Nenhum departamento encontrado.</div>';
 }
 if(state.view==='board'){
  const lanes=k==='candidatura'?stages:['A fazer','Em andamento','Concluída'];
  const shown=state.showEmpty?lanes:lanes.filter(s=>list.some(r=>r.status===s));
  return '<div class="board-toolbar"><span>'+list.length+' registros</span>'+btn(state.showEmpty?'Ocultar etapas vazias':'Mostrar etapas vazias','toggle-empty','card-link')+'</div>'+
   (shown.length?'<div class="board">'+shown.map(s=>{const items=list.filter(r=>r.status===s);return '<section class="lane"><h3>'+esc(s)+' <span>'+items.length+'</span></h3>'+items.map(r=>card(r,{lane:true})).join('')+(items.length?'':'<p class="hint">Sem registros</p>')+'</section>'}).join('')+'</div>':'<div class="empty">Nenhum registro encontrado.</div>');
 }
 if(state.view==='calendar')return calendar(list);
 if(state.view==='gantt')return '<section class="panel"><h2>Cronograma de tarefas</h2><p class="hint">Prazos em relação à primeira e à última data do conjunto.</p>'+gantt(list)+'</section>';
 return list.length?'<div class="cards">'+list.map(r=>card(r)).join('')+'</div>':'<div class="empty">Nenhum registro encontrado.</div>';
}
function calendar(list){
 const d=state.month,year=d.getFullYear(),month=d.getMonth(),start=new Date(year,month,1).getDay(),days=new Date(year,month+1,0).getDate();
 return '<div class="panel"><div class="panel-head"><h2>'+d.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+'</h2><div class="pillbar">'+btn('Anterior','month-prev','btn secondary small')+btn('Próximo','month-next','btn secondary small')+'</div></div><div class="calendar">'+['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(x=>'<b>'+x+'</b>').join('')+
 Array.from({length:start},()=>'<div></div>').join('')+Array.from({length:days},(_,i)=>{let day=i+1,key=year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');return '<div class="day"><b>'+day+'</b>'+list.filter(r=>r.date===key).map(r=>btn(esc(r.title),'detail','tag','data-id="'+esc(r.id)+'"')).join('')+'</div>'}).join('')+'</div></div>';
}
function gantt(list){
 let dates=list.map(r=>Date.parse(r.date)).filter(Number.isFinite);if(!dates.length)return '<p class="hint">Sem prazos registrados.</p>';
 const min=Math.min(...dates),max=Math.max(...dates),span=Math.max(1,max-min);
 return list.map(r=>'<div class="gantt-row"><button class="link-btn" data-action="detail" data-id="'+esc(r.id)+'">'+esc(r.title)+'</button><div class="track" title="'+esc(formatDate(r.date))+'"><div class="fill" style="width:'+(Number.isFinite(Date.parse(r.date))?12+88*(Date.parse(r.date)-min)/span:0)+'%"></div></div></div>').join('');
}
function field(label,name,value='',type='text',options=[]){
 const control=type==='textarea'?'<textarea id="f-'+name+'" name="'+name+'">'+esc(value)+'</textarea>':type==='select'?'<select id="f-'+name+'" name="'+name+'">'+options.map(o=>'<option '+(o===value?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':'<input id="f-'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(name==='title'?'required maxlength="200"':'')+'>';
 return '<div class="field '+(type==='textarea'?'full':'')+'"><label for="f-'+name+'">'+esc(label)+'</label>'+control+'</div>';
}
const statusOptions={vaga:['Aberta','Rascunho','Encerrada'],tarefa:['A fazer','Em andamento','Concluída'],candidatura:stages,projeto:['Em andamento','Planejado','Concluído'],documento:['Pendente','Aprovado'],solicitacao:['Pendente'],proposta:['Enviada'],entrevista:['Agendada','Realizada','Cancelada'],colaborador:['Ativo','Inativo'],automacao:['Inativa','Ativa']};
function editForm(k,r={},prefill={}){
 const v={...r,...prefill};let html=field(k==='colaborador'?'Nome':'Título','title',v.title||'');
 if(k==='candidatura'&&state.session.role==='Candidato')html+=field('Vaga','job',v.job||'','select',[]); 
 if(['vaga','colaborador','cargo','tarefa','projeto','solicitacao','departamento','entrevista','documento','avaliacao'].includes(k))html+=field('Departamento','department',v.department||'');
 if(k==='vaga')html+='<div class="full">'+btn(icon('spark')+' Sugerir descrição','suggest-job','btn secondary small')+'</div>'+field('Modalidade','mode',v.mode||'Remoto','select',['Remoto','Híbrido','Presencial'])+field('Localização','location',v.location||'')+field('Requisitos técnicos','requirements',v.requirements||'','textarea');
 if(k==='colaborador')html+=field('Cargo','role',v.role||'')+field('Gestor','manager',v.manager||'');
 if(k==='tarefa'||k==='projeto')html+=field('Prioridade','priority',v.priority||'Média','select',['Baixa','Média','Alta','Urgente'])+field('Responsável','manager',v.manager||'');
 if(k==='onboarding')html+=field('Etapas do checklist, uma por linha','checklist',(v.checklist||['Apresentação da equipe','Configuração de acessos','Leitura de políticas']).join('\n'),'textarea');
 if(k==='automacao')html+='<div class="flow-builder full"><div class="flow-node">Gatilho</div><div class="flow-node">Condição opcional</div><div class="flow-node">Ação</div></div>'+field('Gatilho','trigger',v.trigger||'Nova candidatura','select',['Nova candidatura','Entrevista agendada','Proposta aceita','Admissão iniciada','Colaborador contratado','Tarefa criada','Prazo vencido','Solicitação recebida','Desligamento aprovado'])+field('Condição por departamento','department',v.department||'')+field('Ação','action',v.action||'Criar tarefa','select',['Criar tarefa','Enviar notificação interna']);
 if(k==='proposta'&&!v.source){
  html+='<div class="field full"><label for="proposal-source">Candidatura vinculada</label><select id="proposal-source" name="source" required><option value="">Selecione a candidatura</option>'+records('candidatura').map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select></div>';
 }
 if(k==='proposta')html+=field('Remuneração fictícia','salary',v.salary||'')+field('Benefícios','benefits',v.benefits||'')+field('Jornada','schedule',v.schedule||'');
 if(k!=='automacao')html+=field('Data ou prazo','date',v.date||today(),'date');
 if((r.id||k==='vaga')&&statusOptions[k]&&!['proposta','solicitacao','automacao'].includes(k))html+=field('Situação','status',v.status||(k==='vaga'?'Aberta':''),'select',statusOptions[k]);
 html+=field('Descrição e observações','description',v.description||'','textarea');
 for(const key of ['source','owner','job'])if(v[key])html+='<input type="hidden" name="'+key+'" value="'+esc(v[key])+'">';
 dialog((r.id?'Editar · ':'Novo · ')+(modules[k]?.[0]||k),'<form id="record-form" data-kind="'+k+'" data-id="'+esc(r.id||'')+'" data-version="'+(r.version||0)+'"><div class="form-grid">'+html+'</div><div class="dialog-actions"><button class="btn" type="submit">Salvar registro</button></div></form>');
 if(!r.id&&state.session.mode==='production'&&['Administrador da plataforma','Administrador da empresa','Gestor de RH'].includes(state.session.role)&&['colaborador','tarefa','documento','onboarding','jornada','avaliacao'].includes(k)){
  api('accounts').then(({accounts})=>{
   const grid=$('#record-form .form-grid');if(!grid)return;
   const wrap=document.createElement('div');wrap.className='field';
   const label=document.createElement('label');label.htmlFor='f-owner';label.textContent='Conta vinculada';
   const select=document.createElement('select');select.id='f-owner';select.name='owner';
   select.add(new Option('Sem vínculo',''));
   accounts.filter(a=>a.enabled&&a.role==='Colaborador').forEach(a=>select.add(new Option(a.email,a.id)));
   wrap.append(label,select);grid.append(wrap);
  }).catch(e=>toast(e.message));
 }

}
function detail(id){
 const r=state.records.find(x=>x.id===id);if(!r){toast('Registro indisponível.');return}
 const k=r.kind,labels={department:'Departamento',role:'Cargo',manager:'Responsável',date:'Data',priority:'Prioridade',description:'Descrição',requirements:'Requisitos',mode:'Modalidade',location:'Localização',source:'Origem',channel:'Canal',trigger:'Gatilho',action:'Ação',original:'Solicitação original',proposed:'Ação proposta',reason:'Revisão',evidence:'Evidências',salary:'Remuneração fictícia',benefits:'Benefícios',schedule:'Jornada',unit:'Unidade'};
 let details=Object.entries(labels).filter(([key])=>r[key]).map(([key,label])=>'<div class="detail-row"><b>'+label+'</b>'+esc(key==='date'?formatDate(r[key]):r[key])+'</div>').join('');
 if(k==='colaborador')details+='<div class="detail-row"><b>Trajetória e registros vinculados</b>'+state.records.filter(x=>x.source===r.id||x.owner===r.owner&&x.id!==r.id&&['onboarding','documento','avaliacao','jornada','desligamento'].includes(x.kind)).map(x=>'<p>'+esc(x.title)+' · '+esc(x.status)+'</p>').join('')+'</div>';
 if(k==='onboarding'&&r.checklist)details+='<div class="detail-row"><b>Checklist</b>'+r.checklist.map((x,i)=>'<p>'+((r.done||0)>i?'✓':'○')+' '+esc(x)+'</p>').join('')+'</div>';
 if(k==='candidatura'&&r.description)details+='<div class="detail-row"><b>Evidências curriculares</b>'+evidence(r)+'</div>';
 let actions='';
 if(can(k)&&!['acao','execucao','proposta','admissao','desligamento'].includes(k))actions+=btn('Editar','edit','btn secondary','data-id="'+esc(id)+'"');
 if(k==='acao'&&r.status==='Pendente'&&['Administrador da plataforma','Administrador da empresa','Gestor de RH','Gestor de departamento','Recrutador'].includes(state.session.role))actions+=btn('Aprovar','decision','btn','data-id="'+esc(id)+'" data-value="Aprovar"')+btn('Rejeitar','decision','btn secondary','data-id="'+esc(id)+'" data-value="Rejeitar"')+btn('Revisar proposta','review','btn secondary','data-id="'+esc(id)+'"');
 if(k==='solicitacao'&&r.status==='Pendente'&&state.session.role!=='Colaborador')actions+=btn('Aprovar','decision','btn','data-id="'+esc(id)+'" data-value="Aprovar"')+btn('Rejeitar','decision','btn secondary','data-id="'+esc(id)+'" data-value="Rejeitar"');
 if(k==='proposta'&&r.status==='Enviada'&&state.session.role==='Candidato')actions+=btn('Aceitar proposta','decision','btn','data-id="'+esc(id)+'" data-value="Aceitar"')+btn('Recusar','decision','btn secondary','data-id="'+esc(id)+'" data-value="Recusar"');
 if(k==='proposta'&&r.status==='Aceita'&&['Administrador da empresa','Administrador da plataforma','Gestor de RH'].includes(state.session.role))actions+=btn('Iniciar admissão','decision','btn','data-id="'+esc(id)+'" data-value="Iniciar admissão"');
 if(k==='desligamento'&&r.status==='Pendente'&&['Administrador da empresa','Administrador da plataforma','Gestor de RH'].includes(state.session.role))actions+=btn('Aprovar desligamento','decision','btn','data-id="'+esc(id)+'" data-value="Aprovar"')+btn('Rejeitar','decision','btn secondary','data-id="'+esc(id)+'" data-value="Rejeitar"');
 if(k==='onboarding'&&can(k)&&(r.done||0)<(r.checklist||[]).length)actions+=btn('Concluir próxima etapa','decision','btn','data-id="'+esc(id)+'" data-value="Concluir etapa"');
 if(k==='automacao'&&can(k))actions+=['Testar',...(r.status==='Ativa'&&r.trigger==='Prazo vencido'?['Executar agora']:[]),r.status==='Ativa'?'Desativar':'Ativar','Duplicar'].map(a=>btn(a,'auto','btn secondary','data-id="'+esc(id)+'" data-value="'+a+'"')).join('');
 if(k==='colaborador'&&['Administrador da empresa','Administrador da plataforma','Gestor de RH'].includes(state.session.role)&&r.status==='Ativo')actions+=btn('Solicitar desligamento','offboard','btn secondary','data-id="'+esc(id)+'"');
 if(k==='documento'&&r.fileKey)actions+=btn('Baixar arquivo','download-file','btn secondary','data-id="'+esc(id)+'"');
 if(k==='vaga'&&state.session.role==='Candidato')actions+=btn('Candidatar-se','apply','btn','data-id="'+esc(id)+'"');
 if(k==='candidatura'&&['Administrador da empresa','Administrador da plataforma','Recrutador','Gestor de RH'].includes(state.session.role))actions+=btn('Preparar entrevista','from-app','btn secondary','data-id="'+esc(id)+'" data-value="entrevista"')+btn('Preparar proposta','from-app','btn secondary','data-id="'+esc(id)+'" data-value="proposta"');
 if(k==='proposta')actions+=btn('Imprimir proposta','print','btn secondary');
 dialog(r.title,tag(r.status)+details+'<div class="dialog-actions">'+actions+'</div>');
}
function evidence(r){
 const req=(state.records.find(v=>v.id===r.job)?.requirements||'React, SQL, APIs').split(',').map(x=>x.trim()).filter(Boolean);
 const text=r.description||'';return req.map(x=>{let at=text.toLowerCase().indexOf(x.toLowerCase());return '<p><b>'+esc(x)+'</b> '+(at>=0?'Trecho · '+esc(text.slice(Math.max(0,at-40),at+x.length+65)):'Informação não localizada')+'</p>'}).join('');
}
const SpeechInput=window.SpeechRecognition||window.webkitSpeechRecognition;
let voiceRecognition=null;
function stopVoice(){
 if(voiceRecognition){try{voiceRecognition.stop()}catch{}voiceRecognition=null}
 if('speechSynthesis' in window)window.speechSynthesis.cancel();
}
function speakPortuguese(text){
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){toast('Leitura por voz indisponível neste navegador.');return}
 const synth=window.speechSynthesis,voices=synth.getVoices(),voice=voices.find(v=>/^pt[-_]BR$/i.test(v.lang))||voices.find(v=>/^pt([-_]|$)/i.test(v.lang));
 if(voices.length&&!voice){toast('Instale uma voz em português no dispositivo para ouvir.');return}
 synth.cancel();const speech=new SpeechSynthesisUtterance(text);speech.lang='pt-BR';if(voice)speech.voice=voice;
 speech.onerror=()=>toast('Não foi possível reproduzir a voz em português.');synth.speak(speech);
}
function startVoiceInput(){
 if(!SpeechInput){toast('Entrada por voz indisponível neste navegador.');return}
 if(voiceRecognition){try{voiceRecognition.stop()}catch{}return}
 const rec=new SpeechInput();voiceRecognition=rec;rec.lang='pt-BR';rec.continuous=false;rec.interimResults=false;
 const button=$('#voice-input');
 rec.onresult=e=>{const input=$('#chat-message');if(input){const text=Array.from(e.results).map(r=>r[0].transcript).join(' ');input.value=(input.value+' '+text).trim();input.focus()}};
 rec.onerror=e=>toast(e.error==='not-allowed'?'Permita o microfone nas configurações do navegador.':'Não foi possível reconhecer a fala. Você pode digitar a mensagem.');
 rec.onend=()=>{voiceRecognition=null;if(button){button.textContent='Usar microfone';button.setAttribute('aria-pressed','false')}};
 try{rec.start();if(button){button.textContent='Parar microfone';button.setAttribute('aria-pressed','true')}}catch{voiceRecognition=null;toast('Microfone indisponível.')}
}
function assistantPage(){
 return title('Assistente operacional','Consultas e sugestões para revisão da equipe.')+
 '<div class="dashboard-grid"><section class="panel"><div class="panel-head"><h2>Conversa com o assistente</h2></div><div class="chat" id="chat">'+
 (state.chat.length?state.chat.map((m,i)=>'<div class="bubble '+(m.mine?'mine':'')+'">'+esc(m.text)+
 (!m.mine?'<div class="chat-tools">'+btn('Ouvir resposta','speak','card-link','data-value="'+i+'"')+
 (m.suggestion?btn('Revisar sugestão','detail','card-link','data-id="'+esc(m.suggestion)+'"'):'')+
 (m.sources||[]).map(x=>btn(esc(x.title),'detail','source-link','data-id="'+esc(x.id)+'"')).join('')+'</div>':'')+'</div>').join(''):
 '<div class="bubble">Consulte registros autorizados ou prepare uma tarefa, vaga ou entrevista para aprovação.</div>')+'</div>'+
 '<form id="chat-form" class="chat-form"><input id="chat-message" name="message" placeholder="Escreva sua solicitação" required><button class="btn" type="submit">Enviar</button></form>'+
 '<div class="voice-tools"><button type="button" id="voice-input" class="card-link" data-action="voice-input" aria-pressed="false" '+(SpeechInput?'':'disabled')+'>Usar microfone</button>'+
 '<small>'+(SpeechInput?'Voz em português. O navegador pode enviar o áudio ao serviço de reconhecimento. Revise antes de enviar.':'Este navegador não oferece entrada por voz. Use o campo de texto.')+'</small></div></section>'+
 '<section class="panel"><h2>Consultas rápidas</h2><div class="dialog-actions" style="justify-content:flex-start">'+['Quais são minhas tarefas atrasadas?','Quais documentos estão vencendo?','Quais admissões estão pendentes?','Crie uma tarefa para o financeiro revisar o contrato'].map(q=>btn(esc(q),'quick','btn secondary small','data-value="'+esc(q)+'"')).join('')+'</div><p class="hint">As sugestões exigem aprovação humana. A classificação e a busca são executadas localmente no servidor.</p></section></div>';
}
function messagePage(){
 const messages=records('mensagem').filter(r=>r.channel===state.channel);
 return title('Comunicação interna','Canais internos de simulação. Não enviam mensagens ao WhatsApp ou Slack externos.')+
 '<div class="panel"><div class="toolbar"><div class="pillbar">'+['Slack','WhatsApp'].map(c=>btn(c,'channel',state.channel===c?'active':'','data-value="'+c+'"')).join('')+'</div></div><div class="chat">'+
 (messages.length?messages.map(r=>'<div class="bubble"><b>'+esc(r.title)+'</b><p>'+esc(r.description)+'</p></div>').join(''):'<div class="bubble">Nenhuma mensagem neste canal.</div>')+
 '</div><form id="message-form" class="chat-form"><input name="message" placeholder="Enviar mensagem ao assistente" required><button class="btn" type="submit">Enviar</button></form><p class="hint">As solicitações de ação seguem para aprovação.</p></div>';
}
function reportsPage(){
 const list=['colaborador','vaga','candidatura','entrevista','admissao','onboarding','documento','jornada','avaliacao','desligamento','projeto','tarefa','solicitacao','automacao','acao','execucao'].filter(allowed);
 return title('Relatórios','Indicadores e exportações dos registros autorizados.')+
 '<div class="cards">'+list.map(k=>'<article class="record-card compact-card"><div class="record-body"><span class="card-category">Relatório</span><h3>'+esc(modules[k][0])+'</h3><p class="record-meta">'+records(k).length+' registros</p><div class="record-bottom export-actions">'+['CSV','Excel','PDF'].map(f=>btn(f,'export','card-link','data-kind="'+k+'" data-value="'+f+'"')).join('')+'</div></div></article>').join('')+'</div>';
}
function exportReport(k,format){
 const list=records(k),data=[['Título','Situação','Departamento','Data','Descrição'],...list.map(r=>[r.title,r.status,r.department,r.date,r.description])];
 if(format==='PDF'){
  const w=window.open('','_blank');if(!w){toast('Permita a abertura da janela de impressão.');return}
  w.document.write('<!doctype html><meta charset="utf-8"><title>Relatório Diapasão</title><h1>Diapasão · '+esc(modules[k][0])+'</h1>'+list.map(r=>'<section style="border-bottom:1px solid #ccc;padding:12px"><h2>'+esc(r.title)+'</h2><p>'+esc(r.status)+' · '+esc(r.department)+' · '+formatDate(r.date)+'</p><p>'+esc(r.description)+'</p></section>').join('')+'<p>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</p>');w.document.close();w.print();return;
 }
 const csv=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const xml=v=>esc(v).replace(/&#39;/g,'&apos;');
 const content=format==='CSV'?'\ufeff'+data.map(row=>row.map(csv).join(';')).join('\r\n'):'<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Relatório"><Table>'+data.map(row=>'<Row>'+row.map(v=>'<Cell><Data ss:Type="String">'+xml(v)+'</Data></Cell>').join('')+'</Row>').join('')+'</Table></Worksheet></Workbook>';
 const blob=new Blob([content],{type:format==='CSV'?'text/csv;charset=utf-8':'application/vnd.ms-excel'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=k+'.'+(format==='CSV'?'csv':'xls');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function careers(){
 state.career=true;
 const jobs=state.session?records('vaga').filter(r=>r.status==='Aberta'):[
 {id:'public-1',title:'Desenvolvedor Full Stack',department:'Tecnologia',mode:'Remoto',location:'São Paulo',description:'Desenvolvimento de aplicações e APIs.'},
 {id:'public-2',title:'Analista de Pessoas',department:'Pessoas e Cultura',mode:'Híbrido',location:'São Paulo',description:'Acompanhamento de jornadas e desenvolvimento.'},
 {id:'public-3',title:'Especialista de Dados',department:'Financeiro',mode:'Remoto',location:'São Paulo',description:'Análise de dados e inteligência gerencial.'},
 {id:'public-4',title:'Coordenador de Operações',department:'Comercial',mode:'Híbrido',location:'São Paulo',description:'Coordenação de processos internos.'}];
 app.innerHTML='<header class="site-head"><nav class="site-nav wrap">'+brand()+'<div class="head-actions">'+btn('Início','home','btn secondary')+btn(state.session?'Painel':'Área do candidato','career-login','btn')+'</div></nav></header>'+
 '<main class="wrap"><section class="career-hero"><span class="eyebrow">Portal de carreiras</span><h1>Encontre sua próxima oportunidade</h1><p class="muted">Conheça as vagas abertas e acompanhe sua candidatura.</p></section><div class="toolbar"><input id="career-filter" placeholder="Buscar por vaga ou departamento"><select id="career-mode" aria-label="Modalidade"><option value="">Todas as modalidades</option><option>Remoto</option><option>Híbrido</option><option>Presencial</option></select></div><div id="career-jobs" class="cards">'+jobs.map(j=>'<article class="record-card refined-card kind-vaga" data-job-search="'+esc([j.title,j.department,j.mode].join(' ').toLowerCase())+'" data-mode="'+esc(j.mode)+'">'+recordVisual({...j,kind:'vaga'})+'<div class="record-body"><h3>'+esc(j.title)+'</h3><p class="record-meta">'+esc(j.department)+' · '+esc(j.location)+'</p><div class="record-bottom">'+tag(j.mode)+btn('Ver oportunidade','career-job','card-link','data-id="'+esc(j.id)+'"')+'</div></div></article>').join('')+'</div></main>'+footer();
}
async function switchSession(payload){
 try{const result=await api('switch',payload);setToken(result.token);await refresh();state.page='overview';state.chat=[];state.filter='';location.hash='painel/overview';close();renderShell()}catch(e){toast(e.message)}
}
async function afterChange(){await refresh();close();renderShell()}
async function decide(id,action,extra={}){
 try{const result=await api('action',{id,action,...extra});await afterChange();toast(result.message||'Operação registrada.')}catch(e){toast(e.message)}
}
function searchDialog(){
 dialog('Pesquisa global','<input id="global-search" placeholder="Buscar pessoas, vagas, tarefas…" aria-label="Pesquisar"><div id="search-results" class="chat"></div>');
 $('#global-search').addEventListener('input',e=>{const q=e.target.value.toLowerCase().trim();$('#search-results').innerHTML=q?state.records.filter(r=>[r.title,r.kind,r.department,r.description].join(' ').toLowerCase().includes(q)).slice(0,20).map(r=>'<div class="activity"><div class="text"><b>'+esc(r.title)+'</b><small>'+esc(modules[r.kind]?.[0])+'</small></div>'+btn('Ver','detail','btn secondary small','data-id="'+esc(r.id)+'"')+'</div>').join(''):''});
}
function profileDialog(){
 if(state.session.mode==='production')return dialog('Sua conta','<p>'+esc(state.session.role)+'</p><form id="password-form"><div class="form-grid">'+field('Senha atual','current','','password')+field('Nova senha','next','','password')+'</div><p class="hint">A nova senha deve ter pelo menos 12 caracteres.</p><div class="dialog-actions"><button class="btn">Alterar senha</button></div></form>');
 dialog('Trocar perfil','<p class="hint">A troca mantém os dados deste espaço.</p><form id="switch-form"><div class="field"><label for="switch-role">Perfil</label><select id="switch-role" name="role">'+roles.map(r=>'<option '+(r===state.session.role?'selected':'')+'>'+esc(r)+'</option>').join('')+'</select></div><div class="dialog-actions"><button class="btn">Trocar perfil</button></div></form>');
}
function applyDialog(job){
 dialog('Candidatura · '+job.title,'<form id="apply-form" data-job="'+esc(job.id)+'"><div class="form-grid">'+field('Nome profissional','title')+field('Contato','location')+field('Experiências, formação e competências','description','','textarea')+'</div><div class="field"><label for="cv">Currículo PDF ou DOCX</label><input id="cv" type="file" accept=".pdf,.docx"></div><p id="cv-status" class="hint">O texto será extraído no navegador para revisão.</p><div class="dialog-actions"><button class="btn">Enviar candidatura</button></div></form>');
 $('#cv').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;const out=$('#cv-status');out.textContent='Lendo currículo…';
  try{if(file.size>4*1024*1024)throw Error('Arquivo maior que 4 MB.');let text=await extractCV(file);if(!text.trim())throw Error('Documento sem texto legível. Informe os dados manualmente.');$('#f-description').value=text.slice(0,4000);out.textContent='Texto extraído. Revise antes de enviar.'}catch(err){out.textContent=err.message}
 });
}
async function extractCV(file){
 const buf=await file.arrayBuffer();
 if(/\.pdf$/i.test(file.name)){
  const pdf=await import('/assets/pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc='/assets/pdf.worker.min.mjs';
  const doc=await pdf.getDocument({data:buf,useSystemFonts:true}).promise;let out='';
  for(let i=1;i<=Math.min(doc.numPages,20);i++){let p=await doc.getPage(i),c=await p.getTextContent();out+=c.items.map(x=>x.str||'').join(' ')+'\n'}
  return out;
 }
 if(/\.docx$/i.test(file.name)){
  if(!window.mammoth)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/assets/mammoth.browser.min.js';s.onload=resolve;s.onerror=reject;document.head.append(s)});
  return (await window.mammoth.extractRawText({arrayBuffer:buf})).value;
 }
 throw Error('Formato não suportado.');
}
async function sendAssistant(message,channel='Assistente'){
 const res=await api('assistant',{message,channel});state.chat.push({mine:true,text:message},{text:res.answer,sources:res.sources,suggestion:res.id});if(res.id)state.records=(await api('records')).records;renderContent();
 const chat=$('#chat');if(chat)chat.scrollTop=chat.scrollHeight;
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-action]');if(!el)return;
 const a=el.dataset.action,id=el.dataset.id,v=el.dataset.value,k=el.dataset.kind;
 try{
  if(a==='close')return close();
  if(a==='login')return login();
  if(a==='open-role')return login(v);
  if(a==='case-tab')return renderCase(Number(v));
  if(a==='select-role'){
   $('#login-form input[name=role]').value=v;
   $('#login-email').value=demoEmails[roles.indexOf(v)];$('#login-password').value=demoPassword;
   modal.querySelectorAll('.role-option').forEach(b=>{const selected=b===el;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))});
   return;
  }
  if(a==='home'){state.career=false;location.hash='';return landing()}
  if(a==='careers'){location.hash='carreiras';return careers()}
  if(a==='career-login'){if(state.session){state.career=false;return setPage('overview')}return login('Candidato')}
  if(a==='career-job'){
   if(!state.session){state.pendingJob=['Desenvolvedor Full Stack','Analista de Pessoas','Especialista de Dados','Coordenador de Operações'][Number(id.split('-').pop())-1];return login('Candidato')}
   const job=state.records.find(r=>r.id===id);return job?dialog(job.title,tag(job.mode)+'<p class="hint">'+esc(job.description)+'</p>'+btn('Candidatar-se','apply','btn','data-id="'+esc(id)+'"')):toast('Vaga indisponível.');
  }
  if(a==='apply'){if(state.session.role!=='Candidato')return profileDialog();const r=state.records.find(x=>x.id===id);return applyDialog(r)}
  if(a==='navigate')return setPage(el.dataset.page);
  if(a==='menu')return $('#sidebar').classList.toggle('open');
  if(a==='search')return searchDialog();
  if(a==='notifications')return setPage('notificacao');
  if(a==='profile')return profileDialog();
  if(a==='account-toggle'){await api('accounts/'+id,{enabled:v==='1'},'PATCH');renderContent();return toast('Acesso atualizado.')}
  if(a==='account-create')return dialog('Novo usuário','<form id="account-form"><div class="form-grid">'+field('E-mail','email','','email')+field('Senha inicial','password','','password')+field('Perfil','role',roles[1],'select',roles.filter(r=>r!=='Administrador da plataforma'||state.session.role==='Administrador da plataforma'))+field('Departamento','department')+'</div><p class="hint">Use uma senha de pelo menos 12 caracteres.</p><div class="dialog-actions"><button class="btn">Criar acesso</button></div></form>');
  if(a==='company-create')return dialog('Nova empresa','<form id="company-form">'+field('Nome da empresa','name')+field('Segmento','segment')+'<div class="dialog-actions"><button class="btn">Criar empresa</button></div></form>');
  if(a==='company-open')return await switchSession({company:id});
  if(a==='logout'){stopVoice();await api('logout',{});setToken('');state={session:null,records:[],page:'overview',view:'cards',filter:'',chat:[],channel:'Slack',month:new Date()};location.hash='';return landing()}
  if(a==='detail')return detail(id);
  if(a==='download-file'){
   const res=await fetch('/api/file/'+encodeURIComponent(id),{headers:accessToken?{'X-Diapasao-Session':accessToken}:{}});
   if(!res.ok)throw Error('Não foi possível baixar o arquivo.');
   const blob=await res.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download=state.records.find(r=>r.id===id)?.fileName||'documento';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
  }
  if(a==='create')return editForm(k);
  if(a==='suggest-job'){
   const title=$('#f-title').value.trim()||'a posição disponível',dep=$('#f-department').value.trim()||'a equipe',req=$('#f-requirements').value.trim();
   $('#f-description').value='Buscamos uma pessoa para '+title+', que atuará junto a '+dep+'. '+(req?'Conhecimentos desejados para a função incluem '+req+'. ':'')+'A pessoa colaborará com a equipe na execução e melhoria das atividades da área.';
   return toast('Rascunho preparado. Revise o texto antes de salvar.');
  }
  if(a==='upload-doc')return dialog('Enviar documento','<form id="upload-form"><div class="field"><label for="doc-file">Arquivo PDF ou DOCX</label><input id="doc-file" name="file" type="file" accept=".pdf,.docx" required></div><div class="dialog-actions"><button class="btn">Enviar arquivo</button></div></form>');
  if(a==='edit'){const r=state.records.find(x=>x.id===id);return editForm(r.kind,r)}
  if(a==='view'){state.view=el.dataset.view;state.showEmpty=false;return renderContent()}
  if(a==='toggle-empty'){state.showEmpty=!state.showEmpty;return renderContent()}
  if(a==='month-prev'||a==='month-next'){state.month=new Date(state.month.getFullYear(),state.month.getMonth()+(a==='month-next'?1:-1),1);return renderContent()}
  if(a==='decision')return await decide(id,v);
  if(a==='review'){
   const r=state.records.find(x=>x.id===id);return dialog('Revisar sugestão','<form id="review-form" data-id="'+esc(id)+'">'+field('Título da ação','title',r.proposedTitle||r.original||r.title)+field('Prazo','date',today(),'date')+'<div class="dialog-actions"><button class="btn">Aprovar ação revisada</button></div></form>');
  }
  if(a==='auto'){
   if(v==='Duplicar'){const r=state.records.find(x=>x.id===id);return editForm('automacao',{}, {...r,title:r.title+' (cópia)',status:'Inativa'})}
   return await decide(id,v);
  }
  if(a==='from-app'){
   const r=state.records.find(x=>x.id===id);return editForm(v,{}, {title:(v==='proposta'?'Proposta para ':'Entrevista com ')+r.title,description:'Processo de '+r.title,owner:r.owner,source:r.id,department:r.department});
  }
  if(a==='offboard')return dialog('Solicitar desligamento','<p>O encerramento revogará as sessões vinculadas após a aprovação.</p><form id="offboard-form" data-id="'+esc(id)+'">'+field('Responsável pela transferência','manager','Marina Costa')+'<div class="dialog-actions"><button class="btn">Registrar solicitação</button></div></form>');
  if(a==='quick')return await sendAssistant(v);
  if(a==='speak')return speakPortuguese(state.chat[Number(v)]?.text||'');
  if(a==='voice-input')return startVoiceInput();
  if(a==='channel'){state.channel=v;return renderContent()}
  if(a==='export')return exportReport(k,v);
  if(a==='print'){window.print();return}
 }catch(err){toast(err.message)}
});
document.addEventListener('input',e=>{
 if(e.target.id==='filter'){state.filter=e.target.value;const view=$('#records-view');if(view)view.innerHTML=recordsView(state.page)}
 if(['career-filter','career-mode'].includes(e.target.id))filterCareers();
});
document.addEventListener('change',e=>{if(e.target.id==='unit-filter')$('#records-view').innerHTML=recordsView(state.page);if(e.target.id==='career-mode')filterCareers()});
function filterCareers(){const q=($('#career-filter')?.value||'').toLowerCase(),mode=$('#career-mode')?.value;document.querySelectorAll('[data-job-search]').forEach(el=>el.classList.toggle('hidden',!(el.dataset.jobSearch.includes(q)&&(!mode||el.dataset.mode===mode))))}
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.id)return;e.preventDefault();const submit=f.querySelector('button[type=submit],button:not([type])');if(submit)submit.disabled=true;
 try{
  const data=Object.fromEntries(new FormData(f));
  if(f.id==='company-form'){await api('company',data);await refresh();close();renderShell();toast('Empresa criada.');}
  else if(f.id==='login-form'){
   const formError=$('#login-error');if(formError)formError.hidden=true;
   f.setAttribute('aria-busy','true');f.querySelectorAll('.role-option').forEach(b=>b.disabled=true);
   submit.textContent='Abrindo ambiente…';const result=await api('login',{email:data.email,password:data.password});setToken(result.token);state.session=result.session;state.records=result.records;state.page=result.session.role==='Candidato'?'vaga':'overview';state.view='cards';state.career=false;close();location.hash='painel/'+state.page;renderShell();
   if(result.session.role==='Candidato'&&state.pendingJob!==undefined){let job=records('vaga').find(r=>r.title===state.pendingJob);delete state.pendingJob;if(job)applyDialog(job)}
  }else if(f.id==='switch-form')await switchSession(data);
  else if(f.id==='account-form'){await api('accounts',data);close();toast('Acesso criado.');}
  else if(f.id==='password-form'){await api('password',data);close();toast('Senha alterada.');}
  else if(f.id==='record-form'){
   const id=f.dataset.id,k=f.dataset.kind;
   if(k==='onboarding'&&typeof data.checklist==='string')data.checklist=data.checklist.split('\n').map(x=>x.trim()).filter(Boolean);
   if(k==='automacao'&&!id)data.status='Inativa';
   if(k==='proposta'&&!id)data.status='Enviada';
   if(id)await api('records/'+id,{version:Number(f.dataset.version),data},'PATCH');else await api('records',{kind:k,data});
   await afterChange();toast('Registro salvo.');
  }else if(f.id==='upload-form'){await api('upload',new FormData(f));await afterChange();toast('Documento enviado para revisão.');}
  else if(f.id==='chat-form')await sendAssistant(data.message);
  else if(f.id==='message-form'){
   const message=data.message.trim();if(!message)return;
   await api('records',{kind:'mensagem',data:{title:state.session.role,description:message,channel:state.channel,status:'Enviada'}});
   if(/cri|preciso|agend|tarefa|prepare/i.test(message))await api('assistant',{message,channel:state.channel});
   await refresh();renderContent();toast('Mensagem registrada.');
  }else if(f.id==='apply-form'){
   data.job=f.dataset.job;const file=$('#cv').files[0];if(file){const fd=new FormData();fd.append('file',file);const uploaded=await api('upload',fd);data.source=uploaded.id}
   await api('records',{kind:'candidatura',data});await afterChange();toast('Candidatura enviada.');setPage('candidatura');
  }else if(f.id==='review-form')await decide(f.dataset.id,'Aprovar',data);
  else if(f.id==='offboard-form'){await api('action',{id:f.dataset.id,action:'Solicitar desligamento',...data});await afterChange();toast('Solicitação registrada.')}
 }catch(err){if(f.id==='login-form'&&$('#login-error')){const msg=$('#login-error');msg.hidden=false;msg.textContent=err.message}else toast(err.message)}finally{if(submit){submit.disabled=false;if(f.id==='login-form'&&submit.isConnected){submit.innerHTML='Acessar ambiente '+icon('arrow');f.removeAttribute('aria-busy');f.querySelectorAll('.role-option').forEach(b=>b.disabled=false)}}}
});
// Recover a transient asset failure without leaving an empty image tile.
document.addEventListener('error',e=>{
 const img=e.target;if(!(img instanceof HTMLImageElement)||!img.closest('.record-photo,.editorial-image,.landing-photo,.journey-photo'))return;
 if(!img.dataset.retry){img.dataset.retry='1';const url=new URL(img.src);url.searchParams.set('retry',String(Date.now()));img.src=url.href}
 else{
  const parent=img.parentElement;
  if(parent.classList.contains('record-avatar')){parent.classList.add('avatar-fallback');parent.textContent='';parent.setAttribute('aria-hidden','true')}
  else if(parent.classList.contains('record-photo'))parent.remove();
  else{img.style.visibility='hidden';parent.classList.add('image-unavailable')}
 }
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();$('#sidebar')?.classList.remove('open')}});
document.addEventListener('click',e=>{if(e.target.classList.contains('overlay'))close()});
window.addEventListener('pagehide',stopVoice);
window.addEventListener('hashchange',()=>{
 const h=location.hash.slice(1);
 if(h==='carreiras'){careers();return}
 if(h.startsWith('painel/')&&state.session){const p=h.slice(7);if(p==='overview'||(p==='empresas'&&state.session.role==='Administrador da plataforma')||(p==='usuarios'&&state.session.mode==='production'&&['Administrador da plataforma','Administrador da empresa'].includes(state.session.role))||allowed(p)){state.page=p;renderShell()}return}
 if(!h&&state.career)landing();
});
(async()=>{
 const h=location.hash.slice(1);
 if(h==='carreiras'){careers();return}
 if(!h.startsWith('painel/')){landing();return}
 try{await refresh();const p=h.slice(7);state.page=p==='overview'||allowed(p)?p:'overview';renderShell()}
 catch{state.session=null;landing();login()}
})();
