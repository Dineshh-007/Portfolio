"use strict";
const $ = selector => document.querySelector(selector);

const menu = $("#menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded",String(open));
  $("#nav").classList.toggle("visible",open);
}
menu.onclick=()=>toggleMenu(menu.getAttribute("aria-expanded")!=="true");
document.addEventListener("click",e=>{if(!menu.contains(e.target)) toggleMenu(false)});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && menu.getAttribute("aria-expanded")==="true"){
    toggleMenu(false);
    menu.focus();
  }
});
function showCase(id){
  const dialog = document.getElementById(id);
  if(dialog?.tagName==="DIALOG" && !dialog.open) {
    dialog.showModal();
    dialog.scrollTop=0;
  }
}
document.querySelectorAll("[data-open]").forEach(button=>{
  button.onclick=e=>{
    e.preventDefault();
    showCase(button.dataset.open);
  };
});
document.querySelectorAll("dialog").forEach(dialog=>{
  dialog.querySelector(".close").onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  };
});
const phrase=$("#phrase"), call=$("#call");
function interpret(){
  const result=resolveDate(phrase.value,call.value);
  const determined=/^\d/.test(result);
  $("#decision").textContent=determined?"Record":"Clarify";
  $("#voice").classList.toggle("uncertain",!determined);
  $("#parsed").value=determined?"Payment date · "+result:result;
}
call.oninput=phrase.oninput=interpret;
document.querySelectorAll("#voice .choices button").forEach(button=>{
  button.onclick=()=>{phrase.value=button.textContent;interpret()};
});
interpret();
const due=$("#due"), asof=$("#asof");
function classify(){
  const result=overdue(due.value,asof.value);
  const levels=["Current","1–30 days","31–60 days","61–90 days","Over 90 days"];
  document.querySelectorAll(".buckets span").forEach((item,i)=>{
    item.classList.toggle("selected",levels[i]===result?.group);
  });
  $("#bucket").value=result ? result.days+(result.days===1?" day":" days")+" overdue · "+result.group : "Enter both dates";
}
due.oninput=asof.oninput=classify;
document.querySelectorAll("[data-day]").forEach(button=>{
  button.onclick=()=>{
    const start=calendarDay(due.value) || calendarDay("2026-11-01");
    due.value=start.toISOString().slice(0,10);
    start.setUTCDate(start.getUTCDate()+Number(button.dataset.day));
    asof.value=start.toISOString().slice(0,10);
    classify();
  };
});
classify();
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($(".links a span").textContent);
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
  const height = 2+(.38+.62*cos(i*1.31)**2)*(22*bump(.17,.002)+86*bump(.33,.0023)+53*bump(.445,.0009)+88*bump(.57,.0017)+66*bump(.68,.002)+26*bump(.8,.002));
  const line=document.createElementNS("http://www.w3.org/2000/svg","rect");
  Object.entries({x:4+i*4.4,y:144-height,width:2.7,height:2*height,rx:1.35,fill:"url(#glow)"}).forEach(([k,v])=>line.setAttribute(k,v));
  $("#sound").append(line);
}

