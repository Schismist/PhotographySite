// PHOTOS: put your image links in src (e.g. "photos/1.jpg"). Empty src shows a placeholder frame.
var P=[
{c:"Events",t:"Event frame",m:"f/2.8 · 1/160 · ISO 400",src:"",w:1},
{c:"Portraits",t:"Portrait",m:"f/1.8 · 1/250 · ISO 100",src:""},
{c:"Moments",t:"Candid",m:"f/2 · 1/500 · ISO 200",src:""},
{c:"Portraits",t:"Portrait",m:"f/2.2 · 1/320 · ISO 100",src:""},
{c:"Events",t:"Event frame",m:"f/3.5 · 1/125 · ISO 800",src:""},
{c:"Moments",t:"Candid",m:"f/1.8 · 1/1000 · ISO 100",src:""},
{c:"Events",t:"Event frame",m:"f/4 · 1/200 · ISO 640",src:"",w:1},
{c:"Moments",t:"Candid",m:"f/2.5 · 1/400 · ISO 160",src:""}];
var tones=["#b5532c","#3e5a6b","#7a6a3a","#6b3d5a"];
var sheet=document.getElementById("sheet"),cur="all",list=[],idx=0;
function bg(p,i){return p.src?'url("'+p.src+'")':"linear-gradient(135deg,"+tones[i%4]+"55,"+tones[(i+1)%4]+"22)"}
function render(){sheet.innerHTML="";list=[];
P.forEach(function(p,i){if(cur!=="all"&&p.c!==cur)return;list.push(p);var n=list.length-1;
var d=document.createElement("div");d.className="fr"+(p.w?" w":"");
d.innerHTML='<div class="im" style="background-image:'+bg(p,i)+'"></div>'+(p.src?"":'<div class="ph mono">Drop your photo here<br>(edit src in code or use Preview)</div>')+'<div class="cap mono"><span>'+String(i+1).padStart(2,"0")+'A</span><span>'+p.c+'</span></div>';
d.onclick=function(){open(n)};sheet.appendChild(d);io.observe(d)})}
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.1});
document.getElementById("tools").onclick=function(e){var f=e.target.getAttribute&&e.target.getAttribute("data-f");if(!f)return;
document.querySelectorAll("#tools button").forEach(function(b){b.classList.toggle("on",b===e.target)});cur=f;render()};
document.getElementById("up").onchange=function(e){var fs=[].slice.call(e.target.files);
fs.forEach(function(f,i){if(P[i])P[i].src=URL.createObjectURL(f)});render()};
var lb=document.getElementById("lb");
function open(n){idx=n;show();lb.classList.add("on")}
function show(){var p=list[idx],i=P.indexOf(p);document.getElementById("lbi").style.backgroundImage=bg(p,i);
document.getElementById("lbt").textContent=p.t+" — "+p.m;document.getElementById("lbn").textContent=(idx+1)+" / "+list.length}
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
// booking
function msg(){var g=function(n){return document.querySelector('input[name="'+n+'"]:checked').value};
var nm=document.getElementById("nm").value||"[your name]",dt=document.getElementById("dt").value||"[date and place]";
var t="Hi VXNT Photography! This is "+nm+". I’d like to book a "+g("k").toLowerCase()+" ("+g("d")+") on "+dt+". Are you available, and what’s the rate? Thank you!";
document.getElementById("out").textContent=t;document.getElementById("sms").href="sms:09052694401?&body="+encodeURIComponent(t);return t}
document.querySelector(".book").addEventListener("input",msg);msg();
document.getElementById("cp").onclick=function(){var t=msg(),b=this;
(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent="Copied"},function(){b.textContent="Select text above"})};
render();
