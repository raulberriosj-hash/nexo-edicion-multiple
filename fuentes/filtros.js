/* Filtros: solo tienen segundo nivel los campos que dependen de otro (causa, valor de multa, estado de categoría) */
const HOY=Date.parse("2026-12-22"),dd=s=>Math.round((HOY-Date.parse(s))/864e5),SEP="\u0001";
const FD=[
{g:"estado",l:"Estado",i:"flag",c:"#5b52e0",lv:[{k:"estado",l:"Estado GIT",ui:"badge",v:p=>est(p),o:["Error","Sin actualizar","Borrador","Pendiente GIT","Cargado en GIT","Cerrado","Cancelado"]}]},
{g:"resp",l:"Responsabilidad",i:"people",c:"#1565c0",lv:[{k:"resp",l:"Responsabilidad",v:p=>p.resp,o:Object.keys(CAUSAS)},{k:"causa",l:"Tipo de causa",s:"Causa",grp:1,v:p=>p.causa,o:r=>CAUSAS[r]||[],lock:"Elige una responsabilidad para ver sus causas."}]},
{g:"avance",l:"Avance",i:"graph-up-arrow",c:"#2e7d32",lv:[{k:"avance",l:"% de avance",ui:"barra",v:p=>p.avance,o:AV}]},
{g:"facc",l:"Fecha de acción",i:"calendar3",c:"#a85b00",lv:[{k:"facc",l:"Fecha de acción",ui:"fecha",v:p=>{const d=p.facc?dd(p.facc):null;return d===null?"Sin fecha":d>0?"Vencida":d==0?"Hoy":d>=-7?"Próximos 7 días":"Más adelante"},o:["Vencida","Hoy","Próximos 7 días","Más adelante","Sin fecha"]}]},
{g:"term",l:"Termómetro",i:"thermometer-half",c:"#c2410c",lv:[{k:"term",l:"Termómetro del cliente",ui:"cara",v:p=>p.term,o:["Enojado","Molesto","Tranquilo"]}]},
{g:"multa",l:"Multa",i:"cash-coin",c:"#ad1457",lv:[{k:"multa",l:"¿Tiene multa?",ui:"cara",uno:1,v:p=>p.multa,o:["Sí","No"]},{k:"vmulta",l:"Valor de la multa",s:"Valor",when:"Sí",ui:"monto",v:p=>+p.vmulta||0,lock:"Elige “Sí” para filtrar por valor."}]},
{g:"cat",l:"Categoría",i:"tag",c:"#00796b",lv:[{k:"cat",l:"Categoría",v:p=>p.cat,o:Object.keys(CATS)},{k:"ecat",l:"Estado de la categoría",s:"Estado",grp:1,v:p=>p.ecat,o:c=>CATS[c]||[],lock:"Elige una categoría para ver sus estados."}]}];
let flt={},fo=null;const fs=k=>flt[k]||[],fdef=g=>FD.find(f=>f.g==g),fOn=f=>fs(f.lv[0].k).length>0,fAny=()=>quieto||FD.some(fOn)||$("#q").value.trim()!=="";
const libre=f=>{const c=f.lv[1];return!!c&&(c.when?fs(f.lv[0].k).includes(c.when):fOn(f))};
function pasa(p,f,base){const a=f.lv[0],c=f.lv[1],A=fs(a.k),v=a.v(p);if(A.length&&!A.includes(v))return false;if(base||!c)return true;const C=fs(c.k);if(!C.length||(c.when&&v!=c.when))return true;if(c.ui=="monto")return c.v(p)>=+(C[0]||0)&&(!C[1]||c.v(p)<=+C[1]);
 if(c.grp){const own=C.filter(x=>x.startsWith(v+SEP));return!own.length||own.includes(v+SEP+c.v(p))}return C.includes(c.v(p))}
