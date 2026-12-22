/* 12 proyectos de Compras para la tarea de prueba */
P.forEach((p,i)=>{if(p.estado=="Cerrado")return;if(i%4==2){p.resp="Compras";p.causa=CAUSAS.Compras[(i>>2)%6];p.estado=["Sin actualizar","Sin actualizar","Cargado en GIT","Borrador","Sin actualizar","Pendiente GIT"][(i>>2)%6]}else if(p.resp=="Compras"){p.resp="Cliente";p.causa=CAUSAS.Cliente[i%11]}});
const INIT=JSON.stringify(P),SIZE=20;
let prop="A",mode=false,tab="A",page=0,ed=null,sel=new Set(),only=false,step=1,chg=[],last=null,draft={},hist=[];
const byId=id=>P.find(p=>p.id==id),S=()=>P.filter(p=>sel.has(p.id));
const opts=(a,v,first)=>`<option value="">${first}</option>`+a.map(o=>`<option${o===v?" selected":""}>${esc(o)}</option>`).join("");
$("#fE").innerHTML=opts(EST,"","Estado");$("#fR").innerHTML=opts(Object.keys(CAUSAS),"","Responsabilidad");
const EYE='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 5C6.5 5 2.7 9.3 1.5 12c1.2 2.7 5 7 10.5 7s9.3-4.3 10.5-7C21.3 9.3 17.5 5 12 5Zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-2.2a2.3 2.3 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600Z"/></svg>';
const COLS=[["% de avance","avance"],["Responsabilidad","resp"],["Tipo de causa","causa"],["Comentario JP","com"],["Acción","facc","acc"],["Multa / valor","multa","vmulta"],["Últ. contacto","ult"],["Teléfono","tel"],["Contacto","nom"],["Termómetro","term"],["Informa a cliente","cat","ecat"]];
const G=[["resp","Responsabilidad y causa","causa","con causa"],["avance","% de avance"],["com","Comentario JP"],["facc","Fecha de acción"],["acc","Acción"],["multa","Multa","vmulta","por $"],["ult","Últ. contacto cliente"],["tel","Teléfono"],["nom","Nombre contacto"],["term","Termómetro"],["cat","Categoría y estado","ecat","con estado"]];
const GM=Object.fromEntries(G.map(g=>[g[0],g])),gks=g=>GM[g][2]?[g,GM[g][2]]:[g];
/* Reglas compartidas: el campo hijo depende del padre */
function setV(o,k,v,prev){o[k]=v;const c=F.find(f=>f.parent==k);if(c&&!(c.map[v]||[]).includes(o[c.k]))o[c.k]="";if(k=="multa")o.vmulta=v=="No"?"0":v=="Sí"&&Number(prev)>0?prev:""}
const optsOf=(k,o)=>FK[k].parent?(FK[k].map[o[FK[k].parent]]||[]):FK[k].o?.();
function lack(k,o){const f=FK[k],v=String(o[k]??"").trim();if(f.parent)return!!o[f.parent]&&optsOf(k,o).length>0&&!v;if(k=="vmulta")return o.multa=="Sí"&&!(Number(v)>0);return!v}
function ctl(k,o,at){const f=FK[k],v=o[k]??"",a=optsOf(k,o),d=(f.parent&&!a.length)||(k=="vmulta"&&o.multa!="Sí")?"disabled":"";
 return f.t=="sel"?`<select class="ctl" aria-label="${f.l}" ${at} ${d}>${opts(a,v,f.parent&&o[f.parent]&&!a.length?"No aplica":"Elige...")}</select>`:f.t=="area"?`<textarea class="ctl" aria-label="${f.l}" ${at} rows="1" maxlength="${f.max}">${esc(v)}</textarea>`:`<input class="ctl" aria-label="${f.l}" ${at} ${d} type="${f.t}" value="${esc(v)}" ${f.max?`maxlength="${f.max}"`:""}>`}
