// Emit a one-time SQL bootstrap. Supply secrets through the environment.
import {randomUUID} from 'node:crypto';
import {passwordHash} from '../worker/auth.js';
const email=(process.env.BOOTSTRAP_EMAIL||'').trim().toLowerCase();
const password=process.env.BOOTSTRAP_PASSWORD||'';
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<16||password.length>256){
 console.error('Defina BOOTSTRAP_EMAIL e BOOTSTRAP_PASSWORD (16 a 256 caracteres).');process.exit(1);
}
const workspace=randomUUID(),company=randomUUID(),account=randomUUID();
const quote=s=>"'"+String(s).replaceAll("'","''")+"'";
const encoded=await passwordHash(password);
console.log([
 "INSERT INTO workspaces(id,created_at,mode) VALUES ("+[workspace,new Date().toISOString(),'production'].map(quote).join(',')+");",
 "INSERT INTO companies(id,workspace_id,name,segment) VALUES ("+[company,workspace,'LMX Soluções Digitais','Serviços'].map(quote).join(',')+");",
 "INSERT INTO accounts(id,workspace_id,email,password_hash,role,actor) VALUES ("+[account,workspace,email,encoded,'Administrador da plataforma',account].map(quote).join(',')+");",
 "INSERT INTO account_companies(account_id,company_id) VALUES ("+[account,company].map(quote).join(',')+");"
].join('\n'));
