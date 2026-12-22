/* Agrupar en cadena: hasta 3 niveles, con los mismos campos de los filtros */
let gniv=[],gab=new Set(),og=0;const GMAX=3;
const GN={estado:["estado","estados"],resp:["responsabilidad","responsabilidades"],avance:["avance","avances"],facc:["plazo","plazos"],term:["termómetro","termómetros"],multa:["grupo","grupos"],cat:["categoría","categorías"]};
const AG=FD.map(f=>({k:f.g,l:f.l,i:f.i,c:f.c,v:f.lv[0].v,o:f.lv[0].o,n:GN[f.g]}));
AG.splice(1,0,{k:"quieto",l:"Sin cambios",i:"hourglass-split",c:"#455a64",n:["rango","rangos"],v:p=>{const d=dd(p.act);return p.estado=="Borrador"?"Con borrador pendiente":d>=15?"15+ días":d>=7?"7 a 14 días":d>=3?"3 a 6 días":"Menos de 3 días"},o:["15+ días","7 a 14 días","3 a 6 días","Menos de 3 días","Con borrador pendiente"]});
const tras=(k,x)=>AG.splice(AG.findIndex(a=>a.k==k)+1,0,x);
tras("resp",{k:"causa",l:"Tipo de causa",i:"diagram-2",c:"#0277bd",n:["causa","causas"],v:p=>p.causa});
tras("cat",{k:"ecat",l:"Estado de la categoría",i:"tags",c:"#2e7d6b",n:["estado","estados"],v:p=>p.ecat});
AG.push({k:"cli",l:"Cliente",i:"person",c:"#37474f",n:["cliente","clientes"],v:p=>p.cli});
const SUG={resp:"causa",cat:"ecat"},ga=k=>AG.find(a=>a.k==k),gval=(p,i)=>ga(gniv[i]).v(p)||"Sin dato",claves=p=>{let k="";return gniv.map((_,i)=>k=i?k+SEP+gval(p,i):gval(p,0))},abreP=p=>claves(p).forEach(k=>gab.add(k)),hondo=k=>k.split(SEP).length-1;
const comp=(a,b,i)=>{const x=gval(a,i),y=gval(b,i),o=ga(gniv[i]).o,ix=v=>{const n=o.indexOf(v);return n<0?999:n};return(o?ix(x)-ix(y):0)||x.localeCompare(y,"es")};
function agrupa(L){return gniv.length?L.sort((a,b)=>{for(let i=0;i<gniv.length;i++){const c=comp(a,b,i);if(c)return c}return 0}):L}
const visibles=L=>gniv.length?L.filter(p=>claves(p).every(k=>gab.has(k))):L;
/* abre un grupo y sigue mientras tenga un solo subgrupo */
function despliega(k){gab.add(k);const n=hondo(k)+1;if(n>=gniv.length)return;const h=new Set(list().map(claves).filter(c=>c[n-1]==k).map(c=>c[n]));if(h.size==1)despliega([...h][0])}
function abre(){if(!gniv.length)return;const L=list(),h=new Set(L.map(p=>gval(p,0)));if($("#q").value.trim())L.forEach(abreP);else if(h.size==1)despliega([...h][0])}
const ORDE=["Error","Sin actualizar","Borrador","Pendiente GIT","Cargado en GIT","Cerrado","Cancelado"];
function cabeza(key,G,pick){const h=hondo(key),d=ga(gniv[h]),v=key.split(SEP).pop(),sig=ga(gniv[h+1]),nc=sig?new Set(G.map(p=>gval(p,h+1))).size:0,ab=gab.has(key),n=G.filter(p=>sel.has(p.id)).length,car=(d.k=="term"||d.k=="multa")&&CARA[v];
 const res=gniv.slice(0,h+1).includes("estado")?"":ORDE.map(e=>[e,G.filter(p=>est(p)==e).length]).filter(x=>x[1]).map(([e,c])=>`<span><i style="background:${EC[e]}"></i><b>${c}</b> ${e}</span>`).join("");
 return`<tr class="gr ${ab?"ab":""} ${h?"sub n"+(h+1):""}" style="--fc:${d.c};--h:${h}"><td colspan="20"><div class="gh">${pick?`<label><input type="checkbox" data-gc="${esc(key)}" ${n==G.length?"checked":""} ${n&&n<G.length?'data-ind="1"':""} aria-label="Seleccionar los ${G.length} de ${esc(v)}"></label>`:""}<button type="button" data-gt="${esc(key)}" aria-expanded="${ab}" title="${d.l}: ${esc(v)}">${ico("chevron-right")}<span class="gn">${d.k=="estado"?tag(v):car?`<i class="bi bi-${car[0]}" style="color:${car[1]}"></i>${d.k=="multa"?(v=="Sí"?"Con multa":"Sin multa"):v}`:esc(v)}</span><span class="gc2">${pl(G.length,"proyecto","proyectos")}${nc?` · ${pl(nc,...sig.n)}`:""}</span>${pick&&n?`<span class="gs">${pl(n,"seleccionado","seleccionados")}</span>`:""}<span class="ge">${res}</span></button></div></td></tr>`}
