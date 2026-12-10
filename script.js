/* Doable: a simple to-do list. Tasks are saved in this browser (localStorage). */
var LISTS=["Personal","Work","Shopping","Study","Health","Movies"];
var L_ICON={Personal:"🏠",Work:"💼",Shopping:"🛒",Study:"📚",Health:"💪",Movies:"🎬"};
var PRI=["","Low","Medium","High"];
var IDEAS=[["Drink water","Health",1],["Plan the week","Personal",2],["Call a friend","Personal",1],["Tidy my desk","Personal",1],["Go for a walk","Health",1],["Pick a good movie for tonight","Movies",1]];
var PICKS=[["The Shawshank Redemption",1994,"Drama","🎭","#7c5cff"],["Inception",2010,"Sci-Fi","🌀","#0ea5e9"],["Coco",2017,"Animation","🎸","#ff7aa8"],["Knives Out",2019,"Mystery","🔎","#19c3a6"],["Black Panther",2018,"Action","🐆","#8b5cf6"],["Parasite",2019,"Thriller","🪨","#f59e0b"]];
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function dk(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function addDays(n){var d=new Date();d.setDate(d.getDate()+n);return dk(d)}
function dueLabel(s){if(!s)return "";var t=dk();if(s===t)return "Today";if(s===addDays(1))return "Tomorrow";if(s===addDays(-1))return "Yesterday";var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})}
function load(){try{var v=JSON.parse(localStorage.getItem("doable_v1")||"null");if(Array.isArray(v))return v}catch(e){}return null}
function save(){try{localStorage.setItem("doable_v1",JSON.stringify(T))}catch(e){say("Couldn’t save. Browser storage is full.")}}
var T=load()||[
  {id:"a1",t:"Plan my week",done:false,due:dk(),pri:2,list:"Personal",ts:Date.now()-5},
  {id:"a2",t:"Reply to important emails",done:false,due:dk(),pri:3,list:"Work",ts:Date.now()-4},
  {id:"a3",t:"Buy groceries",done:false,due:addDays(1),pri:2,list:"Shopping",ts:Date.now()-3},
  {id:"a4",t:"Pay the electricity bill",done:false,due:addDays(-1),pri:3,list:"Personal",ts:Date.now()-2},
  {id:"a5",t:"Watch Inception",done:false,due:addDays(2),pri:1,list:"Movies",ts:Date.now()-1}
];
var st={view:"active",list:"",q:"",sort:"due"},undo=null,undoT=null;
function say(m,withUndo){$("tMsg").textContent=m;$("tUndo").hidden=!withUndo;$("toast").hidden=false;clearTimeout(undoT);undoT=setTimeout(function(){$("toast").hidden=true;undo=null},withUndo?6000:2200)}
$("tUndo").onclick=function(){if(undo){T.push(undo);undo=null;save();draw()}$("toast").hidden=true};

/* ---------- selects, ideas, picks ---------- */
["tList","eL"].forEach(function(id){$(id).innerHTML=LISTS.map(function(l){return "<option>"+l+"</option>"}).join("")});
$("ideas").innerHTML='<small style="color:var(--mut);align-self:center">Quick add:</small>'+IDEAS.map(function(x,i){return '<button type="button" data-idea="'+i+'">'+(L_ICON[x[1]])+" "+esc(x[0])+'</button>'}).join("");
function drawPicks(){$("picks").innerHTML=PICKS.map(function(p,i){var on=T.some(function(t){return t.t==="Watch "+p[0]});return '<button class="pk" data-pick="'+i+'" '+(on?'disabled':'')+'><div class="g" style="background:'+p[4]+'33">'+p[3]+'</div><div class="t"><b>'+esc(p[0])+'</b><small>'+p[1]+' · '+p[2]+(on?' · ✓ added':' · + add')+'</small></div></button>'}).join("")}

/* ---------- filtering ---------- */
function isOver(t){return !t.done&&t.due&&t.due<dk()}
function inView(t){var d=dk();
  if(st.view==="done")return t.done;if(t.done)return false;
  if(st.view==="today")return t.due===d;if(st.view==="upcoming")return t.due&&t.due>d;if(st.view==="overdue")return isOver(t);return true}