const txt=(p,k)=>p[k]===""||p[k]==null?"<small>Vacío</small>":["acc","vmulta","ecat"].includes(k)?`<small>${esc(show(k,p[k]))}</small>`:esc(show(k,p[k]));
/* Cambios elegidos en A y B */
const bad=c=>gks(c.g).find(k=>lack(k,c.v))||(c.g=="tel"&&!/^\d+$/.test(c.v.tel)?"tel":null);
const V=()=>Object.assign({},...chg.filter(c=>!bad(c)).map(c=>Object.fromEntries(gks(c.g).map(k=>[k,c.v[k]??""]))));
const dif=(p,v)=>Object.keys(v).filter(k=>String(p[k])!==String(v[k]));
const back=a=>a.filter(p=>["Pendiente GIT","Cargado en GIT"].includes(p.estado)).length;
const picking=()=>mode&&(prop=="A"||(prop=="B"&&step==1));
function list(){const q=$("#q").value.trim().toLowerCase(),e=$("#fE").value,r=$("#fR").value;return P.filter(p=>(!mode&&tab=="C")==(p.estado=="Cerrado")&&(!q||(p.sol+" "+p.cli).toLowerCase().includes(q))&&(!e||p.estado==e)&&(!r||p.resp==r)&&(!(picking()&&only)||sel.has(p.id)))}
const eyeTd=p=>`<td class="eye"><button data-eye="${p.id}" title="Ver detalles" aria-label="Ver detalles de ${p.sol}">${EYE}</button></td>`;
const tag=e=>`<span class="tag ${TAG[e]||""}">${e}</span>`;
function render(keep){
 document.body.classList.toggle("mode",mode);document.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p==prop));
 const L=list(),pick=picking();
 $("#head").innerHTML=!mode?`<div><h2>Proyectos ${tab=="C"?"cerrados":"activos"}</h2><p>Haz clic en una fila para editarla directamente en la tabla.</p></div><div class="tabs"><button data-tab="A" aria-pressed="${tab=="A"}">Activos</button><button data-tab="C" aria-pressed="${tab=="C"}">Cerrados</button></div>`
  :`<div><h2>Edición múltiple</h2><p>${prop=="A"?"Elige el cambio y haz clic en los proyectos.":prop=="B"?"":'Edita como en Excel: arrastra el cuadrito azul para rellenar, o copia y pega con <kbd>⌘/Ctrl C</kbd> <kbd>⌘/Ctrl V</kbd>.'}</p></div>`+(prop=="B"?`<ol class="steps">${["Elegir proyectos","Elegir cambios","Confirmar"].map((t,i)=>`<li ${step==i+1?'aria-current="step"':""} class="${step>i+1?"done":""}"><i>${step>i+1?"✓":i+1}</i>${t}</li>`).join("")}</ol>`:"");
 $("#chg").hidden=!(mode&&prop=="A");if($("#chg").hidden)$("#chg").innerHTML="";if(!keep&&!$("#chg").hidden)$("#chg").innerHTML=chg.map((c,i)=>`<div class="sent"><span>${i?"y también":"Cambiar"}</span><select class="ctl" aria-label="Campo a cambiar" data-gi="${i}">${G.filter(g=>g[0]==c.g||!chg.some(x=>x.g==g[0])).map(g=>`<option value="${g[0]}" ${g[0]==c.g?"selected":""}>${g[1]}</option>`).join("")}</select><span>a</span>${ctl(c.g,c.v,`data-i="${i}" data-k="${c.g}"`)}${GM[c.g][2]&&!(c.g=="multa"&&c.v.multa!="Sí")?`<span>${GM[c.g][3]}</span>`+ctl(GM[c.g][2],c.v,`data-i="${i}" data-k="${GM[c.g][2]}"`):""}${chg.length>1?`<button class="x" data-del="${i}" aria-label="Quitar este cambio">×</button>`:""}</div>`).join("")+(chg.length<G.length?'<button class="link" data-add>+ Agregar otro cambio</button>':"");
 $("#filters").hidden=mode&&prop=="B"&&step>1;$("#multi").hidden=$("#send").hidden=mode;$("#multi").disabled=tab=="C";
 $("#allB").hidden=$("#onlyB").hidden=!pick;const inL=L.filter(p=>sel.has(p.id)).length;
 if(pick){$("#allB").textContent=inL==L.length&&L.length?`Quitar estos ${L.length}`:`Seleccionar estos ${L.length}`;$("#allB").disabled=!L.length;$("#onlyB").textContent=only?"Ver todos":`Ver solo seleccionados (${sel.size})`;$("#onlyB").disabled=!sel.size&&!only}
 const sc=$("#scroll");sc.classList.toggle("pickable",pick);sc.tabIndex=mode&&prop=="C"?0:-1;
 if(mode&&prop=="C")grid(L);else if(mode&&prop=="B"&&step==2){if(!keep)sc.innerHTML=form()}else if(mode&&prop=="B"&&step==3)sc.innerHTML=confirmB();else table(L,pick);
 $("#pg").hidden=mode;$("#mf").hidden=!mode;if(mode)foot()}