const enTexto=p=>{const q=$("#q").value.trim().toLowerCase();return!q||(p.sol+" "+p.cli).toLowerCase().includes(q)};
const filtra=(p,menos)=>inTab(p,tab)&&enTexto(p)&&(!quieto||menos=="quieto"||sinC(p,quieto))&&FD.every(f=>f===menos||pasa(p,f));
function clearF(){flt={};quieto=0;fo=null;$("#q").value="";fpop()}
function poda(f){const a=f.lv[0],c=f.lv[1];if(!c)return;if(!libre(f))delete flt[c.k];else if(c.grp)flt[c.k]=fs(c.k).filter(x=>fs(a.k).includes(x.split(SEP)[0]))}
const plata=n=>"$"+puntos(n),puntos=n=>String(n).replace(/\B(?=(\d{3})+$)/g,"."),tramo=([a,b])=>a&&b?`${plata(a)} a ${plata(b)}`:a?"Desde "+plata(a):"Hasta "+plata(b);
const corto=(k,a)=>{if(k=="vmulta")return tramo(a);const t=a[0].split(SEP).pop();return t.replace(/^(\d+%) - .*/,"$1")+(a.length>1?` +${a.length-1}`:"")};
const nota=a=>esc(a.map(x=>x.split(SEP).pop()).join(", "));
function fbar(){$("#fx").innerHTML=FD.map(f=>{const a=f.lv[0],c=f.lv[1],A=fs(a.k),C=c?fs(c.k):[],ab=fo==f.g;
 if(!A.length)return`<button type="button" class="fb" style="--fc:${f.c}" data-f="${f.g}" aria-haspopup="dialog" aria-expanded="${ab}"><span class="fi">${ico(f.i)}</span>${f.l}${ico("chevron-down")}</button>`;
 return`<div class="fcap ${ab?"abierto":""}" style="--fc:${f.c}" role="group" aria-label="Filtro ${f.l}"><button type="button" data-f="${f.g}" aria-expanded="${ab}" title="${f.l}: ${nota(A)}"><span class="fi">${ico(f.i)}</span><span>${f.l}</span><b>${esc(corto(a.k,A))}</b></button>${libre(f)?`<button type="button" class="sub ${C.length?"":"nuevo"}" data-f="${f.g}" data-sub="1" title="${C.length?c.l+": "+(c.ui=="monto"?tramo(C):nota(C)):"Afinar por "+c.l.toLowerCase()}">${ico("chevron-right")}${C.length?`<span>${c.s}</span><b>${esc(corto(c.k,C))}</b>`:`+ ${c.s}`}</button>`:""}<button type="button" class="chip-x" data-fx="${f.g}" aria-label="Quitar filtro ${f.l}">✕</button></div>`}).flatMap((x,i)=>i?[x]:[x,bQuieto()]).join("");$("#ordrow").hidden=!mode||prop=="B";
 document.querySelectorAll(".fr").forEach(x=>x.innerHTML="");const h=$(!mode||prop=="B"?"#sup .fr":"#ordrow .fr");if(h)h.innerHTML=rapidos();$("#fcount").innerHTML=(fAny()?`<span class="fres"><b>${P.filter(p=>filtra(p)).length}</b> de ${pl(P.filter(p=>inTab(p,tab)).length,"proyecto","proyectos")}</span><button type="button" class="lnk" id="clr">Limpiar filtros</button>`:"")}
const CARA={Enojado:["emoji-angry","#c62828"],Molesto:["emoji-frown","#b26a00"],Tranquilo:["emoji-smile","#2e7d32"],"Sí":["cash-coin","#ad1457"],No:["check-lg","#546e7a"]},FEC={Vencida:"#c62828",Hoy:"#e07b00","Próximos 7 días":"#1565c0","Más adelante":"#78909c","Sin fecha":"#b0bec5"};
function opc(L,val,txt,n){const on=fs(L.k).includes(val),u=L.ui,x=`data-fk="${L.k}" data-fv="${esc(val)}" role="${L.uno?"radio":"checkbox"}" aria-checked="${on}" ${n||on?"":"disabled"}`,N=`<em>${n}</em>`,ck=`<span class="ck">${ico("check-lg")}</span>`;
 if(u=="cara")return`<button type="button" class="cara" style="--cc:${CARA[txt][1]}" ${x}>${ico(CARA[txt][0])}<span>${txt}</span>${N}</button>`;
 if(u=="barra")return`<button type="button" class="barra" ${x}>${ck}<span>${esc(txt)}<i style="--w:${parseInt(txt)}%"></i></span>${N}</button>`;
 return`<button type="button" ${x}>${ck}<span>${u=="badge"?tag(txt):u=="fecha"?`<i class="punto" style="background:${FEC[txt]}"></i>${txt}`:esc(txt)}</span>${N}</button>`}
