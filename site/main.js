"use strict";
const $ = s => document.querySelector(s);
document.querySelectorAll("[data-open]").forEach(button => {
  button.onclick = () => document.getElementById(button.dataset.open).showModal();
});
document.querySelectorAll("dialog").forEach(dialog => {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = e => {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  };
});
$("#phrase").onchange = e => {
  $("#parsed").value = ["Payment date · 11 Dec 2026","Payment date · 9 Dec 2026","No date · Ask for clarification"][e.target.selectedIndex];
};
$("#days").oninput = e => {
  const n = Number(e.target.value);
  const group = !n ? "Current" : n <= 30 ? "1–30 day group" : n <= 60 ? "31–60 day group" : n <= 90 ? "61–90 day group" : "Over 90 days";
  $("#bucket").value = n + (n === 1 ? " day · " : " days · ") + group;
};
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($(".links a").textContent);
    $("#copied").textContent = "Copied";
  } catch { $("#copied").textContent = "Select the email to copy it."; }
  setTimeout(() => $("#copied").textContent = "", 2400);
};
[46,63,51,78,57,85,72,61,95,76,45,64,37,40].forEach(h=>{
  const bar = document.createElement("i");
  bar.style.height = h + "%";
  $(".bars").append(bar);
});
const {sin,cos,PI,exp} = Math;
for(let i=0;i<135;i++){
  const x = i/134, bump = (a,b) => exp(-((x-a)**2)/b);
  const height = 2+(.38+.62*cos(i*1.31)**2)*(22*bump(.17,.002)+86*bump(.33,.0023)+53*bump(.445,.0009)+108*bump(.57,.0017)+66*bump(.68,.002)+26*bump(.8,.002));
  const line=document.createElementNS("http://www.w3.org/2000/svg","rect");
  Object.entries({x:4+i*4.4,y:144-height,width:2.7,height:2*height,rx:1.35,fill:"url(#glow)"}).forEach(([k,v])=>line.setAttribute(k,v));
  $("#sound").append(line);
}

// A trefoil swept with rings of points. Rotate and project onto the canvas.
const canvas=$("#knot"), ctx=canvas.getContext("2d"), motion=$("#motion");
const rings=372, count=76, points=new Float32Array(rings*count*3);
const center=t=>[sin(t)+2*sin(2*t), cos(t)-2*cos(2*t), -sin(3*t)*1.25];
const unit=v=>{const len=Math.hypot(...v);return v.map(x=>x/len)};
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
let k=0;
for(let i=0;i<rings;i++){
  const t=i*2*PI/rings, c=center(t), tangent=unit(center(t+.001).map((x,j)=>x-c[j]));
  const n=unit(cross(tangent,[0,0,1])), b=cross(tangent,n);
  for(let j=0;j<count;j++){
    const angle=j*2*PI/count+t*2;
    for(let q=0;q<3;q++) points[k++]=c[q]+.71*(n[q]*cos(angle)+b[q]*sin(angle));
  }
}
let yaw=-.28, tilt=.37, roll=-.42, paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
let drag=null, visible=true;
const palette=Array.from({length:40},(_,i)=>"rgba("+Math.round(6+i*.8)+","+Math.round(30+i*1.5)+","+Math.round(171+i*2.1)+","+(.18+i*.018)+")");
function paint(){
  const w=canvas.width,h=canvas.height,scale=Math.min(w/7.55,h/7.65);
  const a=cos(yaw),s=sin(yaw),b=cos(tilt),d=sin(tilt),r=cos(roll),f=sin(roll);
  ctx.clearRect(0,0,w,h);
  for(let i=0;i<points.length;i+=3){
    const x=a*points[i]+s*points[i+2], z=a*points[i+2]-s*points[i];
    const y=b*points[i+1]-d*z, depth=d*points[i+1]+b*z;
    const size=scale*(.024+depth*.0036);
    ctx.fillStyle=palette[Math.max(0,Math.min(39,Math.round(21+depth*6)))];
    ctx.fillRect(w/2+(r*x-f*y)*scale,h*.49+(r*y+f*x)*scale,size,size);
  }
}
// Rotation can run on the compositor. Reproject points only on drag, keys and resize.
const spin=canvas.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:90000,iterations:Infinity});
function update(){
  if(paused||!visible||drag||document.hidden) spin.pause();
  else spin.play();
  motion.setAttribute("aria-label",paused?"Play animation":"Pause animation");
  motion.querySelector("path").setAttribute("d",paused?"M6 4 15 10 6 16Z":"M7 5v10M13 5v10");

}
new ResizeObserver(()=>{
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(canvas.clientWidth*ratio);
  canvas.height=Math.round(canvas.clientHeight*ratio);
  paint();
}).observe(canvas);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update()}).observe(canvas);
document.addEventListener("visibilitychange",update);
motion.onclick=()=>{paused=!paused;update()};
canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId);update()};
canvas.onpointermove=e=>{
  if(!drag)return;
  yaw+=(e.clientX-drag.clientX)*.009;
  tilt+=(e.clientY-drag.clientY)*.009;
  drag=e; paint();
};
canvas.onlostpointercapture=()=>{drag=null;update()};
canvas.onkeydown=e=>{
  if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key))return;
  e.preventDefault();
  yaw+=.16*((e.key==="ArrowRight")-(e.key==="ArrowLeft"));
  tilt+=.16*((e.key==="ArrowDown")-(e.key==="ArrowUp"));
  paint();
};
paint();update();
