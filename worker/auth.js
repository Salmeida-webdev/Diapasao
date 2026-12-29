export const DEMO_PASSWORD='Diapasao2026!';
export const DEMO_EMAILS=['plataforma','empresa','rh','recrutador','gestor','colaborador','candidato'].map(x=>x+'@diapasao.demo');
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16)));
async function derive(password,salt){
 let bytes=enc.encode(password);
 for(let i=0;i<3;i++){
  const key=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveBits']);
  bytes=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},key,256);
 }
 return hex(bytes);
}
export async function passwordHash(password){
 const salt=crypto.getRandomValues(new Uint8Array(16));
 return 'pbkdf2x3$'+hex(salt)+'$'+await derive(password,salt);
}
export async function verifyPassword(password,stored){
 if(typeof stored!=='string'||!/^pbkdf2x3\$[a-f0-9]{32}\$[a-f0-9]{64}$/.test(stored))return false;
 const [,salt,expected]=stored.split('$'),actual=await derive(password,unhex(salt));
 let diff=0;for(let i=0;i<actual.length;i++)diff|=actual.charCodeAt(i)^expected.charCodeAt(i);
 return diff===0;
}