function table(L,pick){
 const v=prop=="A"&&mode?V():{},pages=Math.max(1,Math.ceil(L.length/SIZE));page=Math.min(page,pages-1);const R=mode?L:L.slice(page*SIZE,page*SIZE+SIZE);
 const ks=prop=="A"&&mode?chg.flatMap(c=>gks(c.g)):[],isC=c=>c.slice(1).some(k=>ks.includes(k)),C=[...COLS.filter(isC),...COLS.filter(c=>!isC(c))];
 const n=R.filter(p=>sel.has(p.id)).length;
 $("#scroll").innerHTML=`<table><thead><tr><th class="eye"></th>${pick?`<th class="pick"><label><input type="checkbox" id="all" ${n&&n==R.length?"checked":""} aria-label="Seleccionar todos los visibles"></label></th>`:""}<th class="sol" ${pick?"":'style="left:28px"'}>N° Solución</th><th>Cliente</th><th>Estado GIT</th>${C.map(c=>`<th>${c[0]}</th>`).join("")}</tr></thead><tbody>${R.map(p=>{const on=pick&&sel.has(p.id),e=ed?.id==p.id,d=on?dif(p,v):[];
  return`<tr data-r="${p.id}" class="${on?"on":""} ${p.estado=="Cerrado"?"off":""} ${e?"ed":""}">${eyeTd(p)}${pick?`<td class="pick"><label><input type="checkbox" data-id="${p.id}" ${on?"checked":""} aria-label="Seleccionar ${p.sol}"></label></td>`:""}<td class="sol" ${pick?"":'style="left:28px"'}>${p.sol}</td><td>${esc(p.cli)}</td><td>${tag(p.estado)}${d.length&&p.estado!="Borrador"?'<span class="now">→ Borrador</span>':""}</td>${C.map(c=>`<td data-c="${c[1]}">${c.slice(1).map(k=>e?ctl(k,ed.v,`data-e="${k}"`):d.includes(k)?`<span class="was">${esc(show(k,p[k]))}</span><span class="now">${esc(show(k,v[k]))}</span>`:txt(p,k)).join("")}</td>`).join("")}</tr>`}).join("")||`<tr><td colspan="16" class="empty">Ningún proyecto coincide con los filtros.</td></tr>`}</tbody></table>`;
 const a=$("#all");if(a)a.indeterminate=n>0&&n<R.length;
 $("#info").textContent=L.length?`${page*SIZE+1} a ${page*SIZE+R.length} de ${pl(L.length,"proyecto","proyectos")}`:"0 proyectos";$("#prev").disabled=page==0;$("#next").disabled=page>=pages-1}
const form=()=>`<div class="pane"><h3 id="pt3" tabindex="-1">¿Qué quieres cambiar en ${sel.size==1?"este proyecto":`estos ${sel.size} proyectos`}?</h3><p>Marca uno o más datos. Lo que no marques queda como está.</p>${G.map(g=>{const i=chg.findIndex(c=>c.g==g[0]),c=chg[i];return`<div class="opt ${c?"act":""}"><label><input type="checkbox" data-opt="${g[0]}" ${c?"checked":""}>${g[1]}</label>${c?`<div class="in">${gks(g[0]).map(k=>k=="vmulta"&&c.v.multa!="Sí"?"":`<label>${FK[k].l}${ctl(k,c.v,`data-i="${i}" data-k="${k}"`)}</label>`).join("")}</div>`:""}</div>`}).join("")}</div>`;
function confirmB(){const v=V(),a=S(),w=a.filter(p=>dif(p,v).length),b=back(w),same=a.length-w.length;
 return`<div class="pane"><h3 id="pt3" tabindex="-1">Revisa antes de guardar</h3><p>Se guardarán como borrador. Todavía no se envían a GIT.</p>${b?`<div class="note">${pl(b,"proyecto está","proyectos están")} en Pendiente GIT o Cargado en GIT y ${b==1?"volverá":"volverán"} a Borrador.</div>`:""}${same?`<div class="note i">${pl(same,"proyecto ya tiene","proyectos ya tienen")} estos valores y no ${same==1?"cambiará":"cambiarán"}.</div>`:""}${w.map(p=>`<div class="rev"><div><b>${p.sol}</b><small>${esc(p.cli)}</small><br>${tag(p.estado)}</div><div>${dif(p,v).map(k=>`<p class="ch"><i>${FK[k].l}:</i> <s>${esc(show(k,p[k]))}</s> → <strong>${esc(show(k,v[k]))}</strong></p>`).join("")}</div><button class="link" data-rm="${p.id}" aria-label="Quitar ${p.sol}">Quitar</button></div>`).join("")||'<p class="empty">No quedan cambios por guardar.</p>'}</div>`}
