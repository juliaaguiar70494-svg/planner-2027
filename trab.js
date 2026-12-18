(()=>{
const {mudar,linha,R,num}=H;
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,hoje=()=>iso(new Date()),BR=s=>s?s.split('-').reverse().join('/'):'';
const EMP={'rural':'Rural Projetos','salão':'Salão Lenny'},CAT=['Administrativo','Financeiro','Marketing'],PRI=['alta','média','baixa'],ST=['pendente','em andamento','concluída'],REC=['','diária','semanal','mensal'];
let emp='rural',filtro='';
window.prazosDe=d=>{const n=(ler('trab').t||[]).filter(x=>x.prazo===iso(d)&&x.st!=='concluída').length;return n?n+(n>1?' prazos':' prazo'):''};
const log=(d,t,e=emp)=>{(d.h||=[]).unshift({id:id(),w:`${BR(hoje())} · ${e}`,t});d.h=d.h.slice(0,40)};
const sel=(op,rot)=>el('select',{ariaLabel:rot},...op.map(o=>el('option',{value:o,textContent:o||'não repete'})));
const proximo=t=>{const b=t.prazo?new Date(t.prazo+'T12:00'):new Date();return iso(t.r==='diária'?new Date(b.getFullYear(),b.getMonth(),b.getDate()+1):t.r==='semanal'?new Date(b.getFullYear(),b.getMonth(),b.getDate()+7):new Date(b.getFullYear(),b.getMonth()+1,b.getDate()))};
function formTarefa(){
 const q=el('input',{placeholder:'título',ariaLabel:'título'}),ds=el('input',{placeholder:'descrição',ariaLabel:'descrição'}),c=sel(CAT,'categoria'),p=sel(PRI,'prioridade'),pz=el('input',{type:'date',ariaLabel:'prazo'}),r=sel(REC,'recorrência');
 return el('div',{className:'form'},q,ds,c,p,pz,r,el('button',{className:'on',textContent:'adicionar tarefa',onclick:()=>{if(!q.value.trim())return;mudar('trab',d=>{(d.t||=[]).push({id:id(),emp,q:q.value.trim(),ds:ds.value.trim(),c:c.value,p:p.value,prazo:pz.value,r:r.value,st:'pendente'});log(d,'nova: '+q.value.trim())})}}))}
window.trabDia=d=>{const l=(ler('trab').t||[]).filter(x=>x.prazo===iso(d));if(!l.length)return[];
 return[card('Trabalho',...l.map(t=>{const r=el('div',{className:'item'+(t.st==='concluída'?' feito':'')},el('input',{type:'checkbox',checked:t.st==='concluída',ariaLabel:'concluir '+t.q,onchange:()=>mudar('trab',a=>{const x=a.t.find(y=>y.id===t.id);if(x.st==='concluída')x.st='pendente';else{x.st='concluída';log(a,'concluída: '+x.q,x.emp);if(x.r)a.t.push({...x,id:id(),prazo:proximo(x),st:'pendente'})}})}),el('span',{},el('b',{textContent:t.q}),el('small',{textContent:EMP[t.emp]+' · '+t.c,style:'display:block'})));r.style.borderLeft='4px solid '+AREAS[t.emp][0];return r}))]};
V['Trabalho']=()=>{
 const d=ler('trab'),all=(d.t||[]).filter(x=>x.emp===emp),h=hoje(),pend=all.filter(x=>x.st!=='concluída'),atr=pend.filter(x=>x.prazo&&x.prazo<h),cor=AREAS[emp][0];
 const lista=all.filter(x=>!filtro||x.c===filtro).sort((a,b)=>(a.st==='concluída')-(b.st==='concluída')||PRI.indexOf(a.p)-PRI.indexOf(b.p)||(a.prazo||'9').localeCompare(b.prazo||'9'));
 const avanca=t=>mudar('trab',d=>{const x=d.t.find(y=>y.id===t.id);x.st=ST[(ST.indexOf(x.st)+1)%3];if(x.st==='concluída'){log(d,'concluída: '+x.q,x.emp);if(x.r)d.t.push({...x,id:id(),prazo:proximo(x),st:'pendente'})}});
 const num_=(n,t,c)=>{const e=el('div',{className:'card'},el('h1',{textContent:n}),el('small',{textContent:t}));if(c)e.style.borderColor=c;return e};
 return[el('h1',{textContent:'Trabalho'}),el('div',{className:'add'},...Object.entries(EMP).map(([k,n])=>{const b=el('button',{textContent:n,className:emp===k?'on':'',onclick:()=>{emp=k;desenhar()}});if(emp===k)b.style.cssText=`background:${AREAS[k][0]};border-color:${AREAS[k][0]}`;return b})),
  el('div',{className:'tres'},num_(pend.length,'pendentes',cor),num_(all.length-pend.length,'concluídas',cor),num_(atr.length,'atrasadas',atr.length?'#c0392b':cor)),
  el('div',{className:'add'},...['',...CAT].map(c=>el('button',{textContent:c||'Todas',className:filtro===c?'on':'',onclick:()=>{filtro=c;desenhar()}}))),
  card(EMP[emp],...lista.map(t=>{const r=el('div',{className:'item tarefa'+(t.st==='concluída'?' feito':'')},el('button',{textContent:t.st,onclick:()=>avanca(t)}),el('span',{},el('b',{textContent:t.q}),el('small',{textContent:[t.ds,t.c,'prioridade '+t.p,t.prazo&&'prazo '+BR(t.prazo)+(t.st!=='concluída'&&t.prazo<h?' (atrasada)':''),t.r&&'repete '+t.r].filter(Boolean).join(' · ')})),apagarBtn(()=>mudar('trab',d=>d.t=d.t.filter(y=>y.id!==t.id))));r.style.borderLeft='4px solid '+cor;return r}),...(lista.length?[]:[el('p',{textContent:'Nenhuma tarefa por aqui.'})])),
  card('Nova tarefa',formTarefa()),
  card('Histórico',...(d.h||[]).filter(x=>x.w.endsWith(emp)).slice(0,10).map(x=>el('small',{textContent:`${x.w.split(' · ')[0]} · ${x.t}`,style:'display:block'})))]};

V['Medicina Veterinária']=()=>{
 const v=ler('vet'),sv=f=>mudar('vet',f),pl=[...(v.pl||[])].sort((a,b)=>(a.d||'').localeCompare(b.d||'')),tot=f=>R(pl.filter(f).reduce((s,x)=>s+x.v,0));
 const tg=(id_,c)=>sv(d=>{const x=d.pl.find(y=>y.id===id_);x[c]=!x[c]});
 return[el('h1',{textContent:'Medicina Veterinária'}),
  card('Plantões',el('small',{textContent:`a receber ${tot(x=>!x.pago)} · recebido ${tot(x=>x.pago)}`}),...pl.map(x=>el('div',{className:'item tarefa'},el('span',{},el('b',{textContent:`${BR(x.d)} ${x.h||''} · ${x.l||''}`}),el('small',{textContent:[x.du&&x.du+' h',R(x.v),x.o].filter(Boolean).join(' · ')})),el('button',{textContent:x.feito?'realizado':'agendado',className:x.feito?'on':'',onclick:()=>tg(x.id,'feito')}),el('button',{textContent:x.pago?'recebido':'a receber',className:x.pago?'on':'',onclick:()=>tg(x.id,'pago')}),apagarBtn(()=>sv(d=>d.pl=d.pl.filter(y=>y.id!==x.id))))),
   linha([['data','date'],['horário','time'],['local'],['duração (h)','number'],['valor R$'],['observações']],([d,h,l,du,va,o])=>sv(a=>(a.pl||=[]).push({id:id(),d,h,l,du,v:num(va),o}) ),'adicionar plantão')),
  card('Cursos, congressos, eventos e capacitações',...(v.cu||[]).sort((a,b)=>(a.d||'').localeCompare(b.d||'')).map(x=>el('div',{className:'item'},el('span',{textContent:`${BR(x.d)} · ${x.n} (${x.t})`}),apagarBtn(()=>sv(d=>d.cu=d.cu.filter(y=>y.id!==x.id))))),linha([['nome'],['tipo: curso, congresso…'],['data','date']],([n,t,d])=>sv(a=>(a.cu||=[]).push({id:id(),n,t,d})),'adicionar evento')),
  card('Anotações, aprendizados e objetivos',campo('textarea','vet','notas','escreva aqui')),
  ...(v.cats||[]).map(c=>card(c.n,...c.it.map((t,i)=>el('div',{className:'item'},el('span',{textContent:t}),apagarBtn(()=>sv(d=>d.cats.find(y=>y.id===c.id).it.splice(i,1))))),linha([['novo item']],([t])=>sv(d=>d.cats.find(y=>y.id===c.id).it.push(t)),'adicionar item'),el('button',{className:'leve',textContent:'apagar categoria',onclick:()=>sv(d=>d.cats=d.cats.filter(y=>y.id!==c.id))}))),
  card('Nova categoria',linha([['nome da categoria']],([n])=>sv(d=>(d.cats||=[]).push({id:id(),n,it:[]})),'criar categoria'))]};

// Estudos
const NIV=['nova disciplina','nova seção','novo tema'],achar=(a,i)=>{for(let k=0;k<a.length;k++){if(a[k].id===i)return[a,k];const r=a[k].f&&achar(a[k].f,i);if(r)return r}};
const folhas=(n,dep)=>dep===3?[n]:(n.f||[]).flatMap(c=>folhas(c,dep+1)),feito=n=>n.e&&n.r&&n.q,pct=(n,dep)=>{const l=folhas(n,dep);return l.length?Math.round(100*l.filter(feito).length/l.length):0};
const ed=f=>mudar('est',d=>f(d.tree||=[]));
const nome=n=>el('input',{value:n.n,ariaLabel:'nome',className:'nm',oninput:e=>{const d=ler('est'),[a,k]=achar(d.tree,n.id);a[k].n=e.target.value;gravar('est',d)}});
const setas=n=>[['↑',-1],['↓',1]].map(([t,s])=>el('button',{textContent:t,ariaLabel:t==='↑'?'subir':'descer',className:'mini',onclick:()=>ed(r=>{const[a,k]=achar(r,n.id),j=k+s;if(j>=0&&j<a.length)[a[k],a[j]]=[a[j],a[k]]})}));
const sair=n=>apagarBtn(()=>ed(r=>{const[a,k]=achar(r,n.id);a.splice(k,1)}));
const abre=(n,v)=>{const d=ler('est'),[a,k]=achar(d.tree,n.id);if(!!a[k].o!==v){a[k].o=v;gravar('est',d)}};
function no(n,dep){
 if(dep===3)return el('div',{className:'item tema'},...['e','r','q'].map((c,i)=>el('label',{className:'mk'},el('input',{type:'checkbox',checked:!!n[c],onchange:()=>ed(r=>{const[a,k]=achar(r,n.id);a[k][c]=!a[k][c]})}),el('small',{textContent:['estudo','revisão','questões'][i]}))),nome(n),...setas(n),sair(n));
 const dt=el('details',{open:!!n.o,ontoggle:e=>abre(n,e.target.open)},
  el('summary',{},el('button',{className:'mini',textContent:'▾',ariaLabel:'abrir ou fechar',onclick:e=>{e.preventDefault();dt.open=!dt.open;abre(n,dt.open)}}),nome(n),el('b',{textContent:pct(n,dep)+'%'}),...setas(n),sair(n)),...(n.f||[]).map(c=>no(c,dep+1)),
  linha([[dep<2?NIV[dep]:NIV[2]]],([t])=>ed(r=>{const[a,k]=achar(r,n.id);(a[k].f||=[]).push({id:id(),n:t})}),'adicionar'));return dt}
V['Estudos']=()=>{
 const e=ler('est'),tree=e.tree||[],sv=f=>mudar('est',f),all=tree.flatMap(n=>folhas(n,0)),ok=all.filter(feito).length,sem=seg(new Date()),ses=e.ses||[];
 const h=f=>(ses.filter(f).reduce((s,x)=>s+x.m,0)/60).toFixed(1).replace('.',',')+'h',d0=iso(new Date());
 return[el('h1',{textContent:'Estudos'}),
  card(`Total · ${all.length?Math.round(100*ok/all.length):0}%`,el('small',{textContent:`${ok} de ${all.length} temas concluídos (estudo, revisão e questões)`}),el('small',{textContent:`horas hoje ${h(x=>x.d===d0)} · nesta semana ${h(x=>x.d>=iso(sem)&&x.d<=iso(soma(sem,6)))}`,style:'display:block'})),
  card('Áreas de estudo',...tree.map(n=>no(n,0)),linha([['nova área']],([t])=>ed(r=>r.push({id:id(),n:t})),'adicionar área')),
  card('Sessões de estudo',...[...ses].sort((a,b)=>b.d.localeCompare(a.d)).slice(0,15).map(x=>el('div',{className:'item'},el('span',{textContent:`${BR(x.d)} · ${x.m} min · ${x.c}`}),apagarBtn(()=>sv(d=>d.ses=d.ses.filter(y=>y.id!==x.id))))),linha([['data','date'],['minutos','number'],['conteúdo']],([d,m,c])=>sv(a=>(a.ses||=[]).push({id:id(),d:d||d0,m:+m||0,c})),'registrar sessão')),
  card('Simulados e questões',...(e.sim||[]).map(x=>el('div',{className:'item'},el('span',{textContent:`${BR(x.d)} · ${x.n} · ${x.a}/${x.q} (${x.q?Math.round(100*x.a/x.q):0}%)`}),apagarBtn(()=>sv(d=>d.sim=d.sim.filter(y=>y.id!==x.id))))),linha([['data','date'],['nome'],['questões','number'],['acertos','number']],([d,n,q,a])=>sv(s=>(s.sim||=[]).push({id:id(),d:d||d0,n,q:+q||0,a:+a||0})),'registrar simulado')),
  card('Revisões programadas',...[...(e.rev||[])].sort((a,b)=>a.d.localeCompare(b.d)).map(x=>el('div',{className:'item'+(x.ok?' feito':'')},el('input',{type:'checkbox',checked:x.ok,ariaLabel:'revisão feita',onchange:()=>sv(d=>{const y=d.rev.find(z=>z.id===x.id);y.ok=!y.ok})}),el('span',{textContent:`${BR(x.d)} · ${x.t}${!x.ok&&x.d<d0?' (atrasada)':''}`}),apagarBtn(()=>sv(d=>d.rev=d.rev.filter(y=>y.id!==x.id))))),linha([['data','date'],['tema']],([d,t])=>sv(a=>(a.rev||=[]).push({id:id(),d:d||d0,t,ok:false})),'programar revisão')),
  card('Observações e dificuldades',campo('textarea','est','obs','pontos que preciso reforçar'))]};
})();
