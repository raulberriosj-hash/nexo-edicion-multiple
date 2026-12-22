/* Propuesta A: etiquetas de cambio y ventana flotante */
let open=null;
const GI={resp:"people",avance:"graph-up-arrow",com:"chat-left-text",facc:"calendar3",acc:"lightning-charge",multa:"cash-coin",ult:"clock-history",tel:"telephone",nom:"person",term:"thermometer-half",cat:"tag"},gi=g=>`<i class="bi bi-${GI[g]}" aria-hidden="true"></i>`;
const SHORT={resp:"Responsabilidad",cat:"Categoría",ult:"Últ. contacto",nom:"Contacto"},gl=g=>SHORT[g]||GM[g][1],ci=g=>chg.findIndex(c=>c.g==g),used=c=>gks(c.g).some(k=>String(c.v[k]??"")!=="");
const isList=k=>FK[k].t=="sel";
function chipTxt(c){const b=bad(c);if(b)return used(c)?`Falta ${b=="tel"?"un número válido":FK[b].l.toLowerCase()}`:"Elige un valor";return gks(c.g).filter(k=>c.v[k]!==""&&!(k=="vmulta"&&c.v.multa!="Sí")).map(k=>show(k,c.v[k])).join(" · ")}
function chips(){const free=G.filter(g=>ci(g[0])<0);$("#chips").classList.toggle("muchos",chg.length>4);
 $("#chips").innerHTML=!chg.length?free.map(g=>`<button type="button" class="campo" data-ab="${g[0]}">${gi(g[0])}${g[0]=="ult"?gl("ult"):g[1]}</button>`).join(""):chg.map(c=>`<div class="chip ${open==c.g?"abierto":""} ${bad(c)?"falta":""}"><button type="button" data-ab="${c.g}" aria-expanded="${open==c.g}" title="${esc(gl(c.g)+": "+chipTxt(c))}">${gi(c.g)}<span>${gl(c.g)}</span><b>${esc(chipTxt(c))}</b></button><button type="button" class="chip-x" data-rmc="${c.g}" aria-label="Quitar cambio de ${gl(c.g)}">✕</button></div>`).join("")+(free.length?`<button type="button" class="campo mas" data-ab="menu" aria-expanded="${open=="menu"}">+ Agregar otro cambio</button>`:"")}
function pop(){const P0=$("#pop");P0.hidden=!open;if(!open){P0.innerHTML="";return}
 if(open=="menu")P0.innerHTML=`<div class="pop-t">Agregar otro cambio</div><div class="menu-c">${G.filter(g=>ci(g[0])<0).map(g=>`<button type="button" data-ab="${g[0]}">${gi(g[0])}${g[0]=="ult"?gl("ult"):g[1]}</button>`).join("")}</div>`;
 else{const i=ci(open),c=chg[i],ks=gks(open);
  P0.innerHTML=`<div class="cols">${ks.map(k=>{const o=optsOf(k,c.v);if(k=="vmulta"&&c.v.multa!="Sí")return"";
   if(isList(k)){const par=FK[k].parent;return`<div class="col"><div class="pop-t">${FK[k].l}</div><div class="ops" data-col="${k}">${par&&!c.v[par]?`<p>Primero elige ${FK[par].l.toLowerCase()}.</p>`:!o.length?"<p>No aplica para esta opción.</p>":o.map(x=>`<button type="button" data-o="${esc(x)}" data-ok="${k}" aria-pressed="${c.v[k]===x}">${esc(x)}</button>`).join("")}</div></div>`}
   return`<div class="col txt"><label class="pop-t">${FK[k].l}${ctl(k,c.v,`data-i="${i}" data-k="${k}"`)}</label>${FK[k].txt?"<p>Reemplaza lo que ya tengan los proyectos seleccionados.</p>":""}</div>`}).join("")}</div>${ks.every(isList)?"":'<div class="pop-f"><button type="button" class="btn-enviar-git ok" data-listo>Listo</button></div>'}`}
 const a=$(open=="menu"?'#chips [data-ab="menu"]':`#chips [data-ab="${open}"]`),R=$("#chg").getBoundingClientRect(),b=a?.getBoundingClientRect();if(b){P0.style.left=Math.max(0,Math.min(b.left-R.left,R.width-P0.offsetWidth))+"px";P0.style.top=b.bottom-R.top+6+"px"}}
function card(keep){chips();if(!keep)pop()}
function shut(focus){if(!open)return;const g=open;open=null;chg=chg.filter(used);card();foot();if(focus)($(`#chips [data-ab="${g}"]`)||$("#chips button"))?.focus()}
function openC(g){if(open&&open!="menu"&&open!=g)chg=chg.filter(c=>c.g==g||used(c));if(g!="menu"&&ci(g)<0)chg.push({g,v:{}});open=g;card();foot();const p=$("#pop");(p.querySelector('[aria-pressed="true"]')||p.querySelector("button,input,textarea"))?.focus({preventScroll:true})}
const redo=()=>{const x=sc.scrollLeft,y=sc.scrollTop;render();sc.scrollLeft=x;sc.scrollTop=y};
$("#chg").addEventListener("click",e=>{const q=s=>e.target.closest(s),ab=q("[data-ab]"),o=q("[data-o]"),x=q("[data-rmc]");
 if(ab)return open==ab.dataset.ab?shut(true):openC(ab.dataset.ab);
 if(x){chg=chg.filter(c=>c.g!=x.dataset.rmc);open=null;redo();return $("#chips button").focus()}
 if(q("[data-listo]")){const c=chg[ci(open)],b=bad(c);return b&&used(c)?$(`#pop [data-k="${b}"]`)?.focus():shut(true)}
 if(o){const c=chg[ci(open)],k=o.dataset.ok,top=$("#pop .ops").scrollTop;setV(c.v,k,o.dataset.o);const next=GM[open][2]&&k==open&&(k!="multa"||c.v.multa=="Sí")&&(k=="multa"||optsOf(GM[open][2],c.v).length);
  if(next){redo();$("#pop .ops").scrollTop=top;($(`#pop [data-ok="${GM[open][2]}"]`)||$(`#pop [data-k="${GM[open][2]}"]`))?.focus({preventScroll:true})}else{const g=open;open=null;redo();$(`#chips [data-ab="${g}"]`).focus()}}});
document.addEventListener("keydown",e=>{if(!open)return;if(e.key=="Escape"){e.preventDefault();shut(true)}
 if(e.key=="Enter"&&e.target.matches("#pop input")){e.preventDefault();$("[data-listo]").click()}
 const col=e.target.closest("#pop .ops");if(col&&["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();const b=[...col.children];b[Math.max(0,Math.min(b.length-1,b.indexOf(e.target)+(e.key=="ArrowDown"?1:-1)))]?.focus()}});