function filas(L,pick,fn){let i=0;const nivel=(X,h)=>{if(h>=gniv.length)return X.map(p=>fn(p,i++)).join("");const m=new Map();X.forEach(p=>{const k=claves(p)[h];m.has(k)?m.get(k).push(p):m.set(k,[p])});return[...m].map(([k,G])=>cabeza(k,G,pick)+(gab.has(k)?nivel(G,h+1):"")).join("")};return nivel(L,0)}
function gmenu(i){const act=gniv[i],s=i&&SUG[gniv[i-1]],L=AG.filter(a=>a.k==act||!gniv.includes(a.k)),op=a=>`<button type="button" role="menuitemradio" aria-checked="${a.k==act}" data-gv="${a.k}"><i class="bi bi-${a.i}" style="color:${a.c}"></i><span>${a.l}</span>${a.k==act?ico("check-lg"):""}</button>`,S=L.filter(a=>a.k==s);
 return`<span class="omenu" role="menu"><small>${i?`Dentro de ${ga(gniv[i-1]).l.toLowerCase()}`:"Agrupar por"}</small>${S.length?S.map(op).join("")+"<hr>":""}${L.filter(a=>!S.includes(a)).map(op).join("")}${act?`<hr><button type="button" role="menuitem" data-gq>${ico("x-lg")}<span>Quitar ${gniv.length>1?"este nivel":"la agrupación"}</span></button>`:""}</span>`}
function bAgr(){const n=gniv.length,niv=(i,b)=>`<span class="gl">${b}${og==i+1?gmenu(i):""}</span>`,at=i=>`type="button" data-ag="${i}" aria-haspopup="menu" aria-expanded="${og==i+1}"`;
 return`<span class="ord agr ${og?"abierto":""} ${n?"activo":""}" ${n?`style="--fc:${ga(gniv[0]).c}"`:""} role="group" aria-label="Agrupar proyectos">${n?gniv.map((k,i)=>niv(i,`<button ${at(i)} title="Cambiar o quitar este nivel" aria-label="Agrupar por ${ga(k).l.toLowerCase()}">${i?ico("chevron-right"):ico("list-nested")}<b style="color:${ga(k).c}">${ga(k).l}</b></button>`)).join("")+(n<GMAX?niv(n,`<button ${at(n)} class="mas" title="Agrupar dentro de ${ga(gniv[n-1]).l.toLowerCase()}">${ico("chevron-right")}+ Luego por</button>`):"")+`<button type="button" data-gx aria-label="Dejar de agrupar" title="Dejar de agrupar">✕</button>`:niv(0,`<button ${at(0)}>${ico("list-nested")}<b>Sin agrupar</b></button>`)}</span>`}
const gkeep=f=>{const s=$("#scroll"),x=s.scrollLeft,y=s.scrollTop;gs={a:[0,0],b:[0,0]};render(true);s.scrollLeft=x;s.scrollTop=y;f&&$(f)?.focus({preventScroll:true})};
const sq=v=>`"${v.replace(/["\\]/g,"\\$&")}"`;
const gset=(L,i)=>{gniv=L;gab=new Set([...gab].filter(k=>hondo(k)<i));og=0;fo=null;frun()},gfoco=i=>($(`[data-ag="${i}"]`)||$("[data-ag]")).focus({preventScroll:true});
function gclick(e){const q=s=>e.target.closest(s),t=q("[data-gt]"),v=q("[data-gv]"),b=q("[data-gb]"),a=q("[data-ag]");
 if(t){const k=t.dataset.gt;gab.has(k)?gab.delete(k):despliega(k);gkeep(`[data-gt=${sq(k)}]`);return true}
 if(v){const i=og-1,L=[...gniv];if(L[i]==v.dataset.gv){gclose(true);return true}L[i]=v.dataset.gv;gset(L,i);gfoco(i);return true}
 if(b){gset([...gniv,b.dataset.gb],gniv.length);gfoco(gniv.length-1);return true}
 if(q("[data-gq]")){const i=og-1;gset(gniv.filter((_,x)=>x!=i),i);gfoco(Math.max(0,i-1));return true}
 if(q("[data-gx]")){gset([],0);gfoco(0);return true}
 if(a){const i=+a.dataset.ag+1;og=og==i?0:i;oo=false;fbar();if(og){const m=$(".agr .omenu");if(m.getBoundingClientRect().right>innerWidth-24){m.style.left="auto";m.style.right="0"}(m.querySelector('[aria-checked="true"]')||m.querySelector("button")).focus({preventScroll:true});m.scrollIntoView({block:"nearest"})}else gfoco(i-1);return true}}
const gclose=f=>{if(!og)return;const i=og-1;og=0;fbar();if(f)gfoco(i)};
document.addEventListener("pointerdown",e=>{if(og&&!e.target.closest(".agr"))gclose()});
document.addEventListener("keydown",e=>{if(og&&e.key=="Escape"){e.preventDefault();gclose(true)}});
$("#scroll").addEventListener("change",e=>{const v=e.target.dataset.gc;if(v===undefined)return;list().filter(p=>claves(p).includes(v)).forEach(p=>e.target.checked?sel.add(p.id):sel.delete(p.id));if(!sel.size)only=false;gkeep(`[data-gc=${sq(v)}]`)});
const gancho=()=>$("#scroll").style.setProperty("--sw",$("#scroll").clientWidth+"px");addEventListener("resize",gancho);
