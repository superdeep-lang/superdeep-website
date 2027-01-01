// Project text stays in this document until the visitor chooses a handoff.
(async () => {
  const $ = id => document.getElementById(id);
  const course = await (async () => {
    @orbit_bind@
    return instantiate(@orbit_wasm@);
  })();
  const wasm = bytes => new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
  const bonus = wasm(@magnet_wasm@);
  const tool = wasm(@quota_wasm@);
  const kits = window.superdeepKits;
  const briefs = @brief_data@;
  const clients = {
    codex: 'codex://new?prompt=',
    claude: 'claude://code/new?q=',
    antigravity: 'antigravity://open?prompt='
  };
  const suggestions = {
    game: [
      ['Star magnet', 'Give me a magnet that catches the first star I miss. Make it flash once, then switch off for the rest of the round.'],
      ['Ghost racer', 'Show a glowing ghost of my previous flight. Let me race it and count only my own stars.'],
      ['My idea', '']
    ],
    harness: [
      ['Review edits','Build a small coding agent harness that shows a diff before accepting a change. Keep the previous file after a rejected edit.'],
      ['Retry limit','Show why each proposed edit failed. Stop after two rejected writes and prove that the original file survived.'],
      ['My idea','']
    ],
    mcp: [
      ['Reading list','Build a local MCP server with a book lookup tool. Use a tiny sample catalogue, return a title by ID and handle an unknown ID.'],
      ['Unit converter','Expose an MCP tool that converts minutes to seconds. Reject negative inputs and values above 1440.'],
      ['My idea','']
    ],
    a2a: [
      ['Task router','Build an A2A agent that routes bug reports to engineering and billing questions to support. Return an artifact with the destination.'],
      ['Review queue','Send a support ticket to a local A2A agent. Give urgent tickets priority and return the queue name in an artifact.'],
      ['My idea','']
    ],
    verify: [
      ['Catch a bad fix','Extend the repair harness to reject a function that always returns zero. Show why it fails to preserve 42 and then verify the correct repair.'],
      ['Proof summary','Print a compact report of each proposal, its proved and unresolved obligations and the final accepted body. Check a failing and a passing proposal.'],
      ['My idea','']
    ],
    cli: [
      ['Ticket desk', 'Add a tickets command that limits each booking to six seats. Treat negative requests as zero.'],
      ['Retry budget', 'Add a retry command that allows three attempts for temporary failures and rejects negative attempt numbers.'],
      ['My idea', '']
    ],
    fresh: [
      ['Data app','Build me a reading tracker. Show which books I finished this month and test that partial reads do not count.'],
      ['Creative','Build a tiny generative art app. Make a sunset over mountains from a seed and save a local SVG. The same seed should reproduce the same picture.'],
      ['My idea','']
    ],
    level: [
      ['Getting harder', 'Start easy and make the last four stars tricky.'],
      ['Zigzag', 'Make a zigzag with one short break in the middle.'],
      ['My idea', '']
    ]
  };
  const drafts = Object.fromEntries(Object.entries(suggestions).map(([id, rows]) => [id, rows.map(row=>row[1])]));
  const selected = Object.fromEntries(Object.keys(suggestions).map(id=>[id,0]));
  let level='01101001', trace='01110000', played=false, mode='harness';
  const kitEntries = Object.entries(kits);
  const standard = 'https://superdeep-lang.org/start/0.1.0-alpha.1/agent.txt';
  for (const [name,kit] of kitEntries) {
    const a=document.createElement('a');
    a.href=kit.url;
    a.download=kit.name;
    a.textContent='Get '+name+' kit ↓';
    a.title='SHA-256 '+kit.sha;
    $('kitlinks').append(a);
  }

  const contracts=wasm(@cap_wasm@);
  const harnesses={
    harness:{file:'coding-harness.zip',hash:'@coding_hash@',title:'Coding agent harness',
      note:'Python 3.11+ and local ports. Ollama is optional.',
      instructions:'Read deep guide repair. Use Python 3.11+ with local loopback only. Reproduce the scripted read, failed write, unchanged file, then a corrected write passing three examples. Keep the editor in tools.sd restricted to solution.py and the checker independent. Never run generated model code. Leave the live Ollama option off unless I ask.'},
    verify:{file:'verification-harness.zip',hash:'@verify_hash@',title:'Verification harness',
      note:'Runs offline with the compiler. No model required.',
      instructions:'Keep inspect and propose as the only tools. Verify both proposals against the original Superdeep contract with at least one project proof. Confirm the first is rejected and the repaired body is proven. Read the actual observations.jsonl and extend review.sd. Never execute or install a proposal.'}
  };
  const protocols={
    cli:['Agent-native CLI','./tool quota','CLI  /  JSON output','Move the slider to run quota in WebAssembly. Try the matching CLI command with the compiled starter.',
      'Show ./tool --help and the new command schema. Run it with normal, boundary and malformed inputs. Check JSON output and the exit status.'],
    mcp:['MCP server','tools/call','MCP  /  stdio','The browser runs quota in WebAssembly. The request below calls the same function on the starter’s local MCP server.',
      'Use the local stdio MCP profile in deep guide mcp. Show discovery with tools/list and call the new operation with tools/call using ./tool mcp. Check result.structuredContent and a malformed request. Return a project-local launch example. Do not change my client configuration.'],
    a2a:['A2A agent','SendMessage','A2A  /  task artifact','The browser runs quota in WebAssembly. The starter returns that value as a task artifact for another agent.',
      'Read deep guide a2a. Use ./tool a2a with a structured SendMessage request and fresh message ID for each case. Check the returned task state, artifact data, missing input and a repeated ID. Show a client request. Keep it local.']
  };
  const stages=[
    ['Original file','x','Read the file and the requested bounds.'],
    ['Proposed write','min(8, x)','This handles the upper bound only.'],
    ['Write rejected','min(8, x)','Input −3 returned −3. Expected 1. File unchanged.'],
    ['Revised proposal','max(1, min(8, x))','Try the lower and upper bounds together.'],
    ['Saved to solution.py','max(1, min(8, x))','Three examples passed. One write accepted.']
  ];
  let timer=null;
  function showStep(i){
    const [label,expr,state]=stages[i];
    $('sourceTag').textContent=label;
    $('expression').textContent=expr;
    $('reviewState').textContent=state;
    $('editorCard').dataset.current=String(i);
    document.querySelectorAll('[data-step]').forEach((el,j)=>{
      el.setAttribute('aria-pressed',String(j===i));
      el.classList.toggle('done',j<i);
    });
  }
  function stop(){
    clearInterval(timer);timer=null;
    $('replaySteps').textContent='▶ Replay';
  }
  document.querySelectorAll('[data-step]').forEach((el,i)=>el.onclick=()=>{stop();showStep(i)});
  $('replaySteps').onclick=()=>{
    if(timer){stop();return}
    let i=0;showStep(i);
    $('replaySteps').textContent='Stop';
    timer=setInterval(()=>{showStep(++i);if(i===stages.length-1)stop()},1350);
  };
  function selectFix(index){
    document.querySelectorAll('[data-fix]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.fix)===index)));
    $('candidate').textContent=index===0?'return n':'if n < 0 { return 0 }\nif n > 100 { return 100 }\nreturn n';
    $('cases').replaceChildren();
    let hits=0;
    for (const [n,want] of [[-1,0],[42,42],[127,100]]) {
      const got=Number(contracts.candidate(BigInt(index),BigInt(n)));
      const row=document.createElement('div');
      const ok=got===want;
      if(ok)hits++;
      row.className=ok?'ok':'miss';
      const label=document.createElement('small');
      label.textContent=ok?'Pass':'Expected '+want;
      row.append(n+' → '+got,label);$('cases').append(row);
    }
    $('verdict').textContent=hits+'/3 examples passed. '+(hits===3?'Now check the full contract.':'Check both ends of the range.');
  }
  document.querySelectorAll('[data-fix]').forEach(el=>el.onclick=()=>selectFix(Number(el.dataset.fix)));
  showStep(0);selectFix(0);
  function showTool(units,quota){
    const [title,call,flow,detail]=protocols[mode];
    $('transport').textContent=title;
    $('requested').textContent=units;
    const args={name:'quota',arguments:{requested:units}};
    const rpc={jsonrpc:'2.0',id:1,method:call};
    if(mode==='mcp')rpc.params={...args,_meta:{'io.modelcontextprotocol/protocolVersion':'2026-07-28','io.modelcontextprotocol/clientCapabilities':{}}};
    if(mode==='a2a')rpc.params={message:{messageId:'quota-'+units,role:'ROLE_USER',parts:[{data:args}]}};
    const command='./tool quota --requested '+units+' --json';
    $('command').textContent=mode==='cli'?command:call+'  →  quota('+units+')';
    $('answer').textContent=JSON.stringify({value:quota});
    $('toolFlow').textContent=flow;
    $('protocolDetail').textContent=detail;
    $('wire').textContent=mode==='cli'?command:"printf '%s\\n' '"+JSON.stringify(rpc)+"' | ./tool "+mode;
  }
  const questions={
    harness:'What should your agent do?',mcp:'What tool should your server expose?',a2a:'What task should your agent handle?',
    cli:'What command do you need?',verify:'What should your harness check?',game:'What would you change?',
    level:'Design the next flight',fresh:'What would you like to build?'
  };
  function showSource(){
    const bundle=harnesses[mode];
    const fromKit=!bundle && mode!=='fresh';
    $('sourcePack').hidden=!bundle&&!fromKit;
    if(!bundle&&!fromKit)return;
    const game=mode==='game';
    $('starter').href=bundle?bundle.file:game?'orbit-shift.zip':'agent-tool.zip';
    $('starter').textContent=(bundle?bundle.title:game?'Game starter':'Agent tool starter')+' ZIP ↓';
    $('sourceNote').textContent=bundle?bundle.note:'Optional source. Also included in the kit.';
  }

  function renderFlight(magnet) {
    const score=Number(course.score_run(level,trace));
    const predicted=Number(bonus.assisted(BigInt(score),8n));
    $('outcome').textContent=score+'/8'+(magnet?' → '+predicted+'/8 with magnet':' stars');
    $('runName').textContent=played?'Your route':'Example flight';
    const track=$('track');
    track.replaceChildren();
    let rescue=0;
    [...trace].forEach((digit,i)=>{
      const hit=Number(digit)===Number(course.target_lane(level,i));
      const save=magnet&&!hit&&!rescue;
      if (save) rescue=i+1;
      const node=document.createElement('span'), num=document.createElement('b');
      node.className=hit?'caught':save?'magnet':'';
      node.textContent=hit?'✦':save?'✧':'·';
      num.textContent=i+1;
      node.append(num);
      track.append(node);
    });
    $('trace').textContent=magnet
      ? (rescue?'Preview of the new rule. The magnet would catch star '+rescue+'.'+(score===5?' This flight would win.':''):'Perfect flight. The magnet stays unused.')
      : 'Gold stars mark catches. Your prompt includes all eight lane choices.';
    return {score,predicted};
  }
  function setup(client) {
    const game=mode==='game', fresh=mode==='fresh', name=game?'flight':fresh?'my-app':'toolkit';
    const skills=client==='claude'?'.claude':'.agents';
    const init='deep init '+name+(game?' --game':fresh?'':' --agent');
    const local=kitEntries.some(([,k])=>k.local);
    const mac=$('host').value==='mac';
    const available=kitEntries.map(([platform,kit])=>platform+' '+kit.name+' SHA-256 '+kit.sha).join('\n');
    const lines=[briefs[mode],briefs[$('host').value],briefs.proof];
    if(mac) lines.push('If deep --version matches 0.1.0-alpha.1 and deep guide skill works, use that compiler.');
    if(mac && available){
      lines.push(local?'Otherwise use the supplied local kit for this host. If it is missing, ask for the matching kit. Do not fetch anything.':
        'Otherwise follow '+standard+' for this host. Ask before installing anything.');
      lines.push(available);
      lines.push('The prebuilt Mac kit is ad hoc signed and has no Apple notarization. If blocked, stop and ask to build from source. Verify the ZIP checksum before extracting. From its root read START.txt and skills/superdeep/SKILL.md. Set export PATH="$PWD/bin:$PATH" for this shell only.');
    }else if(mac) lines.push('If absent, ask for the matching kit or a prepared workspace.');
    lines.push('Run deep doctor'+(game?' --game':'')+' --json and read deep guide skill. Stop on setup errors. Choose a fresh directory.');
    const ref=harnesses[mode];
    if(ref) {
      const source=local||!available?'Use the supplied '+ref.file+' or ask for that ZIP if missing.':'Use https://superdeep-lang.org/build/'+ref.file+'.';
      lines.push(source+' Verify SHA-256 '+ref.hash+'. Extract a fresh copy, enter its folder and read README.md and AGENTS.md. Run sh run.sh before and after edits.');
    } else if(!mac) lines.push('Run '+init+' and enter '+name+'. Read the generated project instructions.');
    else if(fresh) lines.push('In a fresh kit run sh start.sh app my-app '+client+'. With an installed compiler use '+init+' instead. Enter my-app and keep the matching skill in the project.');
    else lines.push('In a fresh kit run sh start.sh '+(game?'game':'tool')+' '+name+' '+client+'. With an installed compiler use '+init+' instead. If supplied a starter, use a copy. Enter the project and read AGENTS.md.');
    lines.push('If absent, save deep guide skill output to '+skills+'/skills/superdeep/SKILL.md inside this new project.');
    return lines.join('\n');
  }
  function update() {
    const i=selected[mode], idea=$('idea').value.trim(), client=$('client').value;
    const preset=idea===suggestions[mode][i][1] && i!==2;
    const {score,predicted}=renderFlight(mode==='game' && preset && i===0);
    const units=Number($('units').value), quota=Number(tool.quota(BigInt(units)));
    if(protocols[mode])showTool(units,quota);
    const how='Check the visible result, explain how to use it and report what ran or was skipped. No commits or publishing.';
    let prompt;
    $('summaryIdea').textContent=idea?(idea.length>150?idea.slice(0,147)+'…':idea):'Your idea goes here.';
    const host=mode==='level'?'level':$('host').value;
    $('getkit').hidden=host!=='mac';
    $('hostPicker').hidden=host==='level';
    $('hostNote').textContent=briefs.notes[host]||'';
    const section=briefs.sections[client];
    $('workspaceGuide').href='../docs/workspaces/index.html'+(section?'#'+section:'');
    if(host==='browser') {
      prompt=briefs.browser+'\n\n'+idea+'\n\n'+briefs[mode];
    } else if (harnesses[mode]) {
      const ref=harnesses[mode];
      prompt='Build a Superdeep '+(mode==='verify'?'verification harness':'coding agent harness')+'.\n'+idea+'\n\n'+setup(client)+
        '\n\n'+ref.instructions+' Add a failing case and a successful one for my change. Return the source, run command and evidence from both runs. '+how;
    } else if (mode==='fresh') {
      prompt='Create a new Superdeep project from scratch.\n'+idea+'\n\n'+setup(client)+
        '\n\nImplement the requested behavior in .sd. Add positive and negative tests and a meaningful verified contract. Run deep fmt main.sd, deep check main.sd --json, deep verify main.sd --json --min-proofs 1, deep test main.sd --release and deep run main.sd --release with representative input. Return the working artifact and one way to try it. '+how;
    } else if (mode==='level') {
      prompt='Design one Orbit Shift level. '+idea+' Eight stars, one per crossing. The ship starts high (0). Tap to switch to low (1) and back. My course is '+level+' and '+(played?'my':'a sample')+' route was '+trace+' ('+score+'/8). Use both lanes, start with 0 and make a different course. Reply with exactly eight digits made of 0 and 1, with no extra text.';
    } else if (mode==='game') {
      const task=preset&&i===0?'In an optional magnet mode this flight should score '+predicted+'/8. Test a perfect flight and two misses.':
        preset?'The ghost must follow the recorded lanes without affecting my score.':'Add an acceptance test for the requested change.';
      prompt='Build this playable browser game in Superdeep.\n'+idea+'\n\n'+setup(client)+
        '\n\nFirst replay level '+level+' with route '+trace+' (0 high, 1 low). Confirm score_run returns '+score+'/8. Keep the original mode and tests. Add the requested behavior in orbit.sd and the controls in game.html. '+task+
        ' Run deep game, test controls and restart in a browser if available, and return play.html. '+how;
    } else {
      const task=mode==='cli'&&preset&&i===0?'Test -1, 4 and 9 for results 0, 4 and 6.': 'Test normal and boundary cases.';
      prompt='Build a local '+protocols[mode][0]+' in Superdeep. Keep the shared CLI, MCP and A2A interfaces.\n'+idea+'\n\n'+setup(client)+
        '\n\nKeep quota('+units+') = '+quota+' and the original tests. Implement a typed public function in tools.sd with a useful contract. '+task+
        ' Regenerate with deep tools. Run deep tools --check, deep check main.sd --json, deep verify main.sd --json --min-proofs 1, deep test main.sd --release and deep build main.sd --release -o tool. '+protocols[mode][4]+' '+how;
    }
    if(host!=='level') prompt+='\nWorkspace guide: https://superdeep-lang.org/docs/workspaces/'+(section?'#'+section:'');
    const url=clients[client];
    $('brief').textContent=idea?prompt:'Describe your idea above first.';
    $('feedback').textContent='';
    $('copyIdea').disabled=!idea;
    $('handoff').hidden=!idea||!url;
    if (url&&idea) {
      $('handoff').href=url+encodeURIComponent(prompt);
      $('handoff').textContent='Open in '+$('client').selectedOptions[0].textContent+' ↗';
    } else $('handoff').removeAttribute('href');
    $('sendNote').textContent=host==='browser'?briefs.planning:mode==='level'?'Paste into any chat. Your agent designs the level. Superdeep checks it here.':
      url?'Review the draft in the desktop app before sending. Copy the prompt for cloud sessions.':
      client==='generic'?'Paste into a coding session with file and command access. Review before sending.':
      'Copy the prompt into '+$('client').selectedOptions[0].textContent+' with file and command access. Review before sending.';
  }
  function pick(i) {
    selected[mode]=i;
    Array.from($('picks').children).forEach((e,j)=>e.setAttribute('aria-pressed',String(i===j)));
    $('idea').value=drafts[mode][i];
    update();
  }
  function choose(kind) {
    stop();mode=kind;
    document.querySelector(".builder").dataset.active=mode;
    for (const el of document.querySelectorAll('[data-mode]')) el.setAttribute('aria-pressed',String(el.dataset.mode===(kind==='level'?'game':kind)));
    $('harnessStage').hidden=kind!=='harness';
    $('verifyStage').hidden=kind!=='verify';
    $('gameStage').hidden=kind!=='game'&&kind!=='level';
    $('editGame').setAttribute('aria-pressed',String(kind==='game'));
    $('editLevel').setAttribute('aria-pressed',String(kind==='level'));
    $('freshStage').hidden=kind!=='fresh';
    $('toolStage').hidden=!protocols[kind];
    showSource();
    $('getkit').hidden=kind==='level';
    $('levelControls').hidden=kind!=='level';
    $('kithelp').textContent=kitEntries.length
      ?'Use an Apple Silicon Mac with Clang. Give your agent the kit or use an installed compiler.'
      :'Use a workspace with the matching compiler. Prebuilt kits are awaiting release.';
    $('ideaLabel').textContent=questions[kind];
    if(harnesses[kind])$('kithelp').textContent=kitEntries.length
      ? 'Use an Apple Silicon Mac with Clang. Give your agent the reference ZIP and the compiler kit if needed.'
      : 'Give your agent the reference ZIP in a workspace with Superdeep and Clang.';
    $('picks').replaceChildren();
    suggestions[kind].forEach(([title],i)=>{
      const b=document.createElement('button');
      b.textContent=title;
      b.onclick=()=>{pick(i);if (i===2) $('idea').focus()};
      $('picks').append(b);
    });
    pick(selected[kind]);
  }
  function switchTo(kind){
    choose(kind);
    // Share only the starter type, never the draft.
    try { history.replaceState(null,'','#'+kind); } catch {}
  }
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>switchTo(b.dataset.mode));
  $('editGame').onclick=()=>switchTo('game');
  $('editLevel').onclick=()=>switchTo('level');
  $('client').onchange=update;
  $('host').onchange=update;
  $('units').oninput=update;
  $('idea').oninput=()=>{drafts[mode][selected[mode]]=$('idea').value;update()};
  $('copyIdea').onclick=async()=>{
    try {
      await navigator.clipboard.writeText($('brief').textContent);
      $('feedback').textContent='Copied. Paste into your agent.';
    } catch {
      const opened=$('inspect').open;
      $('inspect').open=true;
      const r=document.createRange();r.selectNodeContents($('brief'));
      getSelection().removeAllRanges();getSelection().addRange(r);
      // Some local file viewers only allow a synchronous copy from a selection.
      let copied=false;
      try { copied=document.execCommand('copy'); } catch {}
      if (copied) {
        getSelection().removeAllRanges();
        $('inspect').open=opened;
        $('feedback').textContent='Copied. Paste into your agent.';
      } else {
        $('feedback').textContent='Prompt selected. Press ⌘C or Ctrl+C, or use Copy on mobile.';
      }
    }
  };
  window.addEventListener('message',e=>{
    const d=e.data;
    if (e.source!==$('orbit').contentWindow || d?.type!=='orbit-run' || d.level!==level ||
      typeof d.trace!=='string' || !course.valid_level(d.trace)) return;
    played=true;trace=d.trace;if(mode==='game'||mode==='level')update();
  });
  function load() {
    const v=$('digits').value.trim();
    if (v.length!==8 || !course.valid_level(v)) {
      $('levelState').textContent='Use exactly eight zeros or ones.';return;
    }
    level=v;
    $('orbit').contentWindow.postMessage({type:'load-level',level},'*');
    $('levelState').textContent='Ready. Press Play.';
    $('orbit').scrollIntoView({block:'nearest'});$('orbit').focus();update();
  }
  $('loadLevel').onclick=load;
  $('digits').onkeydown=e=>{if(e.key==='Enter')load()};
  $('tryLevel').onclick=()=>{$('digits').value=level==='00110110'?'01011010':'00110110';load()};
  function visit(){
    const kind=location.hash.slice(1);
    choose(kind==='tool'?'cli':Object.hasOwn(suggestions,kind)?kind:'harness');
  }
  window.addEventListener('hashchange',visit);
  visit();
})().catch(err=>{
  document.getElementById('feedback').textContent='Interactive preview unavailable. Use the starter downloads below.';
  document.getElementById('copyIdea').disabled=true;
  console.error(err);
});