// Draw the terrain just once per size, then animate its layer on the compositor.
const canvas=$("#terrain"), ctx=canvas.getContext("2d");
function draw(){
  const w=canvas.clientWidth, h=canvas.clientHeight, scale=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  canvas.width=w*scale;canvas.height=h*scale;
  ctx.scale(scale,scale);
  let seed=217;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const gauss=x=>exp(-x*x);
  const small=matchMedia("(max-width:730px)").matches;
  const sweep=ctx.createLinearGradient(0,0,w,0);
  [[0,"#3150b2"],[.31,"#336be5"],[.52,"#607cff"],[.7,"#8ad8ff"],[.82,"#4e9aff"],[1,"#4f5eee"]].forEach(([stop,color])=>sweep.addColorStop(stop,color));
  // A sparse field of lights, with a distinct foreground and horizon.
  ctx.fillStyle="#92caff";
  for(let i=0;i<w*1.45;i++){
    const x=rand(),y=rand(),r=rand()**4*1.6+.35;
    ctx.globalAlpha=(.14+rand()*.67)*sin(y*PI);
    ctx.beginPath();ctx.arc(w*x,h*y,r*.65,0,PI*2);ctx.fill();
  }
  const rows=127,cols=Math.ceil(w/4.5);
  ctx.globalCompositeOperation="lighter";
  ctx.fillStyle=ctx.strokeStyle=sweep;
  const height=(x,z)=>{
    const u=small?x*.76+.22:x;
    const first=.365*gauss((u-.72+.19*z+.038*sin(z*9))/.145)*gauss((z-.24)/.36);
    const second=.256*gauss((u-.97+.23*z)/.162)*gauss((z-.59)/.38);
    const lower=.173*gauss((u-.32-.38*z)/.13)*gauss((z-.74)/.36);
    return .48+z*.43-first-second-lower+.035*sin(18*u+z*6)+.019*sin(33*u-z*9)+.032*cos(8*z+u*9);
  };
  for(let row=0;row<rows;row++){
    const z=row/(rows-1), light=.18+.82*(sin(z*PI)**.65);
    const intensity=light*(.35+.65*(.5+.5*cos(z*25)));
    ctx.lineWidth=.64;
    ctx.globalAlpha=.035+intensity*.23;
    ctx.beginPath();
    for(let col=0;col<=cols;col++){
      const x=col/cols;
      ctx.lineTo(w*x,h*height(x,z));
    }
    ctx.stroke();
    for(let col=0;col<=cols;col++){
      const x=col/cols,y=height(x,z);
      const radius=(.3+rand()**4*1.32)*(.55+z*.7)*(small?.75:1);
      ctx.globalAlpha=light*(.28+rand()*.67);
      ctx.beginPath();ctx.arc(w*x,h*y,radius,0,2*PI);ctx.fill();
      if(rand()<.075){
        ctx.globalAlpha=rand()*.55;
        ctx.fillRect(x*w,y*h-100*rand()**3,radius,radius);
      }
    }
  }
  ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
}
new ResizeObserver(draw).observe(canvas);
const motion=$("#motion"), reduce=matchMedia("(prefers-reduced-motion: reduce)");
const drift=canvas.animate([{transform:"scale(1.04) translate(1%,1%)"},{transform:"scale(1.115) translate(-2%, -3%)"}],{duration:12000,easing:"ease-in-out",direction:"alternate",iterations:Infinity});
let stopped=reduce.matches;
function setMotion(){
  if(stopped||document.hidden)drift.pause();
  else drift.play();
  motion.setAttribute("aria-label",stopped?"Play animation":"Pause animation");
  motion.querySelector("path").setAttribute("d",stopped?"M6 4 15 10 6 16Z":"M7 5v10M13 5v10");
}
motion.onclick=()=>{stopped=!stopped;setMotion()};
reduce.onchange=()=>{stopped=reduce.matches;setMotion()};
document.addEventListener("visibilitychange",setMotion);
setMotion();

