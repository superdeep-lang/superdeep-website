// DOM adapters for two freestanding Superdeep programs.
(() => {
  const $=s=>document.querySelector(s);
  const actions=Array.from(document.querySelectorAll('[data-try]'));
  const probe=$('#probe');
  try {
    const api=new WebAssembly.Instance(new WebAssembly.Module(@cap_wasm@)).exports;
    const attempts=[
      ['    return n',-1,'Returning the input lets a negative value through. The compiler found a case below the lower bound.'],
      ['    return 0',1,'Zero is in range, but a valid request must stay unchanged. The compiler found a counterexample.'],
      ['    if n < 0 { return 0 }\n    if n > 100 { return 100 }\n    return n',101,'The compiler discharged the postcondition on all three return paths. Values in range stay unchanged.']
    ];
    let state=0;
    const fmt=n=>String(n).replace('-','−');
    function calculate(){
      const n=BigInt(probe.value);
      const got=api.candidate(BigInt(state),n);
      const want=api.cap(n);
      $('#probe-n').textContent=fmt(n);
      $('#probe-value').textContent='Expected '+fmt(want)+' · Returned '+fmt(got);
      $('#probe-value').classList.toggle('passed',got===want);
    }
    function show(i){
      state=i;
      actions.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===i)));
      const [snippet,n,why]=attempts[i];
      $('#attempt-code').textContent=snippet;
      $('.compiler').classList.toggle('passed',i===2);
      $('.proof-badge').textContent='0'+(i+1)+' / 03';
      $('#proof-title').textContent=i===2?'Contract proved':'Counterexample';
      $('#witness').textContent=i===2?'3 / 3 return paths':'n = '+fmt(n);
      $('#reason').textContent=why;
      $('.advance').firstChild.textContent=i===2?'Replay ':'Next proposal ';
      probe.value=String(n);calculate();
    }
    actions.forEach((button,i)=>button.onclick=()=>show(i));
    $('.advance').onclick=()=>show((state+1)%3);
    probe.disabled=false;probe.oninput=calculate;show(0);
  } catch {
    $('#probe-value').textContent='WebAssembly unavailable. See the terminal example.';
    for(const el of [...actions,$('.advance')])el.disabled=true;
  }
  const canvas=$('#dusk'),sun=$('#sun'),lift=$('#lift');
  try{
    const engine=new WebAssembly.Instance(new WebAssembly.Module(@eclipse_wasm@)).exports;
    const ctx=canvas.getContext('2d',{alpha:false});
    const {width:w,height:h}=canvas, frame=ctx.createImageData(w,h);
    let update=0;
    function draw(){
      update=0;
      engine.sdeep_reset();
      const span=engine.sdeep_alloc(frame.data.length);
      engine.render(span,frame.data.length,BigInt(w),BigInt(h),sun.valueAsNumber/100,lift.valueAsNumber/100);
      frame.data.set(new Uint8Array(engine.memory.buffer,span,frame.data.length));
      ctx.putImageData(frame,0,0);
    }
    function queue(){if(!update)update=requestAnimationFrame(draw)}
    sun.disabled=lift.disabled=false;
    sun.oninput=lift.oninput=queue;
    $('#restore').onclick=()=>{sun.value='57';lift.value='18';queue()};
    draw();
  } catch {
    canvas.hidden=true;
    $('.view-controls').textContent='WebAssembly unavailable. Download the renderer to inspect the code.';
  }
})();
