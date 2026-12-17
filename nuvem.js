(()=>{
const URL_='https://uqlwkhtpmugmuzvdtlep.supabase.co',CHAVE='sb_publishable_SfX8PAWhyLMbUx3aoDSrpA_3gZzRJz1';
const pega=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},poe=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let sessao=pega('sessao'),rodando=null,timer;
const api=(cam,op={},token)=>fetch(URL_+cam,{...op,headers:{apikey:CHAVE,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...op.headers}});
const guardar=s=>{sessao={t:s.access_token,r:s.refresh_token,fim:Date.now()+s.expires_in*1000,uid:s.user.id};poe('sessao',sessao)};
const status=t=>{aviso=t;const e=$('#status');if(e)e.textContent=t};
async function token(){
 if(Date.now()>sessao.fim-60000){
  const r=await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:sessao.r})});
  if(r.status===400){sessao=null;localStorage.removeItem('sessao');login();throw 0}
  if(!r.ok)throw 0;guardar(await r.json())}
 return sessao.t}
// junta sem perder o que o outro aparelho fez
function junta(n,l){
 if(Array.isArray(n)&&Array.isArray(l)){const m=new Map([...n,...l].map(x=>[x?.id||JSON.stringify(x),x]));return[...m.values()]}
 if(n&&l&&typeof n==='object'&&typeof l==='object'){const o={...n};for(const k in l)o[k]=k in n?junta(n[k],l[k]):l[k];return o}
 return l}
// base = versão que existia antes da primeira mudança ainda não enviada
window.mudou=(k,base)=>{if(!sessao)return;const p=pega('pend')||{};if(!(k in p))p[k]=base;poe('pend',p);clearTimeout(timer);timer=setTimeout(sincronizar,500)};
async function rodar(){
 const t=await token(),r=await api('/rest/v1/planner_docs?select=key,data',{},t);if(!r.ok)throw 0;
 const nuvem=Object.fromEntries((await r.json()).map(x=>[x.key,x.data])),p=pega('pend')||{};
 let mudouTela=false;const enviar={};
 for(const k in nuvem){const l=pega('planner:'+k),n=nuvem[k];
  if(k in p&&l){ if(n._t!==p[k]&&n._t!==l._t){const j=junta(n,l);j._t=Date.now();poe('planner:'+k,j);mudouTela=true} }
  else if(!l||n._t>l._t){poe('planner:'+k,n);mudouTela=true}}
 for(let i=0;i<localStorage.length;i++){const c=localStorage.key(i);if(!c.startsWith('planner:'))continue;const k=c.slice(8);if(k in p||!nuvem[k])enviar[k]=pega(c)}
 const linhas=Object.entries(enviar).map(([key,data])=>({user_id:sessao.uid,key,data,updated_at:new Date().toISOString()}));
 if(linhas.length){const s=await api('/rest/v1/planner_docs?on_conflict=user_id,key',{method:'POST',keepalive:JSON.stringify(linhas).length<60000,headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify(linhas)},t);if(!s.ok)throw 0}
 const agora=pega('pend')||{};let resta=false;
 for(const k in agora){const l=pega('planner:'+k);if(enviar[k]&&l?._t===enviar[k]._t)delete agora[k];else{if(enviar[k])agora[k]=enviar[k]._t;resta=true}}
 poe('pend',agora);if(resta){clearTimeout(timer);timer=setTimeout(sincronizar,500)}
 if(mudouTela&&!$('#dlg').open&&!document.activeElement.matches('input,select,textarea'))desenhar();
 status('Tudo salvo. Abre igual no celular e no computador.')}
function sincronizar(){
 if(!sessao)return Promise.resolve();
 return rodando||=rodar().catch(()=>status('Não salvou na nuvem agora; ficou guardado neste aparelho.')).finally(()=>rodando=null)}
function login(rec){
 $('#login')?.remove();
 const mail=el('input',{type:'email',placeholder:'e-mail',ariaLabel:'e-mail',autocomplete:'username'}),senha=el('input',{type:'password',placeholder:rec?'nova senha':'senha',ariaLabel:'senha'}),msg=el('p',{role:'status'});
 const entrar=el('button',{className:'on',textContent:rec?'salvar nova senha':'entrar',onclick:async()=>{
  msg.textContent='um instante…';
  try{
   if(rec){const r=await api('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:senha.value})},rec);msg.textContent=r.ok?'Senha trocada ♥':'Não foi possível trocar. Peça um novo link.';if(r.ok)setTimeout(()=>login(),1500);return}
   const r=await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:mail.value.trim(),password:senha.value})});
   if(!r.ok){msg.textContent='E-mail ou senha não conferem.';return}
   guardar(await r.json());window.logou?.();msg.textContent='buscando seus dados…';await sincronizar();tela.remove();desenhar()
  }catch(e){msg.textContent='Sem conexão. Tente de novo.'}}});
 const esqueci=el('button',{textContent:'esqueci a senha',onclick:async()=>{
  if(!mail.value){msg.textContent='Digite seu e-mail primeiro.';return}
  try{const r=await api('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',body:JSON.stringify({email:mail.value.trim()})});msg.textContent=r.ok?'Enviei o link para o seu e-mail ♥':'Não deu agora. Tente mais tarde.'}catch(e){msg.textContent='Sem conexão.'}}});
 senha.onkeydown=e=>{if(e.key==='Enter')entrar.click()};
 const tela=el('div',{id:'login'},el('div',{className:'card'},el('h1',{textContent:'Entrar'}),...(rec?[senha,entrar]:[mail,senha,entrar,esqueci]),msg));
 document.body.append(tela)}
const h=new URLSearchParams(location.hash.slice(1));
window.nuvem={api,token};
if(h.get('type')==='recovery'){history.replaceState(null,'',location.pathname);$('#capa')?.remove();login(h.get('access_token'))}
else if(!sessao)login();else sincronizar();
addEventListener('online',sincronizar);setInterval(sincronizar,120000);
document.addEventListener('visibilitychange',sincronizar);addEventListener('pagehide',sincronizar);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js');
})();