function visible(){
  var q=st.q.toLowerCase(),l=T.filter(function(t){return inView(t)&&(!st.list||t.list===st.list)&&(!q||t.t.toLowerCase().indexOf(q)>-1)});
  l.sort(function(a,b){
    if(st.sort==="new")return b.ts-a.ts;
    if(st.sort==="pri")return b.pri-a.pri||(a.due||"9").localeCompare(b.due||"9");
    return (a.due||"9999").localeCompare(b.due||"9999")||b.pri-a.pri;});
  return l;
}
function count(v){var d=dk();return T.filter(function(t){if(v==="done")return t.done;if(t.done)return false;if(v==="today")return t.due===d;if(v==="upcoming")return t.due&&t.due>d;if(v==="overdue")return isOver(t);return true}).length}

/* ---------- drawing ---------- */
function taskHTML(t){
  var meta='<span>'+(L_ICON[t.list]||"")+" "+esc(t.list)+'</span><span>'+PRI[t.pri]+'</span>'+(t.due?'<span class="'+(isOver(t)?"od":t.due===dk()?"td":"")+'">📅 '+dueLabel(t.due)+'</span>':'');
  return '<div class="task p'+t.pri+(t.done?' done':'')+'" data-id="'+t.id+'"><button class="ck" data-ck="'+t.id+'" role="checkbox" aria-checked="'+t.done+'" aria-label="Mark '+esc(t.t)+' as '+(t.done?'not done':'done')+'">'+(t.done?"✓":"")+'</button><div class="bd"><div class="tt">'+esc(t.t)+'</div><div class="meta">'+meta+'</div></div><div class="ac"><button data-ed="'+t.id+'" aria-label="Edit task">✏️</button><button data-del="'+t.id+'" aria-label="Delete task">🗑️</button></div></div>';
}
function draw(){
  var V=[["active","Active"],["today","Today"],["upcoming","Upcoming"],["overdue","Overdue"],["done","Done"]];
  $("views").innerHTML=V.map(function(v){return '<button class="'+(st.view===v[0]?"on":"")+'" data-v="'+v[0]+'">'+v[1]+'<small>'+count(v[0])+'</small></button>'}).join("");
  $("lists").innerHTML=[["","All lists"]].concat(LISTS.map(function(l){return [l,L_ICON[l]+" "+l]})).map(function(l){return '<button class="chip'+(st.list===l[0]?" on":"")+'" data-l="'+esc(l[0])+'">'+l[1]+'</button>'}).join("");
  var l=visible();
  $("tl").innerHTML=l.length?l.map(taskHTML).join(""):'<div class="empty">'+(st.q?"No tasks match your search.":st.view==="done"?"Nothing completed yet. You’ve got this!":st.view==="overdue"?"Nothing overdue. Nice work! 🎉":"No tasks here. Add one above.")+'</div>';
  var d=dk(),td=T.filter(function(t){return t.due===d}),tdDone=td.filter(function(t){return t.done}).length,tot=T.length,done=T.filter(function(t){return t.done}).length,pct=tot?Math.round(done/tot*100):0;
  $("pTxt").textContent=done+" of "+tot+" tasks done";$("pPct").textContent=pct+"%";$("pBar").style.width=pct+"%";
  $("clr").hidden=!done||st.view!=="done";
  var act=count("active");$("navCnt").hidden=!act;$("navCnt").textContent=act;
  $("hToday").textContent=td.length-tdDone;$("hDone").textContent=tdDone;$("hOver").textContent=count("overdue");$("hActive").textContent=act;
  var nx=T.filter(function(t){return !t.done}).sort(function(a,b){return (a.due||"9999").localeCompare(b.due||"9999")||b.pri-a.pri}).slice(0,4);
  $("hNext").innerHTML=nx.length?nx.map(taskHTML).join(""):'<div class="empty">All clear! 🎉 Add a task to get started.</div>';
  drawPicks();
}
/* ---------- actions ---------- */
function addTask(t,list,pri,due){T.push({id:uid(),t:t,done:false,due:due||"",pri:pri||2,list:list||"Personal",ts:Date.now()});save();draw()}
$("tf").addEventListener("submit",function(e){e.preventDefault();var v=$("tInput").value.trim();if(v.length<2)return $("tErr").textContent="Type a task first (at least 2 characters).";
  $("tErr").textContent="";addTask(v,$("tList").value,+$("tPri").value,$("tDue").value);$("tInput").value="";$("tDue").value="";$("tInput").focus()});
