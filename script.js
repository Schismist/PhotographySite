// PHOTOS: each line is one frame. src = file in the photos folder. m = optional camera info (leave "" to hide).
var P=[
{c:"Events",t:"Party moment",m:"",src:"photos/event-party.jpg",w:1},
{c:"Portraits",t:"Portrait",m:"",src:"photos/portrait-outdoor.jpg"},
{c:"Events",t:"Mascot visit",m:"",src:"photos/event-mascot.jpg"},
{c:"Portraits",t:"Portrait",m:"",src:"photos/portrait-kid.jpg"},
{c:"Events",t:"Group shot",m:"",src:"photos/event-group.jpg"}];
var tones=["#b5532c","#3e5a6b","#7a6a3a","#6b3d5a"];
document.querySelectorAll("#tools button[data-f]").forEach(function(b){var f=b.getAttribute("data-f");if(f!=="all"&&!P.some(function(p){return p.c===f}))b.style.display="none"});
var sheet=document.getElementById("sheet"),cur="all",list=[],idx=0;
function bg(p,i){return p.src?"url('"+p.src+"')":"linear-gradient(135deg,"+tones[i%4]+"55,"+tones[(i+1)%4]+"22)"}
function render(){sheet.innerHTML="";list=[];
P.forEach(function(p,i){if(cur!=="all"&&p.c!==cur)return;list.push(p);var n=list.length-1;
var d=document.createElement("div");d.className="fr"+(p.w?" w":"");
d.innerHTML='<div class="im" style="background-image:'+bg(p,i)+'"></div>'+(p.src?"":'<div class="ph mono">Drop your photo here<br>(edit src in code or use Preview)</div>')+'<div class="cap mono"><span>'+String(i+1).padStart(2,"0")+'A</span><span>'+p.c+'</span></div>';
d.onclick=function(){open(n)};sheet.appendChild(d);io.observe(d)})}
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.1});
document.getElementById("tools").onclick=function(e){var f=e.target.getAttribute&&e.target.getAttribute("data-f");if(!f)return;
document.querySelectorAll("#tools button").forEach(function(b){b.classList.toggle("on",b===e.target)});cur=f;render()};
var lb=document.getElementById("lb");
function open(n){idx=n;show();lb.classList.add("on")}
function show(){var p=list[idx],i=P.indexOf(p);document.getElementById("lbi").style.backgroundImage=bg(p,i);
document.getElementById("lbt").textContent=p.m?p.t+" — "+p.m:p.t;document.getElementById("lbn").textContent=(idx+1)+" / "+list.length}
function go(d){idx=(idx+d+list.length)%list.length;show()}
document.getElementById("pv").onclick=function(){go(-1)};document.getElementById("nx").onclick=function(){go(1)};
document.getElementById("cl").onclick=function(){lb.classList.remove("on")};
document.addEventListener("keydown",function(e){if(!lb.classList.contains("on"))return;
if(e.key==="ArrowLeft")go(-1);if(e.key==="ArrowRight")go(1);if(e.key==="Escape")lb.classList.remove("on")});
var sx=0;lb.addEventListener("touchstart",function(e){sx=e.touches[0].clientX});
lb.addEventListener("touchend",function(e){var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)go(d<0?1:-1)});
// before/after
document.getElementById("rg").oninput=function(e){var v=e.target.value;
document.querySelector(".ba .b").style.clipPath="inset(0 0 0 "+v+"%)";document.querySelector(".ba .h").style.left=v+"%"};
// camera readout
var S=["1/60","1/125","1/250","1/500","1/1000"],A=["f/1.4","f/1.8","f/2.8","f/4","f/5.6"],I=["100","200","400","800","1600"];
function cam(x,y){var w=innerWidth,h=innerHeight;
document.getElementById("sh").textContent=S[Math.min(4,Math.floor(x/w*5))];
document.getElementById("ap").textContent=A[Math.min(4,Math.floor(y/h*5))];
document.getElementById("iso").textContent=I[Math.min(4,Math.floor((x+y)/(w+h)*5))]}
document.addEventListener("mousemove",function(e){cam(e.clientX,e.clientY)});
window.addEventListener("deviceorientation",function(e){if(e.gamma==null)return;cam((e.gamma+90)/180*innerWidth,(e.beta%180)/180*innerHeight)});
// ticker
var words="Events · Portraits · Graduations · Candid moments · Fast delivery · Natural edits · ";
document.getElementById("tk").innerHTML=words.repeat(8);
// theme
document.getElementById("tg").onclick=function(){var r=document.documentElement,d=r.getAttribute("data-theme");
var dark=d?d==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.setAttribute("data-theme",dark?"light":"dark")};
// booking + calendar
var booked={},sel="",vy,vm,CAL=document.getElementById("cal");
function nowPH(){return new Date(Date.now()+8*36e5).toISOString().slice(0,10)}
(function(){var t=nowPH();vy=+t.slice(0,4);vm=+t.slice(5,7)-1})();
function pad(n){return String(n).padStart(2,"0")}
function pretty(d){return new Date(d+"T00:00:00Z").toLocaleDateString("en",{weekday:"short",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"})}
function drawCal(){var t=nowPH(),ty=+t.slice(0,4),tm=+t.slice(5,7)-1,diff=(vy-ty)*12+vm-tm;
var first=new Date(Date.UTC(vy,vm,1)).getUTCDay(),days=new Date(Date.UTC(vy,vm+1,0)).getUTCDate();
var h='<div class="hd mono"><button type="button" id="cp_" aria-label="Previous month"'+(diff<=0?" disabled":"")+'>←</button><span>'+new Date(Date.UTC(vy,vm,1)).toLocaleDateString("en",{month:"long",year:"numeric",timeZone:"UTC"})+'</span><button type="button" id="cn_" aria-label="Next month"'+(diff>=11?" disabled":"")+'>→</button></div><div class="g">';
"SMTWTFS".split("").forEach(function(x){h+='<div class="w mono">'+x+'</div>'});
for(var i=0;i<first;i++)h+='<div class="e"></div>';
for(var d=1;d<=days;d++){var s=vy+"-"+pad(vm+1)+"-"+pad(d),past=s<t,bk=!!booked[s];
h+='<button type="button" class="d'+(bk?" bk":"")+(s===sel?" sl":"")+'" data-d="'+s+'"'+((past||bk)?" disabled":"")+' aria-label="'+s+(bk?" booked":"")+'">'+d+'</button>'}
CAL.innerHTML=h+'</div>';
document.getElementById("cp_").onclick=function(){vm--;if(vm<0){vm=11;vy--}drawCal()};
document.getElementById("cn_").onclick=function(){vm++;if(vm>11){vm=0;vy++}drawCal()};
CAL.querySelectorAll(".d").forEach(function(b){b.onclick=function(){sel=b.getAttribute("data-d");document.getElementById("dt").value=pretty(sel);drawCal();msg()}})}
function loadAvail(){return fetch("/api/availability").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){booked={};(d.booked||[]).forEach(function(x){booked[x]=1});if(sel&&booked[sel]){sel="";document.getElementById("dt").value=""}drawCal()}).catch(function(){drawCal();document.getElementById("bst").textContent="Couldn’t check which dates are taken. You can still send a request and I’ll confirm."})}
function msg(){var g=function(n){return document.querySelector('input[name="'+n+'"]:checked').value},v=function(i){return document.getElementById(i).value.trim()};
var t="Hi VXNT Photography! This is "+(v("nm")||"[your name]")+". I’d like to book a "+g("k").toLowerCase()+" ("+g("d")+") on "+(sel?pretty(sel):"[pick a date]")+(v("pl")?" in "+v("pl"):"")+". Are you available, and what’s the rate? Thank you!";
document.getElementById("out").textContent=t;document.getElementById("sms").href="sms:09052694401?&body="+encodeURIComponent(t);return t}
document.querySelector(".book").addEventListener("input",msg);msg();
document.getElementById("cp").onclick=function(){var t=msg(),b=this;
(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent="Copied"},function(){b.textContent="Select text above"})};
document.getElementById("sub").onclick=function(){var btn=this,st=document.getElementById("bst"),v=function(i){return document.getElementById(i).value.trim()},g=function(n){return document.querySelector('input[name="'+n+'"]:checked').value};
if(!sel||!v("nm")||!v("ct")){st.textContent="Please pick a date and fill in your name and contact.";return}
btn.disabled=true;st.textContent="Sending…";
fetch("/api/book",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:v("nm"),contact:v("ct"),place:v("pl"),notes:v("nt"),date:sel,type:g("k"),length:g("d"),website:document.getElementById("hp").value})})
.then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,j:j}})})
.then(function(x){if(x.ok){st.textContent="Request sent! I’ll message you to confirm. The date is held once I approve it.";["nm","ct","pl","nt"].forEach(function(i){document.getElementById(i).value=""});msg()}
else{st.textContent=x.j.error||"Something went wrong. Please message me directly.";loadAvail().then(function(){})}btn.disabled=false})
.catch(function(){st.textContent="Couldn’t reach the server. Please message me directly below.";btn.disabled=false})};
drawCal();loadAvail();
render();