// Keep all section links usable by keyboard, including after a mobile menu closes.
const navigation = [...document.querySelectorAll("#nav a")];
const anchors = navigation.map(link => $(link.hash));
const mast = $(".mast");
let activeIndex = -2;
let scheduled = false;
function updateNavigation() {
  scheduled = false;
  let active = -1;
  const threshold = mast.offsetHeight + Math.min(140, innerHeight * .18);
  anchors.forEach((section,i) => {
    if (section.getBoundingClientRect().top <= threshold) active = i;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) active = anchors.length - 1;
  if (activeIndex !== active) {
    activeIndex = active;
    navigation.forEach((link,i) => {
      if (i === active) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    });
  }
  mast.classList.toggle("scrolled",scrollY > 12);
}
function scheduleNavigation() {
  if (!scheduled) requestAnimationFrame(updateNavigation);
  scheduled = true;
}
window.addEventListener("scroll",scheduleNavigation,{passive:true});
window.addEventListener("resize",scheduleNavigation);
new ResizeObserver(scheduleNavigation).observe(document.body);
updateNavigation();
menu.addEventListener("click",()=>{
  if(menu.getAttribute("aria-expanded")==="true") navigation[0].focus({preventScroll:true});
});
mast.addEventListener("focusout",e=>{
  if(e.relatedTarget && !mast.contains(e.relatedTarget)) toggleMenu(false);
});
matchMedia("(max-width:730px)").addEventListener("change",()=>toggleMenu(false));

const themeButton = $("#theme");
function reflectTheme() {
  const isLight = document.documentElement.dataset.theme === "light";
  themeButton.title = isLight ? "Switch to dark mode" : "Switch to light mode";
  themeButton.setAttribute("aria-label",themeButton.title);
  $('meta[name="theme-color"]').content = isLight ? "#f8faff" : "#090d15";
}
reflectTheme();
themeButton.onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  try { localStorage.setItem("portfolio-theme",root.dataset.theme); } catch {}
  reflectTheme();
};

const skillSwitches = [...document.querySelectorAll(".switches button")];
skillSwitches.forEach(button=>{
  button.onclick=()=>{
    skillSwitches.forEach(item=>{
      item.setAttribute("aria-pressed",String(item===button));
      document.getElementById(item.getAttribute("aria-controls")).hidden = item!==button;
    });
  };
});

// Only animate content on entry. The document stays readable with JS disabled.
if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if(!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if(!reduce.matches) entry.target.animate(
        [{opacity:.55,transform:"translateY(12px)"},{opacity:1,transform:"none"}],
        {duration:410,easing:"cubic-bezier(.22,.61,.36,1)"}
      );
    }
  },{rootMargin:"0px 0px -20px"});
  document.querySelectorAll(".projects article,.timeline,.skills,.facts,.connect,#contact-form").forEach(el=>reveal.observe(el));
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) drift.pause();
    else setMotion();
  }).observe(canvas);
}

// Netlify detects the form at deploy time. Preserve drafts on errors.
const contactForm = $("#contact-form");
const delivery = $("#delivery");
const send = contactForm.querySelector('button[type="submit"]');
const message = contactForm.elements.namedItem("message");
const sender = contactForm.elements.namedItem("name");
const counter = $("#count");
function updateMessageLength() {
  counter.textContent = message.value.length + " / " + message.maxLength;
}
function validateText(field) {
  field.setCustomValidity(field.value && !field.value.trim() ? "Please enter some text" : "");
}
contactForm.addEventListener("input", event => {
  if ([sender, message].includes(event.target)) validateText(event.target);
  updateMessageLength();
  if (!send.disabled) delivery.hidden = true;
});
updateMessageLength();
contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (send.disabled) return;
  [sender, message].forEach(validateText);
  if (!contactForm.reportValidity()) return;
  const body = new URLSearchParams(new FormData(contactForm));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);
  send.disabled = true;
  send.querySelector("span").textContent = "Sending…";
  delivery.hidden = true;
  try {
    const response = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body, signal: controller.signal
    });
    if (!response.ok) throw new Error("Submission failed");
    if (body.toString() === new URLSearchParams(new FormData(contactForm)).toString()) {
      contactForm.reset();
      updateMessageLength();
    }
    delivery.dataset.state = "success";
    delivery.hidden = false;
    delivery.querySelector("span").textContent = "Message sent. Thanks for getting in touch!";
  } catch {
    delivery.dataset.state = "error";
    delivery.hidden = false;
    delivery.querySelector("span").textContent = "I couldn’t confirm delivery. Please retry or email me directly. Your draft is still here.";
  } finally {
    clearTimeout(timer);
    send.disabled = false;
    send.querySelector("span").textContent = "Send message";
  }
});
