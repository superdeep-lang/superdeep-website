// The surface is evaluated by the Superdeep field module. Render its
// filaments, point samples and moving highlights without a remote renderer.
(() => {
  const canvas = document.querySelector(".lightfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const toggle = document.querySelector(".motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let api;
  try { api = new WebAssembly.Instance(new WebAssembly.Module(@field_wasm@)).exports; }
  catch { canvas.classList.add("fallback"); toggle.hidden = true; return; }
  let seed = 315926;
  function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const dots=Array.from({length:850},()=>[rand(),rand()*2-1,rand(),rand()]);
  const stars=Array.from({length:360},()=>[rand()*1000,rand()*760,rand(),rand()]);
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
  // Keep the field transparent. Fine silver marks sit on the page's black ground.
  function staticLayer(){
    g.clearRect(0,0,1000,760);
    g.fillStyle="#fff";
    for(const [x,y,r,a] of stars){
      if(x<190 || y<55 || y>700)continue;
      g.globalAlpha=.09+a*.36;
      g.fillRect(x,y,.45+r,.45+r);
    }
    g.globalAlpha=1;
    g.lineWidth=.85;
    g.strokeStyle="#ffffff16";
    for(let i=0;i<4;i++){
      g.beginPath();g.ellipse(569,360,248+i*49,150+i*25,-.31,0,Math.PI*2);g.stroke();
    }
    g.strokeStyle="#ffffff6b";
    for(const [x,y] of [[256,195],[524,95],[839,211],[696,611],[345,542],[221,403],[806,519]]){
      g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.moveTo(x,y-5);g.lineTo(x,y+5);g.stroke();
    }
  }
  function paint(){
    ctx.clearRect(0,0,1000,760);
    ctx.drawImage(raw,0,0,1000,760);
    const phase=Math.sin(t*.7), tilt=dy*.55+.09*Math.sin(t*.55);
    ctx.strokeStyle="#aaa";
    ctx.fillStyle="#fff";
    function curve(u,v,layer){
      if(layer===0) return height(u,v,phase,tilt)+Math.sin(u*8+t*.42+v)*14+dx*12;
      return 512-280*u+128*Math.sin(u*4.65+.24+v*.34+t*.09)+v*(102+48*Math.sin(u*8+phase))+(u-.5)*dy*95;
    }
    for(let layer=1;layer>=0;layer--){
      const lines=layer===1?10:24;
      for(let j=0;j<lines;j++){
        const v=(j/(lines-1))*2-1;
        ctx.globalAlpha=layer ? .08 : .19;
        ctx.lineWidth=(j%7===0?1:.65)/Math.max(.72,scale*.77);
        ctx.beginPath();
        const first=25+Math.round(13*(1+Math.sin(j*2.37)));
        for(let k=first;k<=125;k++){
          const u=k/125;const y=curve(u,v,layer);
          ctx.lineTo(u*1000,y);
        }
        ctx.stroke();
      }
    }
    for(const [start,v,q,a] of dots){
      const u=.18+.82*((start+t*(.017+.038*a))%1);
      const y=curve(u,v,a<.32?1:0)+(q-.5)*(a>.86?115:24);
      if(y>745||y<30)continue;
      const opacity=Math.min(1,(u-.18)*5,Math.max(0,(750-y)/50));
      ctx.globalAlpha=(.09+.6*q*q)*opacity;
      const sz=(.55+a*a*1.65);
      ctx.fillRect(1000*u,y,sz*(a>.94?2.5:1),sz);
    }
    ctx.globalAlpha=1;
  }
  function frame(now){
    if(!play||!visible||document.hidden||document.querySelector("#cinema[open]")){anim=0;return;}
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
  document.querySelector('#cinema')?.addEventListener('close',update);
  screen();update();
})();
