// Supply each pair of timing windows to the same Superdeep calculation used by the CLI.
(() => {
  const $=s=>document.querySelector(s);
  const button=$('#run-replay'),note=$('#replay-message'),amount=$('#progress-count');
  const data=timingFiles['samples.csv'];
  const reference=timingFiles['expected.csv'];
  const chunks=[];
  let key='';
  for(const row of data.trimEnd().split('\n').slice(1)){
    const id=row.split(',')[0];
    if(id!==key){key=id;chunks.push({id,raw:''})}
    chunks[chunks.length-1].raw+=row+'\n';
  }
  const expected=reference.trimEnd().split('\n').slice(1);
  const tiles=chunks.map(({id})=>{
    const tile=document.createElement('i');
    tile.title=id;$('#tiles').append(tile);return tile;
  });
  const next=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  button.disabled=false;
  button.onclick=async()=>{
    tiles.forEach(t=>t.className='');button.disabled=true;
    amount.textContent='0 / 41';
    let completed=0;
    try{
      if(chunks.length!==41||expected.length!==82)throw new Error('Unexpected number of records.');
      const api=new WebAssembly.Instance(new WebAssembly.Module(@report_wasm@)).exports;
      const encoder=new TextEncoder(),decoder=new TextDecoder();
      for(const [i,chunk] of chunks.entries()){
        note.textContent='Recalculating '+chunk.id;tiles[i].className='working';
        await next();
        const view=encoder.encode(chunk.raw);
        api.sdeep_reset();
        const at=api.sdeep_alloc(view.length);
        new Uint8Array(api.memory.buffer,at,view.length).set(view);
        const start=api.recalculate(at,view.length,BigInt(i));
        const output=decoder.decode(new Uint8Array(api.memory.buffer,start,api.sdeep_length()));
        if(output!==expected.slice(i*2,i*2+2).join('\n'))throw new Error('Mismatch for '+chunk.id);
        tiles[i].className='match';completed++;
        amount.textContent=completed+' / 41';
      }
      note.textContent='All 82 rows match. Verified 41 verdicts across both runs.';
    }catch(err){
      if(tiles[completed])tiles[completed].className='mismatch';
      note.textContent='Replay incomplete. '+err.message+' Try the terminal steps below.';
    }finally{
      button.disabled=false;button.firstChild.textContent='Run again ';
    }
  };
})();