function monto(c,G){const [a="",b=""]=fs(c.k),V=G.map(c.v),mal=a&&b&&+a>+b,cj=(i,l,v,ph)=>`<label>${l}<span class="mon"><i>$</i><input inputmode="numeric" autocomplete="off" data-fm="${i}" value="${puntos(v)}" placeholder="${ph}" ${mal?'aria-invalid="true" aria-describedby="fmn"':""}></span></label>`;
 return`<div class="montos">${cj(0,"Desde",a,"Sin mínimo")}${cj(1,"Hasta",b,"Sin máximo")}</div><p class="mnota ${mal?"mal":""}" id="fmn" role="status">${mal?"“Desde” no puede ser mayor que “Hasta”.":V.length?`Las multas van de ${plata(Math.min(...V))} a ${plata(Math.max(...V))}.`:"No hay multas con los otros filtros."}</p>`}
/* monto libre: filtra mientras se escribe y conserva el cursor */
function finput(e){const i=e.target.dataset.fm;if(i===undefined)return;const el=e.target,tras=el.value.slice(el.selectionStart).replace(/\D/g,"").length,m=[...fs("vmulta")],o=[m[0]||"",m[1]||""];o[i]=el.value.replace(/\D/g,"").replace(/^0+(?=\d)/,"").slice(0,10);
 if(o[0]||o[1])flt.vmulta=o;else delete flt.vmulta;frun();const n=$(`[data-fm="${i}"]`);let x=n.value.length;for(let k=tras;k>0&&x>0;x--)if(/\d/.test(n.value[x-1]))k--;if(n.value[x-1]==".")x--;n.focus({preventScroll:true});n.setSelectionRange(x,x)}