function foot(){let t,s="",b="";const n=sel.size,inc=chg.find(bad),v=V(),w=S().filter(p=>dif(p,v).length),miss=inc&&`Falta completar: ${FK[bad(inc)].l}`;
 const hid=picking()?n-list().filter(p=>sel.has(p.id)).length:0,H=hid?`${pl(hid,"seleccionado no se ve","seleccionados no se ven")} con este filtro. `:"";
 const cx='<button class="btn" data-m="exit">Cancelar</button>',btn=(m,l,ok)=>`<button class="btn dark" data-m="${m}" ${ok?"":"disabled"}>${l}</button>`;
 if(prop=="A"){const ok=!inc&&w.length;t=ok?`${pl(w.length,"proyecto cambiará","proyectos cambiarán")}`:n?pl(n,"proyecto seleccionado","proyectos seleccionados"):"Ningún proyecto seleccionado";
  s=H+(inc&&!n&&chg.length==1&&!chg[0].v[chg[0].g]?"Elige el cambio arriba y haz clic en las filas.":inc?miss+".":!n?"Haz clic en las filas que quieras cambiar.":!w.length?"Ya tienen ese valor.":(n-w.length?`${n-w.length} ya ${n-w.length==1?"tiene":"tienen"} ese valor. `:"")+(back(w)?`${back(w)} ${back(w)==1?"volverá":"volverán"} a Borrador.`:""));b=cx+btn("save",ok?`Guardar ${pl(w.length,"borrador","borradores")}`:"Guardar",ok)}
 if(prop=="B"){t=step<3?(n?pl(n,"proyecto seleccionado","proyectos seleccionados"):"Ningún proyecto seleccionado"):pl(w.length,"proyecto cambiará","proyectos cambiarán");s=step==1?H+(n?"":"Haz clic en las filas que quieras cambiar."):step==2?(!chg.length?"Marca al menos un dato.":inc?miss+".":""):"";
  b=cx+(step>1?'<button class="btn" data-m="prev">Atrás</button>':"")+(step<3?btn("next","Siguiente",step==1?n:chg.length&&!inc):btn("save",`Guardar ${pl(w.length,"borrador","borradores")}`,w.length))}
 if(prop=="C"){const ids=Object.keys(draft),e=errsC().length;t=ids.length?`${pl(ids.length,"proyecto cambiará","proyectos cambiarán")}`:"Sin cambios todavía";const bk=back(ids.map(byId));s=e?`${pl(e,"celda por completar","celdas por completar")}, en rojo.`:bk?`${bk} ${bk==1?"volverá":"volverán"} a Borrador.`:"";b=`<button class="btn" data-m="undo" ${hist.length?"":"disabled"}>Deshacer</button>`+cx+(e?btn("fix","Ir a la celda pendiente",1):btn("save",ids.length?`Guardar ${pl(ids.length,"borrador","borradores")}`:"Guardar",ids.length))}
 $("#mf").innerHTML=`<div role="status"><b>${t}</b><small>${s}</small></div>${b}`}
