'use strict'
const $=id=>document.getElementById(id), panel=$('panel'), box=$('box'), pages=$('pages')
function el(tag,text,cls){const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x}
function btn(t,fn,cls,active){const x=el('button',t,cls);x.onclick=fn;if(active!=null)x.setAttribute('aria-pressed',active);return x}
function modal(t){$('label').textContent=t;panel.replaceChildren();if(!box.open)box.showModal();box.scrollTop=0;return panel}
$('close').onclick=()=>box.close()
box.onclick=e=>{if(e.target===box)box.close()}
let timer
function toast(t){$('status').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('status').textContent='',3000)}
function load(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function save(k,x){try{localStorage.setItem(k,JSON.stringify(x));return true}catch{toast('No se pudo guardar en este dispositivo.');return false}}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const old=load('bc-location',{}), initial=load('bc3-place',{b:0,c:old.chapter??1,v:old.verse||0,m:old.verse?1:0})
let prefs=load('bc3-pref',{theme:'Claro',size:21,space:1.72}),marks=load('bc3-marks',null)
if(!marks){marks={};for(const [v,n] of Object.entries(load('bc-marks',{})))marks['0.2.'+v]={note:n,color:0};save('bc3-marks',marks)}
const mobile=matchMedia('(max-width:760px)'),modes=['Leer','Estudiar','Comentario']
const routes=new Map()
D.forEach((r,b)=>r.forEach((k,c)=>{if(!routes.has(k))routes.set(k,[b,c])}))
extra.forEach(([k],i)=>routes.set(k,[-1,i]))
const edges=[...routes.keys(),S.length].sort((a,b)=>a-b)
const owners=[]
edges.slice(0,-1).forEach((k,i)=>{for(let j=k;j<edges[i+1];j++)owners[j]=routes.get(k)})
const key=(b,c,v)=>[b,c,v].join('.'),ref=(b,c,v)=>b<0?extra[c][1]:names[b]+(c?' '+c+(v?','+v:''):' · Introducción')
function valid(b,c,v=0){return Number.isInteger(b)&&Number.isInteger(c)&&Number.isInteger(v)&&v>=0&&(b===-1?!!extra[c]&&!v:!!D[b]?.[c]&&(!v||V[b][c-1]?.[v-1]!=null))}
let state
function range(b,c){
 const k=b<0?extra[c][0]:D[b][c],end=edges[edges.indexOf(k)+1]
 const out=Array.from({length:end-k},(_,i)=>k+i)
 if(b===18&&c===3)out.push(D[18][13],D[18][13]+1)
 if(b===18&&c===13){
  const second=S.findIndex(([p,t])=>p===1464&&t.startsWith('Oración de Mardoqueo'))
  return [k,k+1,second]
 }
 if(b===72&&c===16)out.unshift(k-1)
 return out
}
const aliases=new Map()
names.forEach((t,i)=>[t,abbr[i],...({0:['Gen'],1:['Exo'],8:['1Sa'],9:['2Sa'],10:['1Rey'],11:['2Rey'],16:['Tobias'],20:['Salmo','Ps'],21:['Pr'],23:['Ct'],26:['Isa'],27:['Jr'],31:['Dn'],46:['Mat'],47:['Mar','Mr'],48:['Luc'],49:['Juan'],50:['Act','Hech'],51:['Rm'],52:['1Co'],53:['2Co'],54:['Ga'],55:['Efes'],56:['Fil'],60:['1Tm'],61:['2Tm'],64:['Hebr'],65:['St','Stgo'],66:['1P'],67:['2P'],72:['Apoc']}[i]||[])].forEach(s=>aliases.set(norm(s).replaceAll(' ',''),i)))
function passage(s){
 const a=norm(s).replace(/[ .]+(?=[a-z0-9])/g,m=>m.includes('.')?m:'').match(/^(.+?)(\d+)(?:[,:.](\d+)(?:[-–]\d+)?)?$/)
 if(!a)return
 const b=aliases.get(a[1].replaceAll('.','')),c=+a[2],v=+(a[3]||0)
 if(valid(b,c,v))return [b,c,v]
}
function rich(p,t){
 let last=0
 for(const a of t.matchAll(/\b(?:[123] ?)?[A-ZÁÉÍÓÚ][a-záéíóú]{1,12}\.?\s?\d{1,3}[:,]\s?\d{1,3}/gu)){
  const r=passage(a[0].replace(/\. /,' '));if(!r)continue
  p.append(t.slice(last,a.index),btn(a[0],()=>go(...r,1),'ref'));last=a.index+a[0].length
 }
 p.append(t.slice(last))
}
function matchSection(ids,b,c,v){
 if(!v)return
 if(b===46&&c===5&&v>=3&&v<=12){
  const word=['pobres de espíritu','lloran','mansos','tienen hambre','misericordiosos','puros de corazón','Hacedores de Paz','padecen persecución'][v-3]
  return ids.find(j=>S[j][1].includes(word||'“bienaventuranzas'))
 }
 if(b===18&&c===13)return ids[v<8?0:2]
 if(b===18&&c===11)return ids[v>=4?1:0]
 
 if(b===20){
  if(c===9){const split=ids.findIndex(j=>S[j][1].startsWith('Salmo 10 '));if(split>0){ids=v>21?ids.slice(split):ids.slice(0,split);if(v>21)v-=21}}
  if(c===113&&v>8){v-=8;ids=ids.slice(2);if(v<=8)return ids[0]}
  if(c===115)v+=9
  if(c===147)v+=11
 }
 let best,score=1e6
 for(const j of ids){
  const t=S[j][1].replace(/(\d)\.\-/g,'$1-')
  const a=t.replace(/(\d)[lI](?=[).,]|$)/g,'$11').replace(/:l-/g,':1-').match(/(?:^|[ (,.])(\d+)[:,]\s*(\d+)[ab]?(?:\s*[-–]\s*(\d+))?/)
  const q=a||t.replace(/(\d)[lI](?=[).,]|$)/g,'$11').match(/(?:\(|\bv{1,2}\.\s*|, )(\d+)[ab]?\s*[-–]\s*(\d+)/i)
  if(!q||a&&+a[1]!==c)continue
  const l=+q[a?2:1],h=+(q[a?3:2]||l)
  if(l<=v&&v<=h&&h-l<score){best=j;score=h-l}
 }
 return best
}
// The Platense export leaves these entries empty. Only two are filled from the supplied PDF.
const supplement={
 '3.1.54':['Hicieron los hijos de Israel cuanto mandó Yahvé a Moisés; así lo hicieron.',541],
 '50.8.37':['Felipe dijo: Si crees de todo corazón, bien puedes. Y respondiendo, dijo: Creo que Jesucristo es el Hijo de Dios.',4630]
}
function reading(b,c,v){
 const alt=supplement[key(b,c,v)]
 if(alt)return alt[0]+' — Biblia Comentada, p. '+alt[1]
 const t=V[b][c-1][v-1]
 if(t)return t
 const previous=V[b][c-1].slice(0,v-1).filter(Boolean).length
 const other=b===8&&c===20?'1 Samuel 21,1':b===47&&c===8?'Marcos 9,1':ref(b,c,previous)
 return 'Sin texto independiente en la Biblia Platense. Véase también '+other+'.'
}
function quotation(ids,b,c,v){
 if(!v||b===20&&[9,113,115,147].includes(c)||b===18&&c>9)return
 if(b===72&&c===16)ids=ids.slice(1)
 for(const id of ids){
  const ps=S[id][2]
  for(let i=0;i<ps.length;i++){
   const line=ps[i]
   const start=/^[bp](\d{1,3})[ab]?(?=\s|[A-ZÁÉÍÓÚ¿¡“])/.exec(line)
   if(!start||+start[1]>v)continue
   let n=+start[1]
   for(const m of line.matchAll(/\s(\d{1,3})[ab]?(?=\s|[A-ZÁÉÍÓÚ¿¡“])/g))if(+m[1]===n+1)n++
   if(n>=v&&(line[0]==='b'||n>+start[1]))return [id,i]
  }
 }
}
function remember(){
 if(!state)return
 const coords=[...pages.children].map(a=>a.scrollTop)
 history.replaceState({coords},'',location.href)
 save('bc3-place',{...state,coords})
}
function go(b,c=1,v=0,m=state?.m??0,j=-1,para=-1){
 if(!valid(b,c,v))return
 remember();box.close()
 if(b<0||!c)m=2
 history.pushState(null,'','#'+[b,c,v,m,j,para].join('/'))
 render({b,c,v,m,j,para})
}
function route(){
 const h=location.hash.slice(1),legacy=/^gn-(\d+)(?:-(\d+))?$/.exec(h)
 let [b,c,v,m,j,para]=h.split('/').map(Number)
 if(legacy)[b,c,v,m]=[0,+legacy[1],+legacy[2]||0,1]
 let s=valid(b,c,v)&&modes[m]?{b,c,v,m,j,para}:initial
 if(!valid(s.b,s.c,s.v))s={b:0,c:1,v:0,m:0}
 if(s.b<0||!s.c)s.m=2
 render(s,history.state?.coords||s.coords)
}
window.onpopstate=route
window.onpagehide=remember
document.onvisibilitychange=()=>{if(document.hidden)remember()}
mobile.onchange=()=>render(state)
function jump(b,c,step){
 if(b<0){if(extra[c+step])go(-1,c+step);return}
 if(!c&&step===1)return go(b,1,0,1)
 if(c+step>V[b].length)go(b+1,1)
 else if(c+step<=0)go(b-1,V[b-1]?.length)
 else go(b,c+step)
}
function arrows(b,c){
 const r=el('div',null,'row')
 if(b<0?c>0:b||c>1)r.append(btn('‹ Anterior',()=>jump(b,c,-1)))
 if(b<0?c<extra.length-1:b<72||c<V[b].length)r.append(btn('Siguiente ›',()=>jump(b,c,1)))
 return r
}
function cite(p){const a=el('a','PDF · p. '+p);a.href=encodeURI(pdf)+'#page='+p;a.target='_blank';a.rel='noopener';return a}
function render(s,coords){
 state=s
 const {b,c,v,m,j,para}=s,normal=b>=0&&c>0,title=ref(b,c,v),ids=range(b,c)
 const quote=quotation(ids,b,c,v)
 const found=matchSection(ids,b,c,v)
 const focus=ids.includes(j)?j:found??quote?.[0]
 const targetPara=ids.includes(j)?para:found==null?quote?.[1]:-1
 document.title=title+' · Biblia Comentada';$('place').textContent=title
 $('tabs').replaceChildren()
 if(normal)modes.forEach((t,i)=>$('tabs').append(btn(t,()=>i===1&&mobile.matches&&!v?verses(b,c):go(b,c,v,i),null,m===i)))
 else $('tabs').append(btn('Índice de estudio',study),btn('Abrir lectura',()=>go(Math.max(0,b),1,0,0)))
 pages.replaceChildren()
 const note=()=>edit(b,c,v),left=el('article'),right=el('article')
 if(normal&&(m===0||m===1&&!mobile.matches)){
  pages.append(left);left.append(el('div','Biblia Platense · Straubinger','over'),el('h1',ref(b,c)))
  if(b===20)left.append(el('small','Numeración de la Vulgata'))
  const actions=el('div',null,'tools')
  actions.append(btn('Versículos',()=>verses(b,c)))
  if(v){
   if(!m)actions.append(btn('Estudiar '+abbr[b]+' '+c+','+v,()=>go(b,c,v,1),'primary'))
   actions.append(btn(marks[key(b,c,v)]?'Mi nota':'Guardar',note))
  }
  else actions.append(btn('Introducción',()=>go(b,0)),btn('Guardar',note))
  left.append(actions)
  V[b][c-1].forEach((t,i)=>{
   const n=i+1,k=key(b,c,n),mark=marks[k]
   const x=btn('',()=>{if(v===n)note();else go(b,c,n,1)},'verse')
   x.id='v'+n;x.setAttribute('aria-current',n===v);x.append(el('sup',(mark?'◆ ':'')+n),reading(b,c,n))
   if(mark?.color)x.style.backgroundImage='linear-gradient('+colors[mark.color]+','+colors[mark.color]+')'
   left.append(x)
  })
  left.append(arrows(b,c))
 }
 if(m!==0||!normal){
  pages.append(right);right.append(el('div','Biblia Comentada · Edición del PDF','over'),el('h1',title))
  const bar=el('div',null,'tools');bar.append(btn('Secciones',()=>sections(ids)))
  if(normal){
   bar.append(btn(v?'Leer v. '+v:'Versículos',()=>v?go(b,c,v,0):verses(b,c)),btn(marks[key(b,c,v)]?'Mi nota':'Guardar',note))
   if(quote)bar.append(btn('Cita del PDF',()=>{
    const [id,i]=quote,p=modal('Biblia Comentada · '+ref(b,c,v))
    p.append(el('h2',S[id][1]),cite(S[id][0]),el('p',S[id][2][i].slice(1),'para'),btn('Ver en contexto',()=>go(b,c,v,2,id,i),'primary'))
   }))
   if(v&&focus==null)bar.append(el('small','Comentario del capítulo'))
  }
  right.append(bar)
  const snippet=m===1&&mobile.matches&&v?el('p',abbr[b]+' '+c+','+v+' · '+reading(b,c,v)+(V[b][c-1][v-1]?' — Biblia Platense':''),'para b selectedText'):null
  if(snippet&&focus==null)bar.after(snippet)
  if(b===0&&c===2)right.append(btn('El Paraíso · ficha de Gn 2,8–17',gardenStudy,'item'))
  if(b===20)right.append(el('small','Lectura según la Vulgata. El comentario indica también la numeración hebrea.'))
  for(const id of ids){
   const [p,t,ps]=S[id],sec=el('section',null,id===focus?'sel':'');sec.id='s'+id
   if(snippet&&id===focus&&!(targetPara>=0))sec.append(snippet)
   sec.append(el('h2',t),cite(p))
   ps.forEach((line,i)=>{
    if(snippet&&id===focus&&targetPara===i)sec.append(snippet)
    const x=el('p',null,'para '+line[0]);x.id='p'+id+'-'+i;rich(x,line.slice(1));sec.append(x)
   })
   right.append(sec)
  }
  right.append(arrows(b,c))
 }
 if(coords)[...pages.children].forEach((a,i)=>a.scrollTop=coords[i]||0)
 else{
  if(v&&$('v'+v))left.scrollTop=$('v'+v).getBoundingClientRect().top-left.getBoundingClientRect().top-left.clientHeight*.4
  if(focus!=null&&$('s'+focus)){
   const target=right.querySelector('section.sel > .selectedText')||$('p'+focus+'-'+targetPara)||$('s'+focus)
   right.scrollTop=target.getBoundingClientRect().top-right.getBoundingClientRect().top-right.querySelector('.tools').offsetHeight-12
   if(targetPara>=0)target.style.background='var(--tint)'
  }
 }
 save('bc3-place',{...s,coords:[...pages.children].map(a=>a.scrollTop)})
}
function sections(ids){
 const p=modal('Secciones del comentario')
 ids.forEach(i=>p.append(btn(S[i][1]+' · p. '+S[i][0],()=>go(state.b,state.c,state.v,2,i),'item')))
}
function gardenStudy(){
 const p=modal('Gn 2,8–17 · El Paraíso')
 garden.verses.forEach((t,i)=>p.append(btn((i+8)+'  '+t,()=>go(0,2,i+8,1),'item')))
 p.append(el('h2','Comentario'))
 for(const t of garden.comment)p.append(el('p',t,'para'))
 for(const [n,t] of Object.entries(garden.notes))p.append(el('p',n+' · '+t,'para n'))
}
function library(){
 const p=modal('Biblia · 73 libros')
 p.append(btn('Continuar en '+ref(state.b,state.c,state.v),()=>box.close(),'primary'))
 for(const [i,end,t] of [[0,19,'Pentateuco e historia'],[19,26,'Poesía y sabiduría'],[26,44,'Profetas'],[44,46,'Macabeos'],[46,51,'Evangelios y Hechos'],[51,65,'Cartas paulinas y Hebreos'],[65,73,'Cartas católicas y Apocalipsis']]){
  if(i===0||i===46)p.append(el('h2',i?'Nuevo Testamento':'Antiguo Testamento'))
  p.append(el('h3',t))
  const g=el('div',null,'grid books');p.append(g)
  for(let b=i;b<end;b++)g.append(btn(names[b],()=>chapters(b),null,b===state.b))
 }
}
function chapters(b){
 if(b<0)return study()
 const p=modal(names[b]),g=el('div',null,'grid')
 p.append(btn('‹ Libros',library),btn('Introducción',()=>go(b,0)),el('h2','Capítulo'),g)
 if(state.b===b&&state.c)p.insertBefore(btn('Versículos de '+abbr[b]+' '+state.c,()=>verses(b,state.c),'item'),g)
 V[b].forEach((_,i)=>g.append(btn(i+1,()=>go(b,i+1,0,state.m===2?2:0),null,state.b===b&&state.c===i+1)))
}
function verses(b,c){
 const p=modal(ref(b,c)),g=el('div',null,'grid')
 p.append(btn('‹ Capítulos',()=>chapters(b)),el('h2','Versículo'),g)
 V[b][c-1].forEach((_,i)=>g.append(btn(i+1,()=>go(b,c,i+1,1),null,state.v===i+1)))
}
function study(){
 const {b,c,v}=state,p=modal('Estudio')
 if(b>=0){
  if(c)p.append(btn('Estudiar '+ref(b,c,v),()=>go(b,c,v,1),'primary'))
  p.append(btn('Introducción a '+names[b],()=>go(b,0),'item'),btn('Índice del comentario',()=>sections(range(b,c)),'item'))
 }
 p.append(el('h3','Temas'))
 for(const t of ['Alianza','Creación','Fe','Oración','Misericordia','Resurrección','Sabiduría'])p.append(btn(t,()=>search(t,2)))
 p.append(el('h3','Introducciones y tomos'))
 extra.forEach(([,t],i)=>p.append(btn(t,()=>go(-1,i),'item')))
 p.append(el('h3','Fuentes y numeración'),el('p','Leer · Biblia Platense de Juan Straubinger. Se conserva la numeración de la edición digital, incluida la de los Salmos. Las referencias del comentario pueden diferir.'),el('p','Estudiar y Comentario · Biblia Comentada, Nácar, Colunga, García Cordero, Arnaldich, de Tuya y Turrado. Adaptación pedagógica de Carlos Etchevarne. Incluye los pasajes citados por los autores.'))
 const link=el('a','Biblia Platense · archivo digital');link.href='https://github.com/scrollmapper/bible_databases/blob/master/formats/json/SpaPlatense.json';link.target='_blank'
 p.append(link,el('p','La transcripción del PDF y los enlaces por pasaje son automáticos. Puede haber errores de reconocimiento, notas desplazadas o capítulos agrupados. Para cotejar el texto, abre la página indicada.'),cite(1),btn('Ver referencias sin texto independiente',gaps,'item'))
}
function gaps(){
 const p=modal('Biblia Platense · referencias sin texto')
 p.append(el('p','El archivo digital deja 26 números vacíos. Para Nm 1,54 y Hch 8,37 se muestra la cita del PDF con su procedencia. El texto puede estar unido a otro versículo o seguir una numeración distinta.'))
 V.forEach((book,b)=>book.forEach((vs,i)=>vs.forEach((t,n)=>{if(!t)p.append(btn(ref(b,i+1,n+1),()=>go(b,i+1,n+1,1),'item'))})))
}
let delay,cache
function search(value='',scope=0){
 const p=modal('Buscar'),input=el('input'),select=el('select'),out=el('div')
 input.type='search';input.placeholder='Jn 3,16 · Salmo 22 · misericordia';input.value=value;input.setAttribute('aria-label','Referencia o palabras')
 ;['Toda la obra','Texto bíblico','Comentario y notas'].forEach(t=>select.add(new Option(t)));select.selectedIndex=scope
 select.setAttribute('aria-label','Dónde buscar');p.append(input,select,out)
 function run(){
  clearTimeout(delay);out.replaceChildren()
  const q=norm(input.value.trim());if(!q)return
  const r=passage(q)
  if(r)out.append(btn('Abrir '+ref(...r),()=>go(...r,1),'primary'))
  const b=aliases.get(q.replaceAll(' ',''))
  if(b!=null)out.append(btn(names[b]+' · Capítulos',()=>chapters(b),'item'))
  if(q.length<2||r)return
  delay=setTimeout(()=>{
   if(!out.isConnected)return
   const results=[]
   if(select.selectedIndex!==2)V.forEach((book,b)=>book.forEach((vs,i)=>vs.forEach((t,n)=>{
    t=t||supplement[key(b,i+1,n+1)]?.[0]||'';const k=norm(t).indexOf(q)
    if(k>=0)results.push([b,i+1,n+1,-1,-1,t,k])
   })))
   if(select.selectedIndex!==1){
    cache??=S.map(([,t,ps])=>[norm(t),...ps.map(l=>norm(l.slice(1)))])
    cache.forEach((lines,id)=>lines.forEach((line,n)=>{
     const k=line.indexOf(q)
     if(k>=0)results.push([...owners[id],0,id,n-1,n?S[id][2][n-1].slice(1):S[id][1],k])
    }))
   }
   out.append(el('p',results.length+' coincidencias'))
   let pos=0
   function more(){
    for(const [b,c,v,j,a,t,k] of results.slice(pos,pos+35)){
     const label=ref(b,c,v)+(j>=0?' · Comentario · p. '+S[j][0]:'')
     const result=btn(label+'\n'+(k>48?'…':'')+t.slice(Math.max(0,k-48),k+q.length+85)+(k+q.length+85<t.length?'…':''),()=>go(b,c,v,j<0?1:2,j,a),'item')
     out.append(result)
    }
    pos+=35
    if(pos<results.length){const next=btn('Mostrar más',()=>{next.remove();more()});out.append(next)}
   }
   more()
  },180)
 }
 input.oninput=select.onchange=run;input.focus();run()
}
const colors=['transparent','#dbab354f','#5aa57a50','#cf74834f','#719bc456']
function edit(b,c,v){
 const p=modal(ref(b,c,v)),k=key(b,c,v),mark=marks[k],note=el('textarea'),g=el('div',null,'row')
 let color=mark?.color||0
 if(v)p.append(el('p',reading(b,c,v),'para'))
 note.value=mark?.note||'';note.placeholder='Nota personal (opcional)';note.setAttribute('aria-label','Nota personal')
 if(v){
  p.append(el('h3','Subrayado'),g)
  ;['Sin color','Oro','Verde','Rosa','Azul'].forEach((t,i)=>{
   const x=btn(i===color?'✓':'○',()=>{color=i;[...g.children].forEach((y,n)=>y.textContent=n===i?'✓':'○')})
   x.style.background=colors[i];x.setAttribute('aria-label',t);g.append(x)
  })
 }
 function commit(next){if(save('bc3-marks',next)){marks=next;box.close();render(state,[...pages.children].map(a=>a.scrollTop));toast('Guardados actualizados')}}
 p.append(note,btn('Guardar',()=>commit({...marks,[k]:{color,note:note.value}}),'primary'))
 if(mark)p.append(btn('Eliminar',()=>{const next={...marks};delete next[k];commit(next)}))
 const text=(v?reading(b,c,v)+'\n':'')+ref(b,c,v)+(v&&V[b][c-1][v-1]?' · Biblia Platense (Straubinger)':'')
 if(v){
  p.append(btn('Copiar',async e=>{const x=e.currentTarget;try{await navigator.clipboard.writeText(text);x.textContent='Copiado'}catch{const a=el('textarea');p.append(a);a.value=text;a.select()}}))
  if(navigator.share)p.append(btn('Compartir',()=>navigator.share({text}).catch(()=>{})))
 }
}
function saved(){
 const p=modal('Guardados')
 if(!Object.keys(marks).length)p.append(el('p','Selecciona un versículo y pulsa Guardar para añadir una nota o un subrayado.'))
 for(const [k,{note,color}] of Object.entries(marks).reverse()){
  const [b,c,v]=k.split('.').map(Number),row=el('div',null,'row')
  const x=btn(ref(b,c,v)+(note?'\n'+note:''),()=>go(b,c,v,0),'item')
  x.style.borderLeft='5px solid '+colors[color];x.style.paddingLeft='10px'
  row.append(x,btn('Editar',()=>edit(b,c,v)));p.append(row)
 }
}
function apply(){
 document.body.dataset.theme=prefs.theme
 document.body.style.setProperty('--size',prefs.size+'px')
 document.body.style.setProperty('--space',prefs.space)
}
function settings(){
 const p=modal('Ajustes')
 function change(k,x){prefs[k]=x;apply();save('bc3-pref',prefs);settings()}
 p.append(el('h3','Apariencia'))
 for(const t of ['Claro','Sepia','Noche'])p.append(btn(t,()=>change('theme',t),null,prefs.theme===t))
 p.append(el('h3','Tamaño de letra'),btn('A −',()=>change('size',Math.max(15,prefs.size-1))),el('span',prefs.size+' px'),btn('A +',()=>change('size',Math.min(34,prefs.size+1))),el('h3','Interlineado'))
 for(const n of [1.45,1.72,2])p.append(btn(n,()=>change('space',n),null,n===prefs.space))
 p.append(el('p','El Señor es mi pastor.','para'),el('h3','Datos de este dispositivo'))
 p.append(btn('Exportar notas y ajustes',()=>{
  const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,marks,prefs})],{type:'application/json'}));a.download='Biblia-Comentada.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 },'item'))
 const file=el('input');file.type='file';file.accept='.json';file.hidden=true
 file.onchange=async()=>{
  if(!file.files.length)return
  try{
   const data=JSON.parse(await file.files[0].text()),s=data.prefs
   if(data.version!==1||!['Claro','Sepia','Noche'].includes(s.theme)||![1.45,1.72,2].includes(s.space)||!Number.isInteger(s.size)||s.size<15||s.size>34)throw Error()
   for(const [k,m] of Object.entries(data.marks))if(!/^\d+\.\d+\.\d+$/.test(k)||!valid(...k.split('.').map(Number))||typeof m.note!=='string'||!Number.isInteger(m.color)||!colors[m.color])throw Error()
   const combined={...data.marks,...marks}
   if(save('bc3-marks',combined)&&save('bc3-pref',s)){marks=combined;prefs=s;apply();box.close();render(state);toast('Copia importada')}
  }catch{p.append(el('p','No se pudo leer esta copia.'))}
 }
 p.append(file,btn('Importar copia',()=>file.click(),'item'),el('p','Se conservan tus notas actuales si hay coincidencias.'),el('h3','Disponibilidad'),el('p',offline),btn('Fuentes y edición',study,'item'))
}
let offline=location.protocol==='file:'?'Lectura local. Conserva todos los archivos en la misma carpeta.':'Preparando la descarga…'
if(location.protocol!=='file:'){
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(async reg=>{
  const list=await caches.keys()
  offline=list.includes('biblia-comentada:'+reg.scope+':73-v2')?'Los 73 libros, el comentario y el PDF están disponibles sin conexión.':'Actualización pendiente.'
 }).catch(()=>offline='No se pudo preparar el acceso sin conexión.')
 else offline='Para instalar la aplicación usa HTTPS o localhost.'
}
const icons=['M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21','M17 17L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10','M2 8L12 3L22 8L12 13Z M6 11V17Q12 22 18 17V11 M22 8V16','M6 3H18V21L12 16L6 21Z','M3 7H7M11 7H21M3 17H13M17 17H21M11 7A2 2 0 1 1 7 7A2 2 0 1 1 11 7M17 17A2 2 0 1 1 13 17A2 2 0 1 1 17 17']
;['Biblia','Buscar','Estudio','Guardados','Ajustes'].forEach((t,i)=>{
 const x=btn('',[library,()=>search(),study,saved,settings][i])
 x.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>';x.append(t);$('nav').append(x)
})
$('font').onclick=settings;$('place').onclick=()=>chapters(state.b)
apply();route()