function fpop(){const X=$("#fpop");X.hidden=!fo;if(!fo){X.innerHTML="";return}if(fo=="quieto")return popQuieto(X);const f=fdef(fo),[a,c]=f.lv,R=P.filter(p=>filtra(p,f)),fijo=a.ui=="cara"||a.ui=="barra";
 const one=a.o.map(o=>[o,R.filter(p=>a.v(p)==o).length]).filter(([o,n])=>fijo||n||fs(a.k).includes(o)).map(([o,n])=>opc(a,o,o,n)).join("");let two="";
 if(c&&!libre(f))two=`<div class="cerrado">${ico("lock")}<p>${c.lock}</p></div>`;
 else if(c&&c.ui=="monto")two=monto(c,R.filter(p=>a.v(p)==c.when));
 else if(c&&c.grp)two=`<div class="fops">${fs(a.k).map(g=>{const G=R.filter(p=>a.v(p)==g),k=fs(c.k).some(x=>x.startsWith(g+SEP));return`<div class="gt">${esc(g)}<small>${k?"solo las marcadas":"todas"}</small></div>`+[...new Set([...c.o(g),...G.map(c.v)])].map(o=>[o,G.filter(p=>c.v(p)==o).length]).filter(([o,n])=>n||fs(c.k).includes(g+SEP+o)).map(([o,n])=>opc(c,g+SEP+o,o,n)).join("")}).join("")}</div>`;
 else if(c){const G=R.filter(p=>c.when?a.v(p)==c.when:pasa(p,f,true));two=`<div class="fops">${c.o.map(o=>[o,G.filter(p=>c.v(p)==o).length]).filter(([o,n])=>n||fs(c.k).includes(o)).map(([o,n])=>opc(c,o,o,n)).join("")}</div>`}
 X.style.setProperty("--fc",f.c);X.setAttribute("aria-label","Filtrar por "+f.l);
 X.innerHTML=`<div class="fcols"><div class="fcol"><div class="ft">${ico(f.i)}${a.l}</div><div class="fops ${a.ui=="cara"?"caras":""}" ${a.uno?`role="radiogroup" aria-label="${a.l}"`:""}>${one||"<p>No hay proyectos para filtrar.</p>"}</div></div>${c?`<div class="fcol dos ${libre(f)?"libre":""}"><div class="ft">${ico("chevron-right")}${c.l}</div>${two}</div>`:""}</div><div class="fpie"><span role="status"><b>${P.filter(p=>filtra(p)).length}</b> ${P.filter(p=>filtra(p)).length==1?"proyecto":"proyectos"}</span>${gniv.includes(f.g)||gniv.length>=GMAX?"":`<button type="button" class="lnk" data-gb="${f.g}" title="${gniv.length?`Agrupar por ${f.l.toLowerCase()} dentro de ${ga(gniv[gniv.length-1]).l.toLowerCase()}`:`Agrupar la tabla por ${f.l.toLowerCase()}`}">${ico("list-nested")}${gniv.length?"Agrupar dentro":"Agrupar"}</button>`}${fOn(f)?`<button type="button" class="lnk" data-fx="${f.g}">Quitar filtro</button>`:""}<button type="button" class="btn-enviar-git ok" data-fok>Listo</button></div>`;
 fpos()}
function fpos(){const X=$("#fpop"),b=$(`#fx [data-f="${fo}"]`)?.getBoundingClientRect(),R=$("#filters").getBoundingClientRect();if(!b)return;X.style.left=Math.max(0,Math.min(b.left-R.left,R.width-X.offsetWidth))+"px";X.style.top=b.bottom-R.top+6+"px"}
const frun=()=>{abre();page=0;gs={a:[0,0],b:[0,0]};render(true);$("#scroll").scrollTop=0;fpop()};
function fclose(foc){if(!fo)return;const g=fo;fo=null;fbar();fpop();if(foc)$(`#fx [data-f="${g}"]`)?.focus()}
function fclick(e){const q=s=>e.target.closest(s),b=q("[data-f]"),x=q("[data-fx]"),v=q("[data-fk]");if(gclick(e)||oclick(e))return;
 if(q("#clr")||q("[data-limpia]")){clearF();frun();return $("#q").focus({preventScroll:true})}
 if(x){const f=fdef(x.dataset.fx);f.lv.forEach(l=>delete flt[l.k]);fo=null;frun();return $(`#fx [data-f="${f.g}"]`).focus({preventScroll:true})}
 if(q("[data-fok]"))return fclose(true);
 if(b){const s=b.dataset.sub;if(fo==b.dataset.f&&!s)return fclose(true);fo=b.dataset.f;fbar();fpop();return $("#fpop").querySelector(s?".dos button,.dos input":'[aria-checked="true"],[data-fk]:not(:disabled)')?.focus({preventScroll:true})}
 if(v){const k=v.dataset.fk,val=v.dataset.fv,A=fs(k),f=fdef(fo),st=[...document.querySelectorAll("#fpop .fops")].map(o=>o.scrollTop),antes=libre(f);flt[k]=A.includes(val)?A.filter(y=>y!=val):f.lv[0].uno&&k==f.lv[0].k?[val]:[...A,val];poda(f);frun();
  document.querySelectorAll("#fpop .fops").forEach((o,i)=>o.scrollTop=st[i]||0);if(!antes&&libre(f))$("#fpop .dos").classList.add("recien");[...document.querySelectorAll("#fpop [data-fk]")].find(o=>o.dataset.fk==k&&o.dataset.fv==val)?.focus({preventScroll:true})}}
