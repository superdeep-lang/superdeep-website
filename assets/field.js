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
