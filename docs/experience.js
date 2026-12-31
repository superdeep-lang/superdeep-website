// The surface is evaluated by the Superdeep field module. Render its
// filaments, point samples and moving highlights without a remote renderer.
(() => {
  const canvas = document.querySelector(".lightfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const toggle = document.querySelector(".motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let api;
  try { api = new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array([0,97,115,109,1,0,0,0,1,21,4,96,0,0,96,0,1,127,96,1,127,1,127,96,4,124,124,124,124,1,124,3,10,9,0,1,1,1,2,0,0,0,3,5,3,1,0,17,6,9,1,127,1,65,224,136,192,0,11,7,94,7,6,109,101,109,111,114,121,2,0,11,115,100,101,101,112,95,114,101,115,101,116,0,0,11,115,100,101,101,112,95,101,114,114,111,114,0,1,15,115,100,101,101,112,95,101,114,114,111,114,95,108,101,110,0,2,12,115,100,101,101,112,95,108,101,110,103,116,104,0,3,11,115,100,101,101,112,95,97,108,108,111,99,0,4,6,104,101,105,103,104,116,0,8,10,193,4,9,56,0,65,0,66,0,55,3,192,136,128,128,0,65,0,65,224,136,192,128,0,54,2,180,136,128,128,0,65,0,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,11,3,200,136,128,128,0,11,11,0,65,0,40,2,192,136,128,128,0,11,11,0,65,0,40,2,200,136,128,128,0,11,4,0,65,0,11,133,1,3,1,127,1,126,1,127,2,64,2,64,2,64,32,0,65,127,76,13,0,65,0,40,2,180,136,128,128,0,34,1,173,32,0,173,124,34,2,66,241,255,255,255,7,90,13,1,2,64,32,2,66,15,124,66,240,255,255,255,63,131,34,2,66,255,255,3,124,66,16,136,167,34,0,63,0,34,3,77,13,0,32,0,32,3,107,64,0,65,127,70,13,3,11,65,0,32,2,62,2,180,136,128,128,0,32,1,15,11,16,133,128,128,128,0,0,11,16,134,128,128,128,0,0,11,16,135,128,128,128,0,0,11,40,0,65,0,66,23,55,3,200,136,128,128,0,65,0,65,128,136,128,128,0,54,2,192,136,128,128,0,65,0,65,0,54,2,208,136,128,128,0,0,11,40,0,65,0,66,17,55,3,200,136,128,128,0,65,0,65,160,136,128,128,0,54,2,192,136,128,128,0,65,0,65,0,54,2,208,136,128,128,0,0,11,40,0,65,0,66,17,55,3,200,136,128,128,0,65,0,65,160,136,128,128,0,54,2,192,136,128,128,0,65,0,65,0,54,2,208,136,128,128,0,0,11,230,1,0,32,0,68,31,133,235,81,184,30,229,191,160,32,3,162,68,0,0,0,0,0,64,101,64,162,32,2,68,0,0,0,0,0,0,240,63,32,1,32,1,162,161,34,3,162,68,0,0,0,0,0,0,50,64,162,32,3,68,0,0,0,0,0,32,98,64,162,32,0,68,20,174,71,225,122,20,222,191,160,34,2,32,2,68,0,0,0,0,0,0,60,64,162,162,68,0,0,0,0,0,0,240,63,160,163,32,0,68,205,204,204,204,204,204,4,64,162,68,133,235,81,184,30,133,251,191,160,34,2,68,0,0,0,0,0,0,224,63,162,32,2,32,2,162,68,57,180,200,118,190,159,170,63,160,159,163,68,0,0,0,0,0,0,224,63,160,68,0,0,0,0,0,80,118,192,162,68,0,0,0,0,0,144,130,64,160,32,1,32,0,68,246,40,92,143,194,245,216,191,160,32,0,68,143,194,245,40,92,143,234,191,160,162,68,0,0,0,0,0,208,150,192,162,162,160,160,160,160,11,11,67,2,0,65,128,8,11,50,105,110,118,97,108,105,100,32,97,108,108,111,99,97,116,105,111,110,32,115,105,122,101,0,0,0,0,0,0,0,0,0,97,108,108,111,99,97,116,105,111,110,32,102,97,105,108,101,100,0,0,65,180,8,11,4,96,4,16,0]))).exports; }
  catch { canvas.classList.add("fallback"); toggle.hidden = true; return; }
  let seed = 315926;
  function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const palette=["#4622cc","#7553ff","#ae45ff","#f036ae","#ff315e","#ff6539","#ffae44","#fff1b8"];
  const dots=Array.from({length:1950},()=>[rand(),rand()*2-1,rand(),rand()]);
  const stars=Array.from({length:1300},()=>[rand()*1000,rand()*760,rand(),rand()]);
  const streaks=Array.from({length:145},()=>[rand(),rand(),rand()]);
  const raw=document.createElement('canvas'), g=raw.getContext("2d");
  const height=api.height;
  let tx=0,ty=0,dx=0,dy=0,t=0,prev=0,anim=0,visible=true,play=!reduced.matches,scale=1;
  function screen(){
    const ratio=Math.min(window.devicePixelRatio||1,2);
    const W=Math.min(2150,Math.round(canvas.clientWidth*ratio)),H=Math.round(canvas.clientHeight*ratio);
    if (!W||!H) return;
    canvas.width=raw.width=W;canvas.height=raw.height=H;
    ctx.setTransform(W/1000,0,0,H/760,0,0);
    g.setTransform(W/1000,0,0,H/760,0,0);scale=W/1000;
    staticLayer();
    paint();
  }
  function colorRamp(brush){
    const grad=brush.createLinearGradient(50,0,985,0);
    ["#2d14a500","#6031e0","#ab3bff","#e61da6","#fc336f","#ff5535","#ff9b2f"].forEach((c,i)=>grad.addColorStop(i/6,c));return grad;
  }
  function flare(brush,x,y,w,h,rgb,alpha){
    brush.save();brush.translate(x,y);brush.scale(w,h);
    const grad=brush.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,'rgba('+rgb+','+alpha+')');grad.addColorStop(.43,'rgba('+rgb+','+alpha*.30+')');grad.addColorStop(1,'rgba('+rgb+',0)');
    brush.fillStyle=grad;brush.fillRect(-1,-1,2,2);brush.restore();
  }
  function staticLayer(){
    g.clearRect(0,0,1000,760);
    g.globalCompositeOperation="lighter";
    flare(g,365,404,330,280,'80,20,220',.24);
    flare(g,613,404,338,307,'205,14,77',.24);
    flare(g,814,341,261,155,'239,67,10',.16);
    for(const [x,y,r,a] of stars){
      const op=Math.min(1,x/400)*Math.max(0,1-Math.abs(350-y)/370);
      g.globalAlpha=op*(.19+a*.63);
      g.fillStyle=r>.93?"#ffc3b2":"#b2aeed";
      g.fillRect(x,y,.4+r*1.6,.4+r*1.6);
    }
    g.globalAlpha=1;
    g.lineWidth=.75;
    for(let i=0;i<6;i++){
      g.strokeStyle="rgba(255,156,136,"+(.08+i*.012)+")";
      g.beginPath();g.ellipse(569,360,300+i*51,167+i*22,-.31,0,Math.PI*2);g.stroke();
    }
    for(const [x,y] of [[256,195],[524,95],[839,211],[696,611],[345,542],[221,403],[806,519]]){
      g.strokeStyle='#af98acaa';g.lineWidth=1;
      g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.moveTo(x,y-5);g.lineTo(x,y+5);g.stroke();
    }
    // A shower of short trajectories converges behind the leading edge.
    for(const [u,v,q] of streaks){
      const x=75+u*736, y=347+(v-.5)*(175+u*81)+q*18;
      const len=(24+q*q*177);
      g.globalAlpha=(1-Math.abs(v-.5)*1.86)*(.1+q*.4);
      const grad=g.createLinearGradient(x-len,y,x,y);
      grad.addColorStop(0,'#522ede00');grad.addColorStop(1,u<.48?'#a445ff':'#ff7542');
      g.fillStyle=grad;g.fillRect(x-len,y,len,.3+q*1.2);
    }
    g.globalAlpha=1;
  }
  function paint(){
    ctx.globalCompositeOperation="source-over";ctx.clearRect(0,0,1000,760);
    ctx.drawImage(raw,0,0,1000,760);
    ctx.globalCompositeOperation="lighter";
    const phase=Math.sin(t*.7), tilt=dy*.55+.09*Math.sin(t*.55);
    const ramp=colorRamp(ctx);
    ctx.strokeStyle=ramp;
    function curve(u,v,layer){
      if(layer===0) return height(u,v,phase,tilt)+Math.sin(u*8+t*.42+v)*14+dx*12;
      return 512-280*u+128*Math.sin(u*4.65+.24+v*.34+t*.09)+v*(102+48*Math.sin(u*8+phase))+(u-.5)*dy*95;
    }
    for(let layer=1;layer>=0;layer--){
      const lines=layer===1?47:96;
      for(let j=0;j<lines;j++){
        const v=(j/(lines-1))*2-1;
        ctx.globalAlpha=(.16+.17*Math.pow(.5+.5*Math.sin(v*13+t*.42),3))*(layer?.4:1);
        ctx.lineWidth=(j%17===0?1.25:.68)/Math.max(.72,scale*.77);
        ctx.beginPath();
        for(let k=0;k<=125;k++){
          const u=k/125;const y=curve(u,v,layer);
          if(k===0)ctx.moveTo(0,y);else ctx.lineTo(u*1000,y);
        }
        ctx.stroke();
      }
    }
    for(const [start,v,q,a] of dots){
      const u=(start+t*(.017+.038*a))%1;
      const y=curve(u,v,a<.32?1:0)+(q-.5)*(a>.86?115:24);
      if(y>745||y<30)continue;
      const opacity=Math.min(1,u*5,Math.max(0,(750-y)/50));
      ctx.globalAlpha=(.12+.79*q*q)*opacity;
      ctx.fillStyle=palette[Math.max(0,Math.min(7,Math.floor(u*7+q*1.7-.5)))];
      const sz=(.55+a*a*1.65);
      ctx.fillRect(1000*u,y,sz*(a>.94?2.5:1),sz);
    }
    ctx.globalAlpha=1;
    flare(ctx,734,347,221,2.4,'255,151,45',.88);
    flare(ctx,734,347,25,21,'253,172,46',.51);
    ctx.globalCompositeOperation='source-over';
  }
  function frame(now){
    if(!play||!visible||document.hidden){anim=0;return;}
    if(now-prev>32){t+=Math.min(.065,(now-prev)*.001);prev=now;dx+=(tx-dx)*.09;dy+=(ty-dy)*.09;paint()}
    anim=requestAnimationFrame(frame);
  }
  function update(){
    const action=play?"Pause motion":"Play motion";
    toggle.setAttribute("aria-label",action);toggle.title=action;
    toggle.querySelector("path").setAttribute("d",play?"M3 1h3v12H3zm5 0h3v12H8z":"M3 1v12L13 7z");
    if(!anim&&play&&visible&&!document.hidden)anim=requestAnimationFrame(frame);
  }
  toggle.addEventListener("click",()=>{play=!play;update()});
  reduced.addEventListener('change',()=>{play=!reduced.matches;update()});
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=2*(e.clientX-r.left)/r.width-1;ty=2*(e.clientY-r.top)/r.height-1;});
  canvas.addEventListener('pointerleave',()=>{tx=ty=0});
  new ResizeObserver(screen).observe(canvas);
  new IntersectionObserver(e=>{visible=e[0].isIntersecting;update()}).observe(canvas);
  document.addEventListener('visibilitychange',update);
  screen();update();
})();