/* Entrar, salir y guardar */
function clear(){sel=new Set();only=false;step=1;last=null;draft={};hist=[];gs={a:[0,0],b:[0,0]};ge=null;chg=prop=="A"?[{g:"resp",v:{}}]:[]}
function enter(){if(ed)one();mode=true;clear();$("#live").innerHTML="";render();$("#scroll").scrollTop=0;if(prop=="A")$('[data-k="resp"]').focus();if(prop=="C")$("#scroll").focus()}
function exit(){const dirty=prop=="C"?Object.keys(draft).length:sel.size,keep={sel,step,chg,draft,hist};mode=false;clear();render();$("#multi").focus();if(dirty)toast("Saliste sin guardar.",()=>{mode=true;({sel,step,chg,draft,hist}=keep);render();$("#live").innerHTML=""},"Volver a la edición")}
function commit(rows){const old=rows.map(([p])=>({...p}));rows.forEach(([p,o])=>Object.assign(p,o,{estado:"Borrador"}));mode=false;ed=null;clear();render();toast(`${pl(rows.length,"proyecto guardado","proyectos guardados")} como borrador.`,()=>{old.forEach(o=>Object.assign(byId(o.id),o));render();toast("Se deshicieron los cambios.")})}
function save(){if(prop=="C")return commit(Object.entries(draft).map(([i,o])=>[byId(i),o]));const v=V();commit(S().filter(p=>dif(p,v).length).map(p=>[p,v]))}
/* Edición individual, igual que hoy */
function start(id,k){ed={id,v:{...byId(id)}};render();const c=$(`[data-e="${k||"avance"}"]`);(c&&!c.disabled?c:$('[data-e="avance"]')).focus()}
function one(){const p=byId(ed.id),d=F.map(f=>f.k).filter(k=>String(p[k])!==String(ed.v[k])),o=Object.fromEntries(d.map(k=>[k,ed.v[k]]));ed=null;d.length?commit([[p,o]]):render()}
/* Propuesta C: planilla */
const GK=COLS.flatMap(c=>c.slice(1));let gs={a:[0,0],b:[0,0]},ge=null,ids=[],drag=null;
const cur=id=>({...byId(id),...draft[id]});
const errsC=()=>Object.keys(draft).flatMap(id=>{const o=cur(id);return["causa","vmulta","ecat"].filter(k=>lack(k,o)).map(k=>[+id,k])});
const box=()=>[Math.min(gs.a[0],gs.b[0]),Math.min(gs.a[1],gs.b[1]),Math.max(gs.a[0],gs.b[0]),Math.max(gs.a[1],gs.b[1])];
const cell=(r,c)=>document.getElementById(`g${r}_${c}`);
function grid(L){ids=L.map(p=>p.id);const m=Math.max(0,ids.length-1);["a","b"].forEach(x=>gs[x][0]=Math.min(gs[x][0],m));const E=new Set(errsC().map(e=>e.join()));
 $("#scroll").innerHTML=`<table class="grid"><thead><tr><th class="eye"></th><th class="sol" style="left:28px">N° Solución</th><th>Cliente</th><th>Estado GIT</th>${GK.map(k=>`<th>${FK[k].l}</th>`).join("")}</tr></thead><tbody>${L.map((p,r)=>{const o=cur(p.id);return`<tr>${eyeTd(p)}<td class="sol" style="left:28px">${p.sol}</td><td class="cl">${esc(p.cli)}</td><td>${tag(p.estado)}</td>${GK.map((k,c)=>{const b=E.has(p.id+","+k);return`<td id="g${r}_${c}" data-g="${r},${c}" title="${esc(show(k,o[k]))}" class="gc ${b?"bad":draft[p.id]&&k in draft[p.id]?"ch":""}">${b?"Falta completar":o[k]===""?"":esc(show(k,o[k]))}</td>`}).join("")}</tr>`}).join("")||`<tr><td colspan="18" class="empty">Ningún proyecto coincide con los filtros.</td></tr>`}</tbody></table>`;paint()}
function paint(to){document.querySelectorAll(".rg,.act,.fp").forEach(t=>t.classList.remove("rg","act","fp"));document.querySelectorAll(".h,.dd").forEach(x=>x.remove());if(!ids.length)return;const[r0,c0,r1,c1]=box();
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(r0!=r1||c0!=c1)cell(r,c)?.classList.add("rg");
 const a=cell(...gs.a);a?.classList.add("act");if(a&&r0==r1&&c0==c1&&FK[GK[c0]].t=="sel")a.insertAdjacentHTML("beforeend",'<button class="dd" tabindex="-1" aria-label="Ver opciones">▾</button>');
 const z=cell(r1,c1);if(z){z.classList.add("act");if(r0!=r1||c0!=c1)z.style.boxShadow="";z.insertAdjacentHTML("beforeend",'<span class="h" title="Arrastra para rellenar"></span>')}
 if(to!=null)for(let r=Math.min(to,r0);r<=Math.max(to,r1);r++)if(r<r0||r>r1)for(let c=c0;c<=c1;c++)cell(r,c)?.classList.add("fp")}
function put(id,k,v){const f=FK[k],o=cur(id);v=String(v??"").trim();if(f.t=="date"){const m=v.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/);if(m)v=`${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`;if(v&&!/^\d{4}-\d\d-\d\d$/.test(v))return 0}
 if(k=="vmulta"){v=v.replace(/[$.\s]/g,"");if(o.multa!="Sí")return v=="0"||v===""?1:0;if(v&&!/^\d+$/.test(v))return 0}if(k=="tel"&&v&&!/^\d+$/.test(v))return 0;
 if(f.t=="sel"){const a=optsOf(k,o),h=a.find(x=>x.toLowerCase()==v.toLowerCase());if(v&&!h||!v&&a.length)return!v&&!o[k]?1:0;v=h||""}
 if(f.max)v=v.slice(0,f.max);if(String(o[k])===v)return 1;setV(o,k,v,byId(id).vmulta);const d={};GK.forEach(x=>{if(String(o[x])!==String(byId(id)[x]))d[x]=o[x]});Object.keys(d).length?draft[id]=d:delete draft[id];return 1}
