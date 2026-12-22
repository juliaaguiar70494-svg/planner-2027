(()=>{
const R=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),num=s=>{s=String(s).trim();return Number(s.includes(',')?s.replace(/\./g,'').replace(',','.'):s)||0};
const mudar=(k,f)=>{const d=ler(k);f(d);gravar(k,d);desenhar()};
const linha=(cs,ao,rot)=>{const ins=cs.map(([ph,t])=>el('input',{placeholder:ph,ariaLabel:ph,type:t||'text',enterKeyHint:'done'})),
 ok=()=>{if(!ins[ins.length-1].value.trim()&&!ins[0].value.trim())return;ao(ins.map(i=>i.value.trim()))};ins.forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')ok()});
 return el('div',{className:'add'},...ins,el('button',{textContent:'+',ariaLabel:rot,onclick:ok}))};
async function foto(arq,lado,q){const b=await createImageBitmap(arq),e=Math.min(1,lado/Math.max(b.width,b.height)),c=el('canvas',{width:Math.round(b.width*e),height:Math.round(b.height*e)});c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
const sel=(fn,mult)=>el('input',{type:'file',accept:'image/*',multiple:!!mult,hidden:true,onchange:e=>fn([...e.target.files])});

// Perfil
V['Perfil']=()=>{const f=ler('foto').img,pick=sel(async([a])=>{if(a)mudar('foto',d=>{});const img=await foto(a,320,.8);mudar('foto',d=>d.img=img)});
 return[el('h1',{textContent:'Este planner pertence a'}),
  card('',el('button',{className:'redonda',ariaLabel:'colocar ou trocar a foto',onclick:()=>pick.click()},f?el('img',{src:f,alt:'sua foto'}):el('span',{textContent:'foto'})),pick,
   Object.assign(campo('input','geral','nome','seu nome'),{className:'script nome'})),
  card('Código de acesso',el('div',{className:'add'},el('button',{textContent:'criar ou trocar código',onclick:()=>cod.travar(true)}),el('button',{textContent:'travar agora',onclick:()=>{localStorage.removeItem('turno');cod.checar()}}))),
  el('button',{className:'leve',textContent:'Sair desta conta',onclick:()=>{['sessao','cod','turno'].forEach(k=>localStorage.removeItem(k));location.reload()}})]};

// Metas
V['Metas']=()=>{const m=ler('geral').metas||[],ok=m.filter(x=>x.ok).length,salva=f=>mudar('geral',d=>f(d.metas||=[]));
 const op=[['cumpri','Cumpri'],['quase','Quase'],['2028','Fica p/ 2028']];
 return[el('h1',{textContent:'Metas de 2027'}),
  card(`${ok} de ${m.length} cumpridas`,...m.map(x=>el('div',{className:'item'+(x.ok?' feito':'')},el('input',{type:'checkbox',checked:x.ok,ariaLabel:'meta cumprida',onchange:()=>salva(l=>l.find(y=>y.id===x.id).ok=!x.ok)}),el('span',{textContent:x.q}),apagarBtn(()=>salva(l=>l.splice(l.findIndex(y=>y.id===x.id),1))))),linha([['nova meta']],([q])=>salva(l=>l.push({id:id(),q,ok:false})),'adicionar meta')),
  card('Revendo minhas metas',...(m.length?m.map(x=>el('div',{},el('p',{textContent:x.q}),el('div',{className:'add'},...op.map(([v,t])=>el('button',{textContent:t,className:x.rev===v?'on':'',onclick:()=>salva(l=>{const y=l.find(z=>z.id===x.id);y.rev=y.rev===v?'':v})}))))):[el('p',{textContent:'Adicione metas acima.'})]))]};

// Vision board
V['Vision board']=()=>{const ids=ler('geral').vis||[],pick=sel(async fs=>{const novos=[];for(const a of fs){const i=id();gravar('vis-'+i,{img:await foto(a,900,.7),leg:''});novos.push(i)}mudar('geral',d=>(d.vis||=[]).push(...novos))},true);
 return[el('h1',{textContent:'Vision board'}),el('button',{textContent:'+ adicionar fotos',onclick:()=>pick.click()}),pick,
  el('div',{className:'vis'},...ids.map(i=>{const d=ler('vis-'+i);return el('figure',{className:'card'},el('img',{src:d.img,alt:d.leg||'foto do vision board'}),campo('input','vis-'+i,'leg','legenda'),apagarBtn(()=>mudar('geral',g=>g.vis=g.vis.filter(x=>x!==i))))}))]};

// Financeiro
const GR=[['ent','Entradas','#7d8a55'],['fix','Fixos','#713448'],['var','Variáveis','#b0647a'],['gua','Guardado','#4f807a']];
const fin=d=>({ent:[],fix:[],var:[],gua:[],...ler(mk(d)).fin});
const soma_=(f,g)=>f[g].reduce((s,x)=>s+x.v,0),sobra=d=>{const f=fin(d);return soma_(f,'ent')-soma_(f,'fix')-soma_(f,'var')-soma_(f,'gua')};
function tabela(f,p){
 const val=g=>{const s=(x,k)=>x[k].reduce((t,y)=>t+y.v,0),fp=s(g,'fix')-g.fix.filter(y=>!y.pago).reduce((t,y)=>t+y.v,0);
  return{ent:s(g,'ent'),fix:s(g,'fix'),pg:fp,ap:s(g,'fix')-fp,var:s(g,'var'),sai:s(g,'fix')+s(g,'var'),gua:s(g,'gua'),sob:s(g,'ent')-s(g,'fix')-s(g,'var')-s(g,'gua')}},a=val(f),b=val(p);
 const L=[['Entradas','ent',1,'#7d8a55'],['Fixos','fix',0,'#713448'],['↳ pagos','pg',0,'',1],['↳ a pagar','ap',0,'',1],['Variáveis','var',0,'#b0647a'],['Total de saídas','sai',0,'','','tot'],['Guardado','gua',1,'#4f807a'],['Sobrou','sob',1,'','','tot']];
 const pc=(v,k)=>k==='ent'||!a.ent?'—':Math.round(100*v/a.ent)+'%',sg=n=>(n>0?'+':n<0?'−':'')+R(Math.abs(n));
 const tr=([t,k,bom,cor,sub,tot])=>{const d=a[k]-b[k],r=el('tr',{className:(sub?'sub ':'')+(tot||'')},el('th',{textContent:t}),el('td',{textContent:R(a[k])}),el('td',{textContent:pc(a[k],k)}),el('td',{textContent:R(b[k])}),el('td',{textContent:d?sg(d):'—',className:d?((d>0)===!!bom?'pos':'neg'):''}));if(cor)r.firstChild.style.borderLeft='4px solid '+cor;return r};
 return el('section',{className:'card'},el('h2',{textContent:'Resumo mensal completo'}),el('div',{className:'quadro'},el('table',{className:'tf'},el('thead',{},el('tr',{},...['','Este mês','% das entradas','Mês anterior','Diferença'].map(t=>el('th',{textContent:t})))),el('tbody',{},...L.map(tr)))))}
const fab=()=>{const b=el('button',{className:'fab',ariaLabel:'lançar gasto rápido',onclick:gasto});b.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';return b};
function gasto(){
 const iso=x=>`${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`;let g='var';
 const dl=el('dialog'),v=el('input',{inputMode:'decimal',placeholder:'valor R$',ariaLabel:'valor'}),q=el('input',{placeholder:'descrição',ariaLabel:'descrição'}),dt=el('input',{type:'date',value:iso(new Date()),ariaLabel:'data'});
 const tp=[['var','Gasto'],['fix','Fixo'],['ent','Entrada'],['gua','Guardado']],bs=tp.map(([k,t])=>el('button',{type:'button',textContent:t,className:k===g?'on':'',onclick:()=>{g=k;bs.forEach((b,i)=>b.className=tp[i][0]===g?'on':'')}}));
 const salvar=()=>{const val=num(v.value);if(!(val>0)||!dt.value)return;const dd=new Date(dt.value+'T12:00');mudar(mk(dd),m=>{(m.fin=fin(dd))[g].push({id:id(),d:dd.getDate(),q:q.value.trim()||tp.find(x=>x[0]===g)[1].toLowerCase(),v:val,pago:false})});data=dd;dl.close()};
 [v,q].forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')salvar()});
 dl.append(el('h2',{textContent:'Lançar rápido'}),el('div',{className:'areas'},...bs),el('label',{},'Valor',v),el('label',{},'Descrição',q),el('label',{},'Data',dt),el('div',{className:'acoes'},el('button',{textContent:'cancelar',onclick:()=>dl.close()}),el('button',{className:'on',textContent:'salvar',onclick:salvar})));
 dl.onclose=()=>dl.remove();document.body.append(dl);dl.showModal();v.focus()}
V['Financeiro']=()=>{const f=fin(data),k=mk(data),salva=(g,fn)=>mudar(k,m=>fn((m.fin=fin(data))[g])),ent=soma_(f,'ent'),sob=sobra(data),ant=sobra(new Date(data.getFullYear(),data.getMonth()-1,1)),dif=sob-ant;
 const barra=el('div',{className:'dist'}),parte=(v,c)=>{const i=el('i');i.style.cssText=`flex:${Math.max(v,0)};background:${c}`;barra.append(i)};
 if(ent>0){parte(soma_(f,'fix'),GR[1][2]);parte(soma_(f,'var'),GR[2][2]);parte(soma_(f,'gua'),GR[3][2]);parte(sob,'#E6EBCF')}
 return[topo('Financeiro · '+MESES[data.getMonth()]+' '+data.getFullYear(),p=>new Date(data.getFullYear(),data.getMonth()+p,1)),
  card('Resumo',el('h1',{textContent:R(sob)}),el('small',{textContent:'sobrou neste mês'}),barra,el('small',{textContent:`${dif>=0?'+':'−'}${R(Math.abs(dif))} em relação ao mês anterior (${R(ant)})`})),
  tabela(f,fin(new Date(data.getFullYear(),data.getMonth()-1,1))),
  el('div',{className:'cols'},...GR.map(([g,t,c])=>{const h=card(t+' · '+R(soma_(f,g)),...f[g].sort((a,b)=>a.d-b.d).map(x=>el('div',{className:'item'+(x.pago?' feito':'')},...(g==='fix'?[el('input',{type:'checkbox',checked:x.pago,ariaLabel:'pago',onchange:()=>salva(g,l=>l.find(y=>y.id===x.id).pago=!x.pago)})]:[]),el('span',{textContent:`${x.d?pad(x.d)+' · ':''}${x.q}`}),el('b',{textContent:R(x.v)}),apagarBtn(()=>salva(g,l=>l.splice(l.findIndex(y=>y.id===x.id),1))))),
   linha([['dia','number'],['descrição'],['R$','text']],([d,q,v])=>salva(g,l=>l.push({id:id(),d:+d||0,q,v:num(v),pago:false})),'adicionar em '+t));h.firstChild.style.color=c;return h})),fab()]};

// Leituras
V['Leituras']=()=>{const k=mk(data),l=ler(k).liv||[],salva=f=>mudar(k,m=>f(m.liv||=[]));
 return[topo('Leituras · '+MESES[data.getMonth()]+' '+data.getFullYear(),p=>new Date(data.getFullYear(),data.getMonth()+p,1)),
  card(`${l.length} ${l.length===1?'livro':'livros'} · ${l.reduce((s,x)=>s+x.p,0)} páginas`,...l.map(x=>el('div',{className:'item'},el('span',{textContent:`${x.t} — ${x.a} · ${x.p} p.`}),...[1,2,3,4,5].map(n=>el('button',{className:'estr',textContent:n<=x.e?'★':'☆',ariaLabel:n+' estrelas',onclick:()=>salva(a=>a.find(y=>y.id===x.id).e=x.e===n?0:n)})),apagarBtn(()=>salva(a=>a.splice(a.findIndex(y=>y.id===x.id),1))))),
   linha([['livro'],['autor(a)'],['páginas','number']],([t,a,p])=>salva(r=>r.push({id:id(),t,a,p:+p||0,e:0})),'adicionar livro')),
  card('Trecho favorito do mês',Object.assign(campo('textarea',k,'trecho','escreva o trecho'),{className:'trecho'}))]};
window.H={mudar,linha,R,num};
})();