"use strict";
(() => {
 const $ = (x,el=document) => el.querySelector(x);
 const $$ = (x,el=document) => Array.from(el.querySelectorAll(x));
 const menu=$(".menu");
 function openNav(on){menu.setAttribute("aria-expanded",String(on));$("span",menu).textContent=on?"−":"+"}
 menu.onclick=()=>openNav(menu.getAttribute("aria-expanded")!=="true");
 document.addEventListener("keydown",e=>{if(e.key==="Escape" && menu.getAttribute("aria-expanded")==="true"){openNav(false);menu.focus()}});
 $("main").addEventListener("click",()=>openNav(false));
 function radio(key,fn){
   const group=$$("[data-"+key+"]");
   group.forEach(button=>button.onclick=()=>{
      group.forEach(other=>other.setAttribute("aria-pressed",String(button===other)));
      fn(button.dataset[key]);
   });
 }
 radio('setup',value=>{
   $("#agentText").hidden=value!=='agent';$("#terminalText").hidden=value!=='terminal';
   $(".copy-note").textContent="";
 });
 if($(".clone"))$(".clone").onclick=async()=>{
    const text=$(".prompt code:not([hidden])");
    try{await navigator.clipboard.writeText(text.textContent);$(".copy-note").textContent="Copied";}
    catch{
      const r=document.createRange();r.selectNodeContents(text);
      const s=window.getSelection();s.removeAllRanges();s.addRange(r);
      $(".copy-note").textContent="Selected. Use your copy shortcut.";
    }
    setTimeout(()=>$(".copy-note").textContent="",2500);
 };
 radio('byte',x=>{
   const i=Number(x);$("#which").textContent=x;
   $("#proof-state").textContent=i<4?"In bounds. The byte at index "+x+" is "+"deep".charCodeAt(i)+".":"Out of bounds. The loop stops before index 4.";
 });
 const live=$("[data-quota]");
 let via='cli';
 function message(){
   const q=$("input",live).valueAsNumber, params={name:"quota",arguments:{requested:q}};
   const mcp={jsonrpc:"2.0",id:1,method:"tools/call",params:{...params,_meta:{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}};
   const a2a={jsonrpc:"2.0",id:1,method:"SendMessage",params:{message:{messageId:"quota-"+q,role:"ROLE_USER",parts:[{data:params}]}}};
   $("[data-command]",live).textContent=via==='cli'?"./tool quota --requested "+q+" --json":JSON.stringify(via==='mcp'?mcp:a2a);
   if(!$("input",live).disabled)$("[data-runtime]",live).textContent=via==='cli'?"Superdeep → WebAssembly · Runs locally":"Example request · Local WebAssembly result";
 }
 if(live){radio("via",id=>{via=id;message()});$("input",live).addEventListener("input",message);message()}
 if($(".illustration")){
   const verdict=$("[data-verdict]");
   const highlight=()=>{
     let n=Number($("[data-count]").textContent.split(" ")[1]);
     const sold=Number(verdict.textContent.split(" ")[0]);
     for(const key of ["a","b"]){
       const on=n>=(key==="a"?1:2);
       $("#buyer-"+key).classList.toggle("on",on);
       $("#path-"+key).classList.toggle("on",on);
     }
     $(".illustration").classList.toggle("sold",!!sold);
     $("#inventory").textContent="1 ITEM · "+sold+(sold===1?" SALE":" SALES");
     $("#inventory").setAttribute("fill",sold>1?"#ff847b":sold===1?"#92edc7":"#ffe4d8");
   };
   new MutationObserver(highlight).observe(verdict,{childList:true});highlight();
 }
 const guide=$(".guide");
 if(guide && $(".contents")){
    const rail=$(".contents");
    const sections=$$("h2[id]",guide);
    const head=document.createElement("div");
    head.className="kicker";
    head.textContent="On this page";
    rail.append(head);
    const anchors=sections.map((h,i)=>{
       const link=document.createElement("a");
       link.href="#"+h.id;
       link.textContent=h.textContent.replace(/^\d+\. /,"");
       const marker=document.createElement("span");marker.textContent="0"+(i+1);
       link.prepend(marker);
       rail.append(link);
       return link;
    });
    const sync=()=>{
       let index=0;
       sections.forEach((h,i)=>{if(h.getBoundingClientRect().top<innerHeight*.35)index=i});
       anchors.forEach((link,i)=>{
          if(i===index)link.setAttribute("aria-current","location");
          else link.removeAttribute("aria-current");
       });
    };
    window.addEventListener("scroll",sync,{passive:true});
    window.addEventListener("resize",sync);
    sync();
 }
 radio("candidate",key=>{
    $$("[data-eval]").forEach(panel=>panel.hidden=key!==panel.dataset.eval);
 });
})();