function act(fn){const b=JSON.stringify(draft),no=fn();if(JSON.stringify(draft)!=b)hist.push(b);render();if(no)toast(`${pl(no,"celda no cambió","celdas no cambiaron")}: el valor no es válido ahí. Una causa solo sirve para su responsabilidad.`)}
const undo=()=>{if(hist.length){draft=JSON.parse(hist.pop());render()}};
function fill(to){const[r0,c0,r1,c1]=box(),h=r1-r0+1,src=[];for(let r=r0;r<=r1;r++)src.push(cur(ids[r]));act(()=>{let no=0;for(let r=Math.min(to,r0);r<=Math.max(to,r1);r++)if(r<r0||r>r1)for(let c=c0;c<=c1;c++)no+=!put(ids[r],GK[c],src[(((r-r0)%h)+h)%h][GK[c]]);return no});gs={a:[Math.min(to,r0),c0],b:[Math.max(to,r1),c1]};paint()}
function openE(ch){const[r,c]=gs.a,k=GK[c],id=ids[r],t=cell(r,c),o=cur(id);if(!t||ge)return;gs.b=[r,c];paint();
 if((k=="vmulta"&&o.multa!="Sí")||(FK[k].parent&&!optsOf(k,o).length))return toast(k=="vmulta"?'Primero cambia Multa a "Sí".':"Esta celda no aplica para el valor elegido.");
 ge={r,c,k,id};t.className="gc edt";t.innerHTML=ctl(k,o,'id="ge"');const e=$("#ge");if(ch!=null&&FK[k].t!="sel"&&FK[k].t!="date")e.value=ch;e.focus();if(FK[k].t=="sel")try{e.showPicker()}catch{}else if(ch==null)e.select?.()}
function closeE(ok,dr=0,dc=0){if(!ge)return;const{r,c,k,id}=ge,v=$("#ge").value;ge=null;gs.a=[Math.max(0,Math.min(ids.length-1,r+dr)),Math.max(0,Math.min(GK.length-1,c+dc))];gs.b=[...gs.a];ok&&!(FK[k].t=="sel"&&!v)?act(()=>!put(id,k,v)):render();$("#scroll").focus({preventScroll:true})}
const isC=()=>mode&&prop=="C";
function reveal(){const t=cell(...gs.b),s=$("#scroll");if(!t)return;const a=t.getBoundingClientRect(),b=s.getBoundingClientRect(),L=b.left+150;if(a.top<b.top+42)s.scrollTop-=b.top+42-a.top;if(a.bottom>b.bottom)s.scrollTop+=a.bottom-b.bottom+4;if(a.left<L)s.scrollLeft-=L-a.left;if(a.right>b.right)s.scrollLeft+=a.right-b.right+4}
const sc=$("#scroll");let pt=null,iv;
sc.addEventListener("pointerdown",e=>{if(!isC()||e.target.closest("[data-eye],#ge"))return;const t=e.target.closest("[data-g]");if(!t)return;const p=t.dataset.g.split(",").map(Number);
 if(e.target.className=="h"){drag={f:1,to:box()[2]};e.preventDefault()}else if(e.target.className=="dd"){e.preventDefault();return openE()}
 else{if(ge){closeE(true)}if(e.shiftKey)gs.b=p;else gs={a:p,b:[...p]};drag={};paint();e.preventDefault();sc.focus({preventScroll:true})}
 pt=[e.clientX,e.clientY];clearInterval(iv);iv=setInterval(()=>{const b=sc.getBoundingClientRect();if(pt[1]>b.bottom-24)sc.scrollTop+=14;else if(pt[1]<b.top+44)sc.scrollTop-=14;else return;over()},40)});
