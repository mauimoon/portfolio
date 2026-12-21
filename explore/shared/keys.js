// Keycap carousel: a short arc of keycaps that rotates like a dial and snaps to the
// centre slot. The centred key is the selected filter. Nothing moves on its own:
// it only animates after a drag, a scroll, a click or a key press, then stops.
// Usage: KeyCarousel(el, {items:[{d,name,n,glyph}], value, mat, onChange})
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function KeyCarousel(root,opt){
 const items=opt.items,n=items.length,snd=()=>window.KeySound;
 root.classList.add('kr');root.dataset.mat=opt.mat||'smoke';
 root.innerHTML='';
 const chassis=document.createElement('div');chassis.className='kr-chassis';chassis.setAttribute('aria-hidden','true');chassis.innerHTML=CHASSIS;
 const stage=document.createElement('div');stage.className='kr-stage';
 stage.setAttribute('role','radiogroup');stage.setAttribute('aria-label',opt.label||'Filter projects by discipline');
 const keys=items.map((it,i)=>{const b=document.createElement('button');b.type='button';b.className='kc';b.dataset.d=it.d;
  b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.tabIndex=-1;
  b.setAttribute('aria-label',it.name+', '+it.n+' projects');
  b.innerHTML='<span class="kc-stem" aria-hidden="true"></span><span class="kc-wall" aria-hidden="true"></span><span class="kc-top" aria-hidden="true"><span class="kc-sw"></span><span class="kc-name">'+it.name+'</span><span class="kc-meta">'+(it.glyph||'')+'<span class="kc-n">'+it.n+'</span></span></span>';
  stage.appendChild(b);return b;});
 const prev=mkArrow('prev','‹'),next=mkArrow('next','›');
 root.append(chassis,stage,prev,next);
 function mkArrow(c,t){const a=document.createElement('button');a.type='button';a.className='kr-arrow kr-'+c;a.tabIndex=-1;a.setAttribute('aria-hidden','true');a.textContent=t;return a;}

 let pos=Math.max(0,items.findIndex(i=>i.d===opt.value)),vel=0,target=pos,raf=0,sel=-1,lastTick=Math.round(pos);
 const geo=()=>{const w=root.clientWidth,kw=keys[0].offsetWidth;return{kw,step:w<560?.42:.34,R:(kw*1.02)/(w<560?.42:.34)};};
 let G=geo();
 const wrap=o=>{o=((o%n)+n)%n;return o>n/2?o-n:o;};
 function render(){const flat=reduce.matches;
  keys.forEach((k,i)=>{const o=wrap(i-pos),a=Math.abs(o);
   let x,z,ry;
   if(flat){x=o*G.kw*1.06;z=0;ry=0;}else{const t=Math.max(-1.45,Math.min(1.45,o*G.step));x=G.R*Math.sin(t);z=G.R*(Math.cos(t)-1);ry=t*180/Math.PI*.82;}
   const fade=a<1.6?1:Math.max(0,1-(a-1.6)/1.6);
   k.style.transform='translate(-50%,-50%) translate3d('+x.toFixed(1)+'px,0,'+z.toFixed(1)+'px) rotateY('+ry.toFixed(2)+'deg)';
   k.style.opacity=fade.toFixed(3);k.style.zIndex=100-Math.round(a*10);
   k.style.setProperty('--lit',Math.max(0,1-a).toFixed(3));
   k.style.pointerEvents=fade<.25?'none':'';});
  const r=Math.round(pos);if(r!==lastTick){lastTick=r;if(snd())snd().play('pressUp',.1,0,0,true);}}
 function loop(){const k=170,c=2*Math.sqrt(k)*.74,dt=1/60;
  let d=target-pos;vel+=(k*d-c*vel)*dt;pos+=vel*dt;
  if(Math.abs(d)<.0008&&Math.abs(vel)<.0008){pos=target;vel=0;raf=0;render();settle();return;}
  render();raf=requestAnimationFrame(loop);}
 function animate(){if(reduce.matches){pos=target;vel=0;render();settle();return;}if(!raf)raf=requestAnimationFrame(loop);}
 function go(t,focus){target=Math.round(t);const cur=Math.round(pos);
  // take the short way round the dial
  let delta=wrap(target-cur);target=cur+delta;
  select(((target%n)+n)%n,focus);animate();}
 function select(i,focus){if(i===sel)return;const was=sel;sel=i;
  keys.forEach((k,j)=>{const on=j===i;k.setAttribute('aria-checked',on);k.tabIndex=on?0:-1;k.classList.toggle('on',on);});
  if(focus)keys[i].focus({preventScroll:true});
  if(was>=0)press(keys[i]);
  opt.onChange&&opt.onChange(items[i].d,was<0);}
 function press(k){k.classList.add('down');const s=snd();if(s){s.play('press',.8,0,.03,false);}
  setTimeout(()=>{k.classList.remove('down');if(s)s.play('pressUp',.32,0,.02,false);},reduce.matches?60:140);}
 function settle(){/* centred key is already selected; nothing else moves */}

 // pointer: drag to spin, tap a key to bring it to the centre
 let drag=null;
 stage.addEventListener('pointerdown',e=>{if(e.button>0)return;cancelAnimationFrame(raf);raf=0;
  drag={x:e.clientX,p:pos,moved:false,hist:[[e.timeStamp,e.clientX]],id:e.pointerId,key:e.target.closest('.kc')};
  if(drag.key)drag.key.classList.add('hov');});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(dx)>6){drag.moved=true;stage.setPointerCapture(e.pointerId);root.classList.add('dragging');if(drag.key)drag.key.classList.remove('hov');}
  if(drag.moved){pos=drag.p-dx/(G.kw*1.02);render();drag.hist.push([e.timeStamp,e.clientX]);if(drag.hist.length>6)drag.hist.shift();}});
 const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;root.classList.remove('dragging');
  keys.forEach(k=>k.classList.remove('hov'));
  if(!d.moved){if(d.key){const i=keys.indexOf(d.key);if(i===sel)press(d.key);go(Math.round(pos)+wrap(i-pos),false);}else animate();return;}
  const h=d.hist,a=h[0],b=h[h.length-1],v=(b[0]-a[0])>0?-(b[1]-a[1])/(b[0]-a[0])/(G.kw*1.02):0; // keys per ms
  const fling=Math.max(-2,Math.min(2,v*180));
  go(pos+fling,true);};
 addEventListener('pointerup',end);addEventListener('pointercancel',end);
 stage.addEventListener('click',e=>{if(e.detail===0){const k=e.target.closest('.kc');if(k){const i=keys.indexOf(k);if(i===sel)press(k);else go(Math.round(pos)+wrap(i-pos),true);}}});

 // trackpad / horizontal wheel; vertical scrolling is left to the page
 let wt=0;
 root.addEventListener('wheel',e=>{const dx=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:(e.shiftKey?e.deltaY:0);if(!dx)return;e.preventDefault();
  cancelAnimationFrame(raf);raf=0;pos+=dx/(G.kw*1.4);render();clearTimeout(wt);wt=setTimeout(()=>go(pos,false),120);},{passive:false});

 stage.addEventListener('keydown',e=>{const m={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
  if(m){e.preventDefault();go(Math.round(target)+m,true);return;}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();const i=e.key==='Home'?0:n-1;go(Math.round(target)+wrap(i-sel),true);return;}
  if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();press(keys[sel]);}});
 prev.addEventListener('click',()=>go(Math.round(target)-1,false));
 next.addEventListener('click',()=>go(Math.round(target)+1,false));
 addEventListener('resize',()=>{G=geo();render();});
 reduce.addEventListener?.('change',()=>render());
 render();select(Math.round(pos)%n,false);
 return{set(d){const i=items.findIndex(x=>x.d===d);if(i>=0)go(Math.round(target)+wrap(i-sel),false);},setMat(m){root.dataset.mat=m;}};
}
// An organic skeletal chassis, after the open-frame look of skeletal keyboards:
// a rounded spine with long rounded windows cut through it.
const CHASSIS='<svg viewBox="0 0 1200 160" preserveAspectRatio="none"><defs>'+
 '<linearGradient id="krA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4257"/><stop offset=".45" stop-color="#172A3A"/><stop offset="1" stop-color="#0c1620"/></linearGradient>'+
 '<linearGradient id="krE" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
 '<path fill="url(#krA)" fill-rule="evenodd" d="M80 18H1120a62 62 0 0 1 0 124H80a62 62 0 0 1 0-124Z'+
 [0,1,2,3,4,5,6,7].map(i=>{const x=128+i*122;return 'M'+(x+22)+' 52h58a22 22 0 0 1 0 44h-58a22 22 0 0 1 0-44Z';}).join('')+'"/>'+
 '<path d="M90 19.5H1110" stroke="url(#krE)" stroke-width="1.5"/></svg>';
window.KeyCarousel=KeyCarousel;
})();
