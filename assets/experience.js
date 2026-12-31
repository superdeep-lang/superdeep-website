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