function over(){if(!drag)return;const b=sc.getBoundingClientRect(),t=document.elementFromPoint(pt[0],Math.max(b.top+46,Math.min(pt[1],b.bottom-20)))?.closest("[data-g]");if(!t)return;const p=t.dataset.g.split(",").map(Number);if(drag.f){if(drag.to!=p[0]){drag.to=p[0];paint(p[0])}}else if(gs.b.join()!=p.join()){gs.b=p;paint()}}
document.addEventListener("pointermove",e=>{if(drag){pt=[e.clientX,e.clientY];over()}});
document.addEventListener("pointerup",()=>{clearInterval(iv);const d=drag;drag=null;if(d?.f){const[r0,,r1]=box();d.to<r0||d.to>r1?fill(d.to):paint()}});
sc.addEventListener("dblclick",e=>{if(isC()&&e.target.closest("[data-g]")&&!e.target.closest(".h,#ge"))openE()});
sc.addEventListener("keydown",e=>{if(!isC())return;if(ge){if(e.key=="Escape"){e.preventDefault();closeE(false)}if(e.key=="Enter"&&!e.shiftKey){e.preventDefault();closeE(true,1)}if(e.key=="Tab"){e.preventDefault();closeE(true,0,e.shiftKey?-1:1)}return}
 if(e.target!=sc)return;const D={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key],M=e.metaKey||e.ctrlKey;
 if(M&&e.key.toLowerCase()=="z"){e.preventDefault();return undo()}
 if(D){e.preventDefault();const f=e.shiftKey?gs.b:gs.a,p=[Math.max(0,Math.min(ids.length-1,f[0]+D[0])),Math.max(0,Math.min(GK.length-1,f[1]+D[1]))];gs.b=p;if(!e.shiftKey)gs.a=[...p];paint();return reveal()}
 if(e.key=="Enter"||e.key=="F2"){e.preventDefault();openE()}else if(e.key.length==1&&!M&&!e.altKey){e.preventDefault();openE(e.key)}});
sc.addEventListener("focusout",e=>{if(ge&&e.target.id=="ge")setTimeout(()=>{if(ge&&document.activeElement?.id!="ge"&&document.hasFocus())closeE(true)})});
document.addEventListener("copy",e=>{if(!isC()||ge||document.activeElement!=sc)return;const[r0,c0,r1,c1]=box(),o=[];for(let r=r0;r<=r1;r++)o.push(GK.slice(c0,c1+1).map(k=>String(cur(ids[r])[k]).replace(/[\t\n]+/g," ")).join("\t"));e.clipboardData.setData("text/plain",o.join("\n"));e.preventDefault()});
document.addEventListener("paste",e=>{if(!isC()||ge||document.activeElement!=sc)return;e.preventDefault();const T=e.clipboardData.getData("text/plain").replace(/\r/g,"").replace(/\n$/,"").split("\n").map(l=>l.split("\t")),[r0,c0,r1,c1]=box(),R=Math.max(r1-r0+1,T.length),W=Math.max(c1-c0+1,T[0].length);
 act(()=>{let no=0;for(let r=0;r<R&&r0+r<ids.length;r++)for(let c=0;c<W&&c0+c<GK.length;c++)no+=!put(ids[r0+r],GK[c0+c],T[r%T.length][c%T[0].length]);return no});gs={a:[r0,c0],b:[Math.min(ids.length-1,r0+R-1),Math.min(GK.length-1,c0+W-1)]};paint()});
/* Eventos generales */
function toggle(id,shift){const L=list().map(p=>p.id),on=!sel.has(id);if(shift&&last!=null&&L.includes(last)){const[a,b]=[L.indexOf(last),L.indexOf(id)].sort((x,y)=>x-y);L.slice(a,b+1).forEach(i=>sel.add(i))}else on?sel.add(id):sel.delete(id);last=id;const x=sc.scrollLeft,y=sc.scrollTop;render(true);sc.scrollLeft=x;sc.scrollTop=y}
document.addEventListener("click",e=>{const t=e.target;if(t.closest("dialog,.toast"))return;const y=t.closest("[data-eye]");if(y)return details(+y.dataset.eye);const r=t.closest("tr[data-r]"),id=r&&+r.dataset.r;
 if(picking()){if(r){if(!t.closest("input"))e.preventDefault();toggle(id,e.shiftKey);$(`[data-id="${id}"]`)?.focus({preventScroll:true})}return}
 if(mode)return;if(ed&&id==ed.id)return;if(ed)one();if(r)byId(id).estado=="Cerrado"?details(id):start(id,t.closest("td")?.dataset.c)},true);
document.addEventListener("keydown",e=>{if(!ed||mode)return;if(e.key=="Escape"){ed=null;render()}if(e.key=="Enter"&&(e.ctrlKey||e.metaKey))one()});
sc.addEventListener("change",e=>{if(e.target.id=="all"){const L=list();L.forEach(p=>e.target.checked?sel.add(p.id):sel.delete(p.id));render(true);$("#all")?.focus()}
 const o=e.target.dataset.opt;if(o){e.target.checked?chg.push({g:o,v:{}}):chg=chg.filter(c=>c.g!=o);render();($(`[data-k="${o}"]`)||$(`[data-opt="${o}"]`)).focus()}});
