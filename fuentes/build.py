import re,base64,glob,os,urllib.parse
os.chdir(os.path.dirname(os.path.abspath(__file__)))
N="nexo/"
def mini(t): return re.sub(r'\s+',' ',re.sub(r'/\*.*?\*/','',t,flags=re.S)).strip()
def rules(t,rx):
    out=[]
    for m in re.finditer(r'([^{}@]+)\{([^{}]*)\}',re.sub(r'@media[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}','',mini(t))):
        if re.search(rx,m[1]) and not re.search(r'dropdown|submenu',m[1]): out.append(m[0].strip())
    return "\n".join(out)
rx=r'#sidebar|\.sidebar|app-header|main-content'
pr=open(N+"principal.css").read(); sb=open(N+"sidebar.css").read(); gp=mini(open(N+"git-proyectos.css").read())
ic=""
def uri(p): return "url(\"data:image/svg+xml,"+urllib.parse.quote(re.sub(r'<!--.*?-->|\n\s*','',open(p).read(),flags=re.S),safe=" =:/,.'()-")+"\")"
for p in sorted(glob.glob(N+"bi-*.svg")+glob.glob(N+"fa-*.svg")): ic+=".%s{--i:%s}\n"%(os.path.basename(p)[:-4],uri(p))
ic+=".campo-editable:hover::after{--i:%s}\n"%uri(N+"bi-pencil-square.svg")
b64=lambda f:"data:image/png;base64,"+base64.b64encode(open(N+f,"rb").read()).decode()
base='''*,::before,::after{box-sizing:border-box}body{margin:0;background:#e8f2fa;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:16px;line-height:1.5;color:#212529}h1,h2,h3,h5,p{margin:0}h1,h2,h3,h5{line-height:1.2}button,input,select,textarea{font-family:inherit;line-height:inherit}img{max-width:100%;vertical-align:middle}.badge{display:inline-block;line-height:1}.pagination{display:flex;list-style:none;padding:0;margin:0}.mb-2{margin-bottom:.5rem}\n'''
b=open("../maqueta-edicion-masiva.html",encoding="utf-8").read()
data=b[b.index("<script>")+8:b.index('let tab="A"')]
nav="".join(f'<li class="nav-item"><a class="nav-link{" active" if n=="Proyectos GIT" else ""}" title="{n}"><i class="{c}"></i><span>{n}</span></a></li>' for n,c in [("Agenda de red","bi bi-calendar2-week"),("Proyectos GIT","bi bi-collection-fill"),("Dashboards KPI","bi bi-speedometer2"),("Indicadores","bi bi-bar-chart-fill"),("Monitor","bi bi-display")])
nav+='<li class="nav-item sidebar-menu-group"><a class="nav-link" title="Administración"><i class="fa fa-gears"></i><span>Administración</span></a></li>'
srch=lambda i,p,l:f'<div class="filtro-item"><div class="input-search"><input type="text" id="{i}" placeholder="{p}" aria-label="{l}"><span class="input-search-button input-search-button-left"><i class="bi bi-search"></i></span></div></div>'
sel=lambda i,l:f'<div class="filtro-item"><select id="{i}" class="per-page-select" aria-label="Filtrar por {l}"></select></div>'
body=f'''<nav id="sidebar" class="sidebar collapsed"><div class="sidebar-brand"><img src="{b64("logo-lg.png")}" alt="Inelcom" class="logo-large"><img src="{b64("logo.png")}" alt="" class="logo-small"><button type="button" id="tg" class="sidebar-toggle-tab" aria-label="Contraer o expandir menú"><i class="fa fa-chevron-left"></i></button></div>
<div class="user-card"><i class="fa fa-user"></i><b>Usuario de prueba</b><small>Jefe de proyecto</small></div>
<ul class="nav sidebar-nav">{nav}</ul>
<div class="sidebar-bottom"><button type="button" class="prop-btn" id="pbtn" aria-haspopup="true" aria-expanded="false" aria-label="Cambiar propuesta">A</button><div class="sidebar-exit"><i class="fa fa-right-from-bracket"></i></div></div></nav>
<div class="prop-menu" id="pmenu" hidden><button data-p="A">Propuesta A</button><button data-p="C">Propuesta C</button><hr><button id="rst"><i class="bi bi-arrow-counterclockwise"></i>Reiniciar datos</button><p>Datos ficticios. Nada se envía a GIT.</p></div>
<header class="app-header collapsed" id="ah"><h5 class="app-header-title">Centro de edición de proyectos GIT</h5></header>
<main class="main-content collapsed"><div class="git-proyectos-container">
<div class="git-header"><div class="git-header-content"><p class="git-subtitle">Edita proyectos y la automatización los modificará en la plataforma GIT cada hora.</p></div><div class="git-status-bar">
<div class="status-item"><div class="status-icon"><i class="bi bi-laptop"></i></div><div class="status-info"><span class="status-label">INTEGRACIÓN GIT</span><span class="badge badge-operativa"><i class="bi bi-circle-fill"></i> OPERATIVA</span></div></div>
<div class="status-item"><div class="status-icon"><i class="bi bi-clock-history"></i></div><div class="status-info"><span class="status-label">ÚLTIMA EJECUCIÓN</span><span class="status-value">hace 1 minuto · 22-12-2026 09:20</span></div></div>
<div class="status-item"><div class="status-icon"><i class="bi bi-hourglass-split"></i></div><div class="status-info"><span class="status-label">PRÓXIMA EJECUCIÓN</span><span class="status-value">09:40 · 17 min</span></div></div>
<div class="status-metrics-block"><div class="status-metrics-note">Últimos 7 días</div><div class="status-metrics" id="mets"></div></div></div></div>
<section class="proyectos-section" id="sec"><div class="proyectos-header" id="head"></div><div id="chg" hidden><div class="paso"><span class="num">1</span>¿Qué quieres cambiar?</div><div id="chips"></div><div id="pop" hidden></div></div><div class="paso" id="p2" hidden><span class="num">2</span>¿En qué proyectos? <small>Haz clic en las filas que quieras cambiar.</small></div>
<div class="proyectos-controls" id="filters"><div class="filtros-form"><div class="fcab"><small class="rl">Filtrar</small><span id="fcount"></span></div>{srch("q","Nº Solución o cliente...","Buscar por Nº Solución o cliente")}<div id="fx"></div></div><div id="fpop" role="dialog" hidden></div><button class="btn-enviar-git" id="btnEnviarGit" type="button"><i class="bi bi-send-fill"></i> Enviar borradores a GIT</button></div>
<div id="ordrow" hidden><span class="fr"></span></div><div class="tabla-superior-controls" id="sup"><span class="fr"></span><button type="button" class="btn-limpiar-filtros" id="allB" hidden></button><button type="button" class="btn-limpiar-filtros" id="onlyB" hidden></button><button type="button" class="btn-limpiar-filtros btn-multi" id="multi"><i class="bi bi-ui-checks"></i> Edición múltiple</button></div>
<div class="tabla-proyectos-wrapper" id="scroll"></div>
<div class="mode-foot" id="mf" hidden></div></section>
<div class="floating-actions-stack"><button type="button" class="btn-guardar-flotante" id="gf"><i class="bi bi-floppy"></i><span>Guardar</span></button></div>
</div></main><dialog id="panel" aria-labelledby="pt"><div id="pw"></div></dialog><div id="live" role="status"></div>'''
s=open("base.js",encoding="utf-8").read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
J=open("parts.js",encoding="utf-8").read().split("//@@")
P={p.split("\n",1)[0].strip():p.split("\n",1)[1] for p in J if p.strip()}
r('const INIT=JSON.stringify(P),SIZE=20;',P["init"])
r('tab="A",page=0,ed','tab="activos",page=0,ed')
cut('$("#fE").innerHTML','const COLS=',P["filters"])
r('class="ctl" ','class="form-control-git" ',4)
cut('const txt=','/* Cambios elegidos',P["txt"])
cut('function list(){','function render(keep)',P["list"])
cut('function render(keep)','const form=',P["render"])
r('<div class="note">','<div class="nota">'); r('<div class="note i">','<div class="nota i">',2)
r('<small>${esc(p.cli)}</small><br>${tag(p.estado)}','<small>${esc(p.cli)}</small>${tag(p.estado)}')
r('<button class="link" data-rm','<button class="lnk" data-rm'); r('<p class="empty">','<p class="empty-state">')
r('const cx=\'<button class="btn" data-m="exit">Cancelar</button>\'','const cx=\'<button class="btn-limpiar-filtros" data-m="exit">Cancelar</button>\'')
r('<button class="btn dark" data-m="${m}"','<button class="btn-enviar-git ok" data-m="${m}"')
r('<button class="btn" data-m="prev">','<button class="btn-limpiar-filtros" data-m="prev">'); r('<button class="btn" data-m="undo"','<button class="btn-limpiar-filtros" data-m="undo"')
r('$("#live").innerHTML="";render();$("#scroll").scrollTop=0;if(prop=="A")$(\'[data-k="resp"]\').focus();if(prop=="C")$("#scroll").focus()}','$("#live").innerHTML="";render();$("#scroll").scrollTop=0;$("#sec").scrollIntoView();if(prop=="A")$(\'[data-k="resp"]\').focus({preventScroll:true});if(prop=="C")$("#scroll").focus({preventScroll:true})}')
r('mode=true;({sel','mode=true;$("#sec").scrollIntoView();({sel')
r('"Volver a la edición")}','"Volver a la edición","info")}')
cut('$("#scroll").innerHTML=`<table class="grid">','function paint(to)',P["grid"])
r('.className="gc edt"','.className="gc edt"'); r('L=b.left+150','L=b.left+(innerWidth>900?305:20)')
r('Una causa solo sirve para su responsabilidad.`)','Una causa solo sirve para su responsabilidad.`,null,"","error")')
r('t.closest("dialog,.toast")','t.closest("dialog,.aviso,#pmenu,#pbtn,#sidebar")')
r('byId(id).estado=="Cerrado"?details(id)','byId(id).estado=="Cerrado"||byId(id).canc?details(id)')
r('["q","fE","fR"]','FI',4)
r('$("#pg").hidden=mode','$("#pg").hidden=mode',0) if False else None
cut('$("#send").onclick=','function reset()',P["wire"])
r('tab="A";page=0;FI','tab="activos";page=0;FI')
cut('document.querySelectorAll("[data-p]").forEach(b=>b.onclick','clear();render();',P["end"])
r('const y=t.closest("[data-eye]");','if(t.closest("[data-env]"))return toast(NOENV,null,"","info");const y=t.closest("[data-eye]");')
r('const t=e.target.dataset.tab;','const t=e.target.closest("[data-tab]")?.dataset.tab;')
i=s.index('$("#chg").hidden=!(mode&&prop=="A");'); j=s.index('$("#filters").hidden=',i)
s=s[:i]+'document.body.classList.toggle("modoA",A);$("#chg").hidden=$("#p2").hidden=!A;if(!A)open=null;if(A)card(keep);\n '+s[j:]
r('$("#sup").hidden=mode&&!pick','$("#sup").hidden=mode&&!(pick&&prop=="B")')
r('<p class="section-subtitle">${prop=="A"?"Elige el cambio y haz clic en los proyectos.":prop=="B"?"Cambia varios proyectos en tres pasos.":\'Edita','${A?"":`<p class="section-subtitle">`}${A?"":prop=="B"?"Cambia varios proyectos en tres pasos.":\'Edita')
r("""<kbd>⌘/Ctrl V</kbd>.'}</p></div>`""","""<kbd>⌘/Ctrl V</kbd>.'}${A?"":"</p>"}</div>`""")
r('chg=prop=="A"?[{g:"resp",v:{}}]:[]','chg=[];open=null')
r("""if(prop=="A")$('[data-k="resp"]').focus({preventScroll:true});""","""if(prop=="A")$("#chips button").focus({preventScroll:true});""")
r('chg.flatMap(c=>gks(c.g)):[]','chg.filter(used).flatMap(c=>gks(c.g)):[]')
i=s.index('s=H+(inc&&!n'); j=s.index('b=cx+btn("save"',i)
s=s[:i]+"""s=H+(!chg.some(used)?(n?"Ahora elige arriba qué quieres cambiar.":"Elige qué cambiar y haz clic en los proyectos."):inc?miss+".":!n?"Ahora haz clic en los proyectos.":!w.length?"Ya tienen ese valor.":(n-w.length?`${n-w.length} ya ${n-w.length==1?"tiene":"tienen"} ese valor. `:"")+(back(w)?`${back(w)} ${back(w)==1?"volverá":"volverán"} a Borrador.`:""));b=`<button type="button" class="lnk" data-m="all" ${$("#allB").disabled?"disabled":""}>${$("#allB").textContent}</button>${n||only?`<button type="button" class="lnk" data-m="only">${only?"Ver todos":"Ver solo seleccionados"}</button>`:""}`+"""+s[j+2:]
r('const m=e.target.dataset.m;if(m=="exit")exit();','const m=e.target.dataset.m;if(m=="all")$("#allB").click();if(m=="only")$("#onlyB").click();if(m=="exit")exit();')
i=s.index('$("#chg").addEventListener("click",e=>{const d='); j=s.index('sc.addEventListener("click",e=>{const r=e.target.dataset.rm',i); s=s[:i]+s[j:]
i=s.index(' if(d.gi){'); j=s.index('\n',i); s=s[:i].rstrip()+'});'+s[j:]
r('const t=e.target;if(t.closest("dialog','const t=e.target;if(open&&!t.closest("#chg"))shut();if(t.closest("dialog')
r('const GK=COLS.flatMap',open("cardA.js",encoding="utf-8").read().replace('$("#chg").addEventListener','/*L*/$("#chg").addEventListener')+'const GK=COLS.flatMap')
r('const L=list(),pick=picking();','const L=list(),pick=picking(),A=mode&&prop=="A";')
i=s.index('$("#fE").innerHTML='); j=s.index('const EC=',i); s=s[:i]+s[j:]
r('FI=["q","qc","fE","fR","fC","fT"]','FI=["q"]')
i=s.index('function list(){'); j=s.index('\n',i)
s=s[:i]+open("filtros.js",encoding="utf-8").read()+open("orden.js",encoding="utf-8").read()+open("agrupar.js",encoding="utf-8").read()+'function list(){return agrupa(ordena(P.filter(p=>filtra(p)&&(!(picking()&&only)||sel.has(p.id)))))}'+s[j:]
r('const L=list(),pick=picking(),A=','fbar();const L=list(),pick=picking(),A=')
r('FI.forEach(i=>$("#"+i).value="");render()}gs.a','clearF();render()}gs.a')
r('page=0;gs={a:[0,0],b:[0,0]};render(true)}));','frun()}));')
r('$("#clr").onclick=()=>{FI.forEach(i=>$("#"+i).value="");page=0;render(true)};','$("#sec").addEventListener("click",fclick);$("#fpop").addEventListener("input",finput);document.addEventListener("pointerdown",e=>{if(fo&&!e.target.closest("#fpop,#fx"))fclose()});document.addEventListener("keydown",e=>{if(!fo)return;if(e.key=="Escape"||(e.key=="Enter"&&e.target.matches("[data-fm]"))){e.preventDefault();return fclose(true)}if(e.target.matches("[data-fm]"))return;const c=e.target.closest("#fpop .fcols");if(c&&["ArrowDown","ArrowUp","ArrowRight","ArrowLeft"].includes(e.key)){e.preventDefault();const v=/Down|Up/.test(e.key),col=e.target.closest(".fcol"),caras=e.target.matches(".cara"),b=[...((v||caras)?col:c.querySelector(e.key=="ArrowRight"?".dos":".fcol")||col).querySelectorAll("[data-fk]:not(:disabled)")],i=b.indexOf(e.target),d=/Down|Right/.test(e.key)?1:-1;(i<0?b[0]:b[i+d]||(caras&&e.key=="ArrowRight"?c.querySelector(".dos [data-fk],.dos input"):null))?.focus()}});addEventListener("resize",()=>{if(fo)fpos()});')
r('FI.forEach(i=>$("#"+i).value="");$("#live")','clearF();ork="sol";ord=1;oo=og=false;gniv=[];gab=new Set();$("#live")')
r('<p>No hay proyectos que coincidan con los filtros.</p>','<p>No hay proyectos que coincidan con los filtros.</p><button type="button" class="lnk" data-limpia>Limpiar filtros</button>')
r('p.sc&&p.estado!="Borrador"','sinC(p)')
r('ESTADO GIT</th>${C.map(','ESTADO GIT${flecha("act")}</th>${thPlan()}${C.map(')
r('ESTADO GIT</th>${GK.map(','ESTADO GIT${flecha("act")}</th>${thPlan()}${GK.map(')
r('<td>${tag(p.estado)}</td>${GK.map(','<td>${tag(p.estado)}</td>${tdPlan(p)}${GK.map(')
r('</div>`}</div></td>${C.map(c=>`<td','</div>`}</div></td>${tdPlan(p)}${C.map(c=>`<td')
r('Nº Solución</th>','Nº Solución${flecha("sol")}</th>',2); r('Cliente</th>','Cliente${flecha("cli")}</th>',2)
r('px">${c[0]}</th>','px">${c[0]}${c.slice(1).map(flecha).join("")}</th>'); r('px">${FK[k].l}</th>','px">${FK[k].l}${flecha(k)}</th>')
r('<div class="proyecto-sidepanel-info-list">${F.map(','<div class="proyecto-sidepanel-info-list">${[["Última actualización",p.act],["Fecha de planificación",p.plan]].map(([l,v])=>`<div class="proyecto-sidepanel-info-row"><b>${l}</b><span>${show("ult",v)}</span></div>`).join("")}${F.map(')
r('if(t){tab=t;page=0;render()}','if(t){tab=t;render();$("#scroll").scrollTop=0}')
r('<tbody>${R.map(p=>{','<tbody>${filas(R,pick,p=>{')
r('<tbody>${L.map((p,r)=>{','<tbody>${filas(T,false,(p,r)=>{')
r('}).join("")||EMPTY}</tbody>','})||EMPTY}</tbody>',2)
r('function grid(L){ids=','function grid(L){const T=L;L=visibles(L);ids=')
r(' const a=$("#all");if(a)a.indeterminate=n>0&&n<R.length;',' const a=$("#all");if(a)a.indeterminate=n>0&&n<R.length;gancho();document.querySelectorAll("[data-ind]").forEach(x=>x.indeterminate=true);')
r('const L=list().map(p=>p.id),on=!sel.has(id)','const L=visibles(list()).map(p=>p.id),on=!sel.has(id)')
r('if(!ids.includes(id)){clearF();render()}','if(!ids.includes(+id)){if(!list().some(p=>p.id==id))clearF();if(gniv.length)abreP(byId(+id));render()}') if s.count('if(!ids.includes(id)){clearF();render()}') else None
r('Object.assign(p,o,{estado:"Borrador"}));','Object.assign(p,o,{estado:"Borrador"}));if(gniv.length&&rows.length==1)abreP(rows[0][0]);')
open("chk.js","w").write(data+s)
css=base+rules(pr,rx)+"\n"+rules(sb,rx)+"\n"+gp+"\n"+ic+open("mode.css",encoding="utf-8").read()
open("../maqueta-edicion-multiple.html","w",encoding="utf-8").write('<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>NEXO (maqueta) | Centro de edición de proyectos GIT</title>\n<style>'+css+'</style></head><body>\n'+body+'\n<script>'+data+s+'</script></body></html>\n')
