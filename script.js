(()=>{
 'use strict';
 const inFrame = window.self !== window.top;
 const mac = /Mac|iPad|iPhone/i.test(navigator.platform || '');
 const shortcut = /iPhone|iPad|Android/i.test(navigator.userAgent) || (mac && navigator.maxTouchPoints>1)
   ? 'choose Share or Save to Files' : 'press '+(mac ? '⌘S' : 'Ctrl+S');
 for(const view of document.querySelectorAll('.sheetview')){
  const link=view.querySelector('a.save'), open=view.querySelector('a.newtab'), picker=view.querySelector('.pickfile');
  const status=view.querySelector('[role="status"]'), msg=status.querySelector('span');
  const name=link.download;
  const anchor=view.id==='pdf0'?'#deployment-engineering':'#ai-deployment';
  const separate=status.querySelector('a');
  if(inFrame && separate && /^https?:$/.test(location.protocol)){
   const target=new URL(location.href);
   target.hash=anchor;
   separate.href=target.href;
   separate.hidden=false;
  }
  if(!inFrame && location.hash===anchor && typeof view.showPopover==='function'){
   view.showPopover();
   if(/^https?:$/.test(location.protocol))history.replaceState(history.state,'',location.pathname+location.search);
  }
  const canDetach=separate && !separate.hidden;
  const notify=text=>{msg.textContent=text;status.hidden=false;view.scrollTop=0};
  const backup=()=>open.hidden ? 'Open the saved HTML in your browser and choose Download PDF.' : 'Choose Open PDF and '+shortcut+'.';
  const embedded=link.getAttribute('href');
  let blob;
  try{
   const decoded=atob(embedded.split(',')[1]);
   if(!decoded.startsWith('%PDF-') || !decoded.trimEnd().endsWith('%%EOF'))throw new Error('Incomplete file');
   const bytes=Uint8Array.from(decoded,x=>x.charCodeAt(0));
   blob=new Blob([bytes],{type:'application/pdf'});
   const url=URL.createObjectURL(blob);
   link.href=url;
   if(!open.hasAttribute('href')){
    open.href=url;open.hidden=false;
   }
   for(const a of document.querySelectorAll('a.no-pop[download]')) if(a.download===name)a.href=url;
  }catch(e){
   if(!blob && open.hasAttribute('href'))link.href=open.href;
  }
  const canPick=!!blob && !inFrame && window.isSecureContext && typeof window.showSaveFilePicker==='function';
  if(canPick){
   picker.hidden=false;
   picker.addEventListener('click',async()=>{
    if(picker.disabled)return;
    picker.disabled=true;
    try{
     const handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:'PDF document',accept:{'application/pdf':['.pdf']}}]});
     const file=await handle.createWritable();
     await file.write(blob);
     await file.close();
     notify('Saved '+handle.name+'.');
    }catch(error){
     if(error.name==='AbortError')notify('Save cancelled.');
     else notify('Couldn’t save to that location. '+backup());
    }finally{picker.disabled=false}
   });
  }
  link.addEventListener('click',()=>{
   if(canDetach){notify('No file in Downloads? ');return;}
   notify(canPick?'No file in Downloads? Choose Save as… to pick a folder.':'No file in Downloads? '+backup());
  });
  view.addEventListener('toggle',event=>{
   if(event.newState==='closed'){status.hidden=true;msg.textContent=''}
   if(event.newState==='open' && inFrame){
    notify(canDetach?'Trouble downloading? ':'If this preview blocks downloads, open the PDF in a new tab and '+shortcut+'.');
   }
  });
 }
})();

(()=>{
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement;
const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',hour12:true});
function tick(){
 const d=new Date(),parts=Object.fromEntries(clock.formatToParts(d).map(k=>[k.type,k.value]));
 $('nytime').textContent=clock.format(d);
 $('nytime').dateTime=d.toISOString();
 $('hour').setAttribute('transform','rotate('+(+parts.hour*30+parts.minute*.5)+' 9 9)');
 $('minute').setAttribute('transform','rotate('+parts.minute*6+' 9 9)');
}
tick();setInterval(tick,15000);
const switcher=document.querySelector('.daycontrol'),orb=document.querySelector('.disk');
function setScene(dark){
 root.dataset.time=dark?'night':'day';
 $('chrome').content=dark?'#101e36':'#fcf9f0';
 switcher.setAttribute('aria-pressed',String(dark));
 $('modeword').textContent=dark?'Day view':'Night view';
 orb.title=dark?'Switch to day':'Switch to night';orb.setAttribute('aria-label',orb.title);
}
document.querySelectorAll('.mode').forEach(control=>control.addEventListener('click',()=>setScene(root.dataset.time!=='night')));
const options=[...document.querySelectorAll('.choice')];
function show(i){
 options.forEach((b,n)=>{
  b.setAttribute('aria-pressed',String(i===n));
  $(b.getAttribute('aria-controls')).hidden=i!==n;
 });
}
options.forEach((b,i)=>{
 b.addEventListener('click',()=>show(i));
 b.addEventListener('keydown',e=>{
  const step=matchMedia('(max-width:720px)').matches ? 2 : 1;
  const move={ArrowLeft:-1,ArrowRight:1,ArrowDown:step,ArrowUp:-step,Home:-i,End:options.length-1-i}[e.key];
  if(move == null)return;
  e.preventDefault();
  const j=(i+options.length+move)%options.length;
  options[j].focus();show(j);
 });
});
const menu=$('resumes');
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
document.querySelectorAll('.sheetview').forEach(view=>view.addEventListener('toggle',evt=>{
 if(evt.newState==='open'){view.scrollTop=0;menu.open=false;}
}));
})();