document.addEventListener("input",e=>{const d=e.target.dataset;
 if(d.e&&ed){setV(ed.v,d.e,e.target.value,byId(ed.id).vmulta);if(e.target.tagName=="SELECT"){render();$(`[data-e="${d.e}"]`).focus()}}
 if(d.k){setV(chg[d.i].v,d.k,e.target.value);const s=e.target.tagName=="SELECT",x=sc.scrollLeft,y=sc.scrollTop;render(!s);sc.scrollLeft=x;sc.scrollTop=y;if(s)$(`[data-k="${d.k}"]`).focus()}
 if(d.gi){chg[d.gi]={g:e.target.value,v:{}};render();$(`[data-k="${chg[d.gi].g}"]`).focus()}});
$("#chg").addEventListener("click",e=>{const d=e.target.dataset;if("add"in d){const g=G.find(g=>!chg.some(c=>c.g==g[0]))[0];chg.push({g,v:{}});render();$(`[data-gi="${chg.length-1}"]`).focus()}if(d.del){chg.splice(d.del,1);render();$('[data-gi="0"]').focus()}});
sc.addEventListener("click",e=>{const r=e.target.dataset.rm;if(r){sel.delete(+r);const y=sc.scrollTop;render();sc.scrollTop=y;$("#pt3").focus({preventScroll:true})}});
$("#head").onclick=e=>{const t=e.target.dataset.tab;if(t){tab=t;page=0;render()}};
$("#mf").onclick=e=>{const m=e.target.dataset.m;if(m=="exit")exit();if(m=="save")save();if(m=="undo"){undo();sc.focus()}if(m=="next"||m=="prev"){step+=m=="next"?1:-1;only=false;render();sc.scrollTop=0;$("#pt3")?.focus()}
 if(m=="fix"){const[id,k]=errsC()[0];if(!ids.includes(id)){["q","fE","fR"].forEach(i=>$("#"+i).value="");render()}gs.a=[ids.indexOf(id),GK.indexOf(k)];gs.b=[...gs.a];paint();reveal();sc.focus({preventScroll:true})}};
["q","fE","fR"].forEach(i=>$("#"+i).addEventListener("input",()=>{page=0;gs={a:[0,0],b:[0,0]};render(true)}));
$("#clr").onclick=()=>{["q","fE","fR"].forEach(i=>$("#"+i).value="");page=0;render(true)};
$("#allB").onclick=()=>{const L=list(),all=L.every(p=>sel.has(p.id));L.forEach(p=>all?sel.delete(p.id):sel.add(p.id));if(!sel.size)only=false;render(true)};
$("#onlyB").onclick=()=>{only=!only;render(true)};$("#multi").onclick=enter;
$("#send").onclick=()=>toast(`Hay ${pl(P.filter(p=>p.estado=="Borrador").length,"borrador","borradores")}. En esta maqueta no se envía nada a GIT.`);
$("#prev").onclick=()=>{page--;render()};$("#next").onclick=()=>{page++;render()};
function reset(){P.splice(0,P.length,...JSON.parse(INIT));mode=false;ed=null;tab="A";page=0;["q","fE","fR"].forEach(i=>$("#"+i).value="");$("#live").innerHTML="";clear();render()}
document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{prop=b.dataset.p;reset()});$("#rst").onclick=()=>{reset();toast("Datos reiniciados.")};
function details(id){const p=byId(id);$("#pw").innerHTML=`<div class="ph"><div><h2 id="pt" tabindex="-1">${p.sol}</h2><p>${esc(p.cli)}</p></div><button class="btn" data-a="close">Cerrar</button></div><div class="pb"><div class="note i">Aquí va el panel de detalles que Nexo ya tiene. No cambia.</div>${F.map(f=>`<div class="f"><b>${f.l}</b><span>${esc(show(f.k,p[f.k]))}</span></div>`).join("")}</div>`;$("#panel").showModal();$("#pt").focus()}
$("#panel").onclick=e=>{if(e.target.id=="panel"||e.target.dataset.a)$("#panel").close()};
let tm;function toast(m,fn,l="Deshacer"){clearTimeout(tm);$("#live").innerHTML=`<div class="toast"><span>${m}</span>${fn?`<button class="link" id="undo">${l}</button>`:""}<button class="link" id="tx">Cerrar</button></div>`;if(fn)$("#undo").onclick=fn;$("#tx").onclick=()=>{$("#live").innerHTML=""};tm=setTimeout(()=>$("#live").innerHTML="",fn?15000:7000)}
clear();render();
