(()=>{
const {mudar,linha}=H;
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,BR=s=>s.split('-').reverse().join('/');
const lista=()=>ler('eventos').l||[],doDia=d=>lista().filter(e=>e.i<=iso(d)&&iso(d)<=e.f);
window.evChips=d=>doDia(d).map(e=>{const c=el('small',{className:'evd',textContent:e.n});c.style.cssText=`background:${AREAS[e.a][1]};color:${AREAS[e.a][0]};border-left:3px solid ${AREAS[e.a][0]}`;return c});
function evCard(a,b,titulo='Eventos'){
 const l=lista().filter(e=>e.f>=a&&e.i<=b).sort((x,y)=>x.i.localeCompare(y.i)),nome=el('input',{placeholder:'nome do evento',ariaLabel:'nome do evento'}),
  i=el('input',{type:'date',value:a,ariaLabel:'começa'}),f=el('input',{type:'date',value:a,ariaLabel:'termina'}),ar=el('select',{ariaLabel:'área do evento'},...Object.keys(AREAS).map(k=>el('option',{textContent:k})));ar.value='pessoal';
 const ok=()=>{if(!nome.value.trim()||!i.value)return;mudar('eventos',d=>(d.l||=[]).push({id:id(),n:nome.value.trim(),i:i.value,f:f.value&&f.value>=i.value?f.value:i.value,a:ar.value}))};
 nome.onkeydown=e=>{if(e.key==='Enter')ok()};
 return card(titulo,...l.map(e=>{const r=el('div',{className:'item'},el('span',{},el('b',{textContent:e.n}),el('small',{textContent:e.i===e.f?BR(e.i):`${BR(e.i)} a ${BR(e.f)}`,style:'display:block'})),apagarBtn(()=>mudar('eventos',d=>d.l=d.l.filter(y=>y.id!==e.id))));r.style.borderLeft='4px solid '+AREAS[e.a][0];r.style.paddingLeft='8px';return r}),...(l.length?[]:[el('p',{textContent:'Nenhum evento neste período.'})]),
  el('div',{className:'form'},nome,el('label',{},'Começa',i),el('label',{},'Termina',f),ar,el('button',{className:'on',textContent:'adicionar evento',onclick:ok})))}
window.evBanner=d=>[evCard(iso(d),iso(d),'Eventos do dia')];
const sem=V['Semana'],mes=V['Mês'];
V['Semana']=()=>{const s=seg(data);return[...sem(),evCard(iso(s),iso(soma(s,6)),'Eventos da semana')]};
V['Mês']=()=>{const y=data.getFullYear(),m=data.getMonth();return[...mes(),evCard(iso(new Date(y,m,1)),iso(new Date(y,m+1,0)),'Eventos do mês')]};

// ordem das abas
let edit=false;
const ordem=()=>{const s=ler('geral').menu||[],n=MENU.map(x=>x[0]);return[...s.filter(x=>n.includes(x)),...n.filter(x=>!s.includes(x))]};
window.montaMenu=()=>{const o=ordem(),largo=matchMedia('(min-width:1100px)').matches,mov=(k,s)=>{const j=k+s;if(j<0||j>=o.length)return;[o[k],o[j]]=[o[j],o[k]];mudar('geral',g=>g.menu=o)};
 const bs=o.map((n,k)=>edit?el('div',{className:'medit'},el('span',{textContent:n}),...[[-1,largo?'↑':'‹','antes'],[1,largo?'↓':'›','depois']].map(([s,t,r])=>el('button',{textContent:t,ariaLabel:`mover ${n} para ${r}`,onclick:()=>mov(k,s)}))):el('button',{textContent:n,className:n===aba?'on':'',onclick:()=>{aba=n;desenhar()}}));
 return[...bs,el('button',{className:'meditbtn',textContent:edit?'pronto':'editar menu',onclick:()=>{edit=!edit;desenhar()}})]};
const per=V['Perfil'];V['Perfil']=()=>{const r=per();r.splice(2,0,card('Menu',el('button',{textContent:'editar a ordem das abas',onclick:()=>{edit=true;desenhar();scrollTo(0,0)}})));return r};
desenhar();
})();