$("ideas").addEventListener("click",function(e){var i=e.target.dataset.idea;if(i==null)return;var x=IDEAS[+i];addTask(x[0],x[1],x[2],dk());say("Added: "+x[0])});
$("picks").addEventListener("click",function(e){var b=e.target.closest("[data-pick]");if(!b)return;var p=PICKS[+b.dataset.pick];addTask("Watch "+p[0],"Movies",1,addDays(2));say("Added “Watch "+p[0]+"” to Movies 🍿")});
$("views").addEventListener("click",function(e){var v=e.target.closest("[data-v]");if(v){st.view=v.dataset.v;draw()}});
$("lists").addEventListener("click",function(e){var l=e.target.closest("[data-l]");if(l){st.list=l.dataset.l;draw()}});
$("q").addEventListener("input",function(){st.q=$("q").value.trim();draw()});$("sort").addEventListener("change",function(){st.sort=$("sort").value;draw()});
function find(id){return T.filter(function(t){return t.id===id})[0]}
document.addEventListener("click",function(e){
  var t=e.target,b;
  if(b=t.closest("[data-ck]")){var x=find(b.dataset.ck);x.done=!x.done;save();draw();
    var d=dk(),td=T.filter(function(k){return k.due===d});if(x.done&&td.length&&td.every(function(k){return k.done})&&x.due===d)say("🎉 All of today’s tasks are done!");return}
  if(b=t.closest("[data-del]")){var y=find(b.dataset.del);T=T.filter(function(k){return k.id!==y.id});undo=y;save();draw();say("Task deleted",true);return}
  if(b=t.closest("[data-ed]")){openEdit(b.dataset.ed);return}
  if(nav.classList.contains("open")&&!t.closest("#nav"))closeNav();
});
$("clr").onclick=function(){if(!confirm("Delete all completed tasks?"))return;T=T.filter(function(t){return !t.done});save();draw();say("Cleared completed tasks")};
/* edit */
var editId=null;
function openEdit(id){var t=find(id);editId=id;$("eT").value=t.t;$("eD").value=t.due;$("eP").value=t.pri;$("eL").value=t.list;$("eErr").textContent="";$("em").hidden=false;$("eT").focus()}
$("ef").addEventListener("submit",function(e){e.preventDefault();var v=$("eT").value.trim();if(v.length<2)return $("eErr").textContent="A task needs a name.";var t=find(editId);t.t=v;t.due=$("eD").value;t.pri=+$("eP").value;t.list=$("eL").value;save();$("em").hidden=true;draw()});
$("eCancel").onclick=function(){$("em").hidden=true};
$("eDel").onclick=function(){var y=find(editId);T=T.filter(function(k){return k.id!==y.id});undo=y;save();$("em").hidden=true;draw();say("Task deleted",true)};
$("em").addEventListener("click",function(e){if(e.target===$("em"))$("em").hidden=true});
/* contact, images, menu, routing */
$("cs").onclick=function(){location.href="mailto:hello@doable.example?subject="+encodeURIComponent("Message from "+($("cn").value||"website"))+"&body="+encodeURIComponent($("ct").value)};
document.addEventListener("error",function(e){var im=e.target;if(im.tagName!=="IMG"||im.dataset.failed)return;im.dataset.failed=1;im.src="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ddd6f5"/><text x="200" y="175" font-size="90" text-anchor="middle">'+(im.dataset.e||"✅")+'</text></svg>')},true);
var bg=$("bg"),nav=$("nav");
function closeNav(){nav.classList.remove("open");bg.classList.remove("open");bg.setAttribute("aria-expanded","false");document.body.classList.remove("menu-open")}
bg.onclick=function(e){e.stopPropagation();var o=nav.classList.toggle("open");bg.classList.toggle("open",o);document.body.classList.toggle("menu-open",o);bg.setAttribute("aria-expanded",o)};
document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeNav();$("em").hidden=true}});
window.addEventListener("resize",function(){if(window.innerWidth>780)closeNav()});
function route(){var p=(location.hash||"#home").slice(1);if(["home","tasks","about","contact"].indexOf(p)<0)p="home";document.body.dataset.page=p;document.querySelectorAll("nav.links a").forEach(function(a){a.classList.toggle("on",a.dataset.p===p)});closeNav();window.scrollTo(0,0)}
window.addEventListener("hashchange",route);
$("yr").textContent=new Date().getFullYear();
draw();route();save();