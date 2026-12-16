/* Fictional, in-memory teaching example. There is no portal connection. */
(() => {
  'use strict';
  const panel = document.getElementById('case-1');
  const find = selector => panel.querySelector(selector);
  const el = name => find('#b-' + name);
  const scene = find('.scene-art');
  const canvas = find('.crossing');
  const primary = el('main'), alternate = el('alt');
  const proof = find('.proof'), verdict = find('.verdict');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ns = 'http://www.w3.org/2000/svg';
  const TOTAL = 50, WAITING = 35;
  const ticks = Array.from({length: TOTAL}, () =>
    find('.tickets').appendChild(document.createElement('i')));
  const set = (node, name, value) => node.setAttribute(name, value);
  const path = (id, value) => set(el(id),'d',value);
  const locate = (node,x,y,scale=1,angle=0) =>
    set(node,'transform','translate('+x+' '+y+') rotate('+angle+') scale('+scale+')');
  let phase = 'ready', received = true, count = 0, manual = false;
  let width, stationScale, slipScale, tracks, frame, progress = 0;
  const instant = () => manual || reduced.matches;
  const moving = { running: 4940, checking: 970, accepting: 880, retrying: 1460, finishing: 2140 };
  const stoppedAt35 = () => ['timeout','blocked','checking','evidence','hold','accepting','retrying'].includes(phase);

  // Recompose the river instead of scaling the entire desktop diagram down to a phone.
  function layout(){
    if (!scene.clientWidth || !scene.clientHeight) return;
    width = 304 * scene.clientWidth / scene.clientHeight;
    const W = width, mid = W/2;
    set(canvas,'viewBox','0 0 '+W+' 304');
    stationScale = Math.min(1,W/690);
    slipScale = Math.min(1.05, W/880 + .29);
    const s = stationScale;
    const offset = 254*(1-s);
    const start = 162*s, end = W-start, length = end-start;
    const labelPos = Math.max(100*s/W*100,10.1,52/scene.clientWidth*100)+'%';
    scene.parentNode.style.setProperty('--station',labelPos);
    set(el('half-rect'),'x',mid);
    locate(el('mailroom'),0,offset,s);
    locate(el('terminal'),W,offset,s);
    set(el('east'),'transform','translate('+W+' 0) scale(-1 1)');
    set(el('east').parentNode,'transform','translate(0 '+(259*(1-s))+') scale(1 '+s+')');
    locate(el('orb'),W*.655,W<760?33:0,W<760?.86:1);
    locate(el('glow'),W*.655,0);
    locate(el('birds'),W*.258,51,s*.81);
    const clouds = [[.16,69,79],[.18,76,45],[.73,46,81],[.765,53,52],[.55,141,64],[.52,148,104],[.3,168,38]];
    path('clouds',clouds.map(([x,y,w])=>'M'+(x*W)+' '+y+'h'+w*s).join(''));
    path('stars',Array.from({length:42},(_,i)=>'M'+(31+i*173.1%W)+' '+(10+i*97.2%156)+'h.12').join(''));
    const west = W*.31, east = W*.69;
    locate(el('westpier'),west-18,182);
    locate(el('eastpier'),east-18,182);
    let wires='', ropes='';
    for (const [a,b] of [[west-east+west,west],[west,east],[east,2*east-west]]){
      wires += 'M'+a+' 196 Q'+(a+b)/2+' 266 '+b+' 196';
      for(let u=1;u<28;u++) {
        const t=u/28;
        ropes += 'M'+(a+(b-a)*t)+' '+(196+140*t*(1-t))+'V239';
      }
    }
    path('wires',wires);path('ropes',ropes);
    const y1=offset+169*s, y2=offset+202*s;
    const c1=(4*88-y1)/3, c2=(4*205-y2)/3;
    const from=start+.24*length, to=end-.24*length;
    const out='M'+start+' '+y1+'C'+from+' '+c1+' '+to+' '+c1+' '+end+' '+y1;
    const back='M'+end+' '+y2+'C'+to+' '+c2+' '+from+' '+c2+' '+start+' '+y2;
    path('out',out);path('out-glow',out);path('in',back);path('in-glow',back);
    tracks=['out','in'].map(id=>({curve:el(id),length:el(id).getTotalLength()}));
    const arrows = (index) => [.115,.885].map(t=>{
      const p=at(index,t), q=at(index,t+.005);
      const angle=Math.atan2(q.y-p.y,q.x-p.x);
      const a=Math.cos(angle)*9*s,b=Math.sin(angle)*9*s;
      return 'M'+(p.x-a-b*.72)+' '+(p.y-b+a*.72)+'L'+p.x+' '+p.y+'l'+(-a+b*.72)+' '+(-b-a*.72);
    }).join('');
    path('arrows',arrows(0)); path('return',arrows(1));
    locate(el('break'),mid,205,slipScale);
    paint(progress);
  }
  function at(track,t){
    const {curve,length}=tracks[track];
    return curve.getPointAtLength(Math.max(0,Math.min(1,t))*length);
  }
  // Each moving invoice and its returning receipt follow the two actual SVG curves.
  const tokens = Array.from({length:18},()=>{
    const group=el('tokens').appendChild(document.createElementNS(ns,'g'));
    const icon=group.appendChild(document.createElementNS(ns,'use'));
    const text=group.appendChild(document.createElementNS(ns,'text'));
    set(text,'y',4);
    return {group,icon,text,kind:null};
  });
  let used;
  function travel(track,t,n,scale=1,angle=0,opacity=1) {
    if (t<0 || t>1 || used===tokens.length) return;
    const {group,icon,text}=tokens[used];
    if(tokens[used].kind!==track){
      set(icon,'href',track?'#b-answer':'#b-form');
      tokens[used].kind=track;
    }
    const word=track?'':String(n).padStart(2,'0');
    if(text.textContent!==word)text.textContent=word;
    const pt=at(track,t);
    locate(group,pt.x,pt.y,slipScale*scale,angle);
    set(group,'opacity',opacity);
    used++;
  }
  function tally(value,pending=0){
    count=value;
    if(el('count').textContent!==String(count)) el('count').textContent=count;
    ticks.forEach((tick,i)=>{
      const state=i<count?'filed':i===WAITING-1 && stoppedAt35()?'wait':i<pending?'sent':'';
      if(tick.className!==state)tick.className=state;
    });
  }
  function stream(t,start,number,fromTime,toTime) {
    const pace=(toTime-fromTime)/(number-1+8);
    const time=(t-fromTime)/pace;
    const queued=Math.min(number,Math.max(0,Math.floor(time)+1));
    const confirmed=Math.min(number,Math.max(0,Math.floor(time-8+.0001)+1));
    tally(start+confirmed,start+queued);
    for(let i=confirmed;i<queued;i++){
      const p=(time-i)/4;
      if(p<1)travel(0,p,start+i+1,.86,14*(p-.5));
      else travel(1,p-1,start+i+1,.87);
    }
  }
  function paint(p) {
    progress=p;
    if(!tracks)return;
    used=0;
    const warning=phase==='timeout'||phase==='checking';
    set(el('break'),'display',warning?'inline':'none');
    set(el('zoom'),'display',phase==='checking'?'inline':'none');
    if (phase==='ready') {
      tally(0);
      travel(0,.245,3,.86,-14);travel(0,.5,2,.99,-3);travel(0,.755,1,.95,12);
    } else if (phase==='running') {
      const t=p*moving.running;
      stream(t,0,34,0,3180);
      // Leave a short beat at 34 before dispatching 35 on its own.
      if(t>=3560){
        tally(34,35);
        const fraction=Math.min(1,(t-3560)/910);
        if(fraction<1)travel(0,fraction,35,1.12,20*(fraction-.5));
        else{
          const stopped=Math.min(1,(t-4470)/420);
          locate(el('break'),width/2,205,slipScale*stopped);
          set(el('break'),'display','inline');
        }
      }
    } else if(stoppedAt35()){
      tally(34);
      if (warning){
        locate(el('break'),width/2,205,slipScale);
        travel(0,.5,35,1.14,-4);
        if(phase==='checking'){
          const u=.5-.5*Math.cos(Math.PI*p);
          locate(el('zoom'),width/2+u*(width/2-97*stationScale),199-38*Math.sin(Math.PI*p),slipScale);
        }
      }
      if(phase==='accepting')travel(1,p,35,1.65);
      if(phase==='retrying'){
        if(p<.5)travel(0,2*p,35,1.18);
        else travel(1,2*p-1,35,1.65);
      }
    } else if(phase==='resolved'){
      tally(35);travel(0,.5,35,1.18,-3);travel(1,.5,35,1.58);
    } else if(phase==='finishing')stream(p*moving.finishing,35,15,0,moving.finishing);
    else if(phase==='done')tally(50);
    while(used<tokens.length){
      const g=tokens[used++].group;
      if(g.getAttribute('opacity')!=='0')set(g,'opacity',0);
    }
  }

  // Only explicit visitor choices can cross the verification and review checkpoints.
  function view(title,body,next,other='',top='Invoice',bottom='Confirmation'){
    el('head').textContent=title;
    el('body').textContent=body;
    el('status').textContent='Fictional simulation. '+count+' of 50 confirmed. ';
    primary.querySelector('span').textContent=next;
    alternate.textContent=other;
    alternate.hidden=!other;
    find('.out-label').textContent=top;
    find('.in-label').textContent=bottom;
  }
  function enter(next){
    cancelAnimationFrame(frame);
    phase=next;
    panel.dataset.phase=phase;
    el('inspect').hidden=phase!=='timeout';
    // A broken return line indicates no reply. It says nothing about receipt.
    for(const id of ['in','in-glow','return']){
      if(phase==='timeout'||phase==='checking')set(el(id),'clip-path','url(#b-half)');
      else el(id).removeAttribute('clip-path');
    }
    panel.dataset.result=received?'received':'missing';
    if(moving[phase] && instant()){finish();return}
    const showProof=phase==='evidence'||phase==='blocked';
    proof.hidden=!showProof;
    if(showProof){
      find('.theirs span').textContent=phase==='blocked'?'Second copy':'Mock portal';
      find('.theirs i').textContent=phase==='blocked'?'Blocked':received?'Received':'Not received';
    }
    verdict.hidden=phase!=='hold'&&phase!=='done';
    if(!verdict.hidden){
      verdict.querySelector('span').textContent=phase==='hold'?'On hold':'Confirmed';
      verdict.querySelector('strong').textContent=phase==='hold'?'Invoice 35':'50 of 50';
    }
    paint(0);
    switch(phase){
      case 'ready':
        view('Send a batch of 50 invoices.','Watch each reply come back. You’ll decide what to do if one goes missing.','Start batch');break;
      case 'running':
        view('Follow the return path.','Each reply confirms one invoice. The queue saves your place.','Skip animation');break;
      case 'timeout':
        view('Invoice 35 timed out.','No reply came back. Check the mock portal to see whether 35 arrived.','Check mock portal','Why not retry?','Invoice','No reply');break;
      case 'blocked':
        view('A second copy could bill twice.','The first invoice may already be on file. The queue blocks a retry and keeps 36–50 on hold.','Check mock portal');break;
      case 'checking':
        view('Checking invoice 35…','Compare the queue copy with a fictional portal record.','Skip animation','','Invoice','Checking…');break;
      case 'evidence':
        if(received)view('The mock portal received 35.','The numbers match. Only the reply was lost. Accept the receipt or leave it for a colleague to check.','Accept receipt','Hold for review');
        else view('The mock portal didn’t receive 35.','The mock record explicitly says “Not received.” You can retry just this invoice or leave it for review.','Retry 35 once','Hold for review');
        break;
      case 'hold':
        view('Waiting for a colleague’s review.','Invoice 35 stays open. Nothing else will be sent. Check the same fictional record again when you’re ready.','Review invoice 35');break;
      case 'accepting':
        view('Bringing the receipt back.','The original invoice stays on file. No second copy is sent.','Skip animation','','On file','Receipt');break;
      case 'retrying':
        view('Sending just invoice 35 again.','The first 34 remain confirmed while we wait for this reply.','Skip animation','','One retry','Confirmation');break;
      case 'resolved':
        view('Ready to resume at 36.',received?'You matched the receipt without resending 35. The last 15 invoices are waiting.':'The mock portal confirmed the single retry. The last 15 invoices are still waiting.','Resume at 36','Try other outcome','Invoice','Confirmed');break;
      case 'finishing':
        view('Sending invoices 36–50.','The queue picks up where you left off. No earlier invoices are repeated.','Skip animation');break;
      case 'done':
        view('All 50 confirmed in this simulation.',received?'The reply for 35 went missing. Checking first kept a second copy out of the queue.':'Invoice 35 needed one retry. You verified it first and left the other 49 alone.','Replay batch','Try other outcome');break;
    }
    if (moving[phase]) {
      let start=null;
      const run=now=>{
        if(start===null)start=now;
        const p=Math.min(1,(now-start)/moving[phase]);
        paint(p);
        if(p===1)finish();
        else frame=requestAnimationFrame(run);
      };
      frame=requestAnimationFrame(run);
    }
  }
  function finish(){
    const destination={running:'timeout',checking:'evidence',accepting:'resolved',retrying:'resolved',finishing:'done'};
    if(destination[phase])enter(destination[phase]);
  }
  // A held key should never accept a receipt or approve a retry.
  panel.addEventListener('keydown',event=>{
    if(event.repeat && (event.key==='Enter'||event.key===' '))event.preventDefault();
  });
  el('inspect').addEventListener('click',()=>{
    if(phase!=='timeout')return;
    enter('checking');
    primary.focus({preventScroll:true});
    primary.scrollIntoView({block:'nearest',behavior:'instant'});
  });
  primary.addEventListener('click',()=>{
    if(moving[phase]){finish();return}
    if(phase==='ready'||phase==='done')enter('running');
    else if(phase==='timeout'||phase==='blocked')enter('checking');
    else if(phase==='evidence')enter(received?'accepting':'retrying');
    else if(phase==='hold')enter('evidence');
    else if(phase==='resolved')enter('finishing');
  });
  alternate.addEventListener('click',()=>{
    if(phase==='timeout')enter('blocked');
    else if(phase==='evidence')enter('hold');
    else if(phase==='done'||phase==='resolved'){
      received=!received;
      enter('timeout');
    }
    primary.focus({preventScroll:true});
    primary.scrollIntoView({block:'nearest',behavior:'instant'});
  });
  el('reset').addEventListener('click',()=>{received=true;enter('ready')});
  function updateMotion(){
    panel.classList.toggle('instant',instant());
    set(el('motion'),'aria-pressed',String(instant()));
    if(instant())finish();
  }
  el('motion').addEventListener('click',()=>{manual=!manual;updateMotion()});
  reduced.addEventListener('change',updateMotion);
  new ResizeObserver(layout).observe(scene);
  new MutationObserver(()=>{
    if(panel.hidden)finish();else layout();
  }).observe(panel,{attributes:true,attributeFilter:['hidden']});
  updateMotion();layout();enter('ready');
})();
