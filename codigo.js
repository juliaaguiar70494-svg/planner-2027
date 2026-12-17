(()=>{
const pega=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},poe=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const turno=()=>{const d=new Date(),h=d.getHours();return d.toDateString()+(h<12?'m':h<18?'t':'n')};
const liberar=()=>{poe('turno',turno());$('#trava')?.remove()};
async function rpc(nome,corpo={}){const r=await nuvem.api('/rest/v1/rpc/'+nome,{method:'POST',body:JSON.stringify(corpo)},await nuvem.token());if(!r.ok)throw 0;const x=await r.text();return x?JSON.parse(x):null}
async function hash(c,sal){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']);
 return String(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(sal),iterations:100000},k,256)))}
async function lembrar(c){const sal=String(crypto.getRandomValues(new Uint32Array(2)));poe('cod',{sal,h:await hash(c,sal)})}
const email=()=>{localStorage.removeItem('sessao');localStorage.removeItem('cod');location.reload()};
const aviso_=r=>r.ate?'bloqueado · libera às '+new Date(r.ate).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):`código errado · mais ${r.restam} tentativas`;
async function conferir(c){
 const l=pega('cod');
 if(l?.ate>Date.now())return{ate:l.ate};
 if(l?.h&&await hash(c,l.sal)===l.h){ // abre na hora e confirma no servidor por trás
  rpc('conferir_codigo',{c}).then(r=>{if(!r.ok){localStorage.removeItem('cod');localStorage.removeItem('turno');travar()}}).catch(()=>{});return{ok:true}}
 try{const r=await rpc('conferir_codigo',{c});if(r.ok)await lembrar(c);return r}
 catch(e){if(!l?.h)return{msg:'Sem conexão. Tente de novo.'};
  l.erros=(l.erros||0)+1;if(l.erros>=5){l.ate=Date.now()+900000;l.erros=0}poe('cod',l);return{ate:l.ate,restam:5-l.erros}}}
function travar(criar){
 $('#trava')?.remove();
 let digitos='',primeiro='',ocupado=false;
 const titulo=el('p',{textContent:criar?'crie um código de 4 números':'digite seu código'}),msg=el('p',{role:'status'});
 const bolas=el('div',{className:'bolas'},...[0,1,2,3].map(()=>el('i')));
 const pinta=()=>[...bolas.children].forEach((b,i)=>b.className=i<digitos.length?'on':'');
 async function tecla(n){
  if(ocupado)return;if(n==='⌫')digitos=digitos.slice(0,-1);else if(digitos.length<4)digitos+=n;
  pinta();if(digitos.length<4)return;
  const c=digitos;ocupado=true;bolas.classList.add('pisca');let r;
  if(criar){
   if(!primeiro){primeiro=c;titulo.textContent='repita o código';r={}}
   else if(c!==primeiro){primeiro='';titulo.textContent='crie um código de 4 números';r={msg:'Não conferem. Comece de novo.'}}
   else{try{await rpc('definir_codigo',{c});await lembrar(c);r={ok:true}}catch(e){primeiro='';r={msg:'Não deu para salvar agora.'}}}}
  else r=await conferir(c);
  ocupado=false;digitos='';bolas.classList.remove('pisca');pinta();
  if(r.ok)return liberar();
  msg.textContent=r.msg||(r.restam!==undefined||r.ate?aviso_(r):'');
  if(msg.textContent){bolas.classList.add('treme');setTimeout(()=>bolas.classList.remove('treme'),500)}}
 const tela=el('div',{id:'trava'},titulo,bolas,msg,
  el('div',{className:'teclas'},...['1','2','3','4','5','6','7','8','9','','0','⌫'].map(n=>n?el('button',{textContent:n,ariaLabel:n==='⌫'?'apagar':n,onclick:()=>tecla(n)}):el('span'))),
  el('button',{className:'leve',textContent:criar?'agora não':'entrar com e-mail',onclick:criar?liberar:email}));
 tela.onkeydown=e=>{if(/^\d$/.test(e.key))tecla(e.key);if(e.key==='Backspace')tecla('⌫')};
 document.body.append(tela);tela.tabIndex=-1;tela.focus()}
async function checar(){
 if(!pega('sessao')||$('#trava')||$('#login')||pega('turno')===turno())return;
 if(pega('cod')?.h)return travar();
 try{await rpc('tem_codigo')?travar():travar(true)}catch(e){}}
window.logou=()=>{liberar();rpc('tem_codigo').then(t=>{if(!t)travar(true)}).catch(()=>{})};
V['Perfil']=()=>[el('h1',{textContent:'Perfil'}),el('section',{className:'card'},el('h2',{textContent:'Código de acesso'}),el('div',{className:'add'},el('button',{textContent:'criar ou trocar código',onclick:()=>travar(true)}),el('button',{textContent:'travar agora',onclick:()=>{localStorage.removeItem('turno');checar()}}))),el('p',{textContent:'O restante do Perfil chega na etapa 4 ♥'})];
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checar()});
checar();
})();
