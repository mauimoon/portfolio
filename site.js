// Keycap carousel: a short arc of keycaps that rotates like a dial and snaps to the
// centre slot. The centred key is the selected filter. Nothing moves on its own:
// it only animates after a drag, a scroll, a click or a key press, then stops.
// Usage: KeyCarousel(el, {items:[{d,name,n,glyph}], value, onChange})
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const ARROW=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
function KeyCarousel(root,opt){
 const items=opt.items,n=items.length,snd=()=>window.KeySound;
 root.classList.add('kr');
 root.innerHTML='';
 const stage=document.createElement('div');stage.className='kr-stage';
 stage.setAttribute('role','radiogroup');stage.setAttribute('aria-label',opt.label||'Filter projects by discipline');
 const keys=items.map((it,i)=>{const b=document.createElement('button');b.type='button';b.className='kc';b.dataset.d=it.d;
  b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.tabIndex=-1;
  b.setAttribute('aria-label',it.name+', '+it.n+' projects');
  b.innerHTML='<span class="jk" aria-hidden="true"><span class="cap"><span class="kc-name">'+it.name+'</span><span class="kc-meta">'+(it.glyph||'')+'<span>'+it.n+'</span></span></span></span>';
  stage.appendChild(b);return b;});
 const prev=mkArrow('prev',ARROW('M14.5 6l-6 6 6 6')),next=mkArrow('next',ARROW('M9.5 6l6 6-6 6'));
 root.append(stage,prev,next);
 function mkArrow(c,t){const a=document.createElement('button');a.type='button';a.className='ib kr-arrow kr-'+c;a.tabIndex=-1;a.setAttribute('aria-hidden','true');a.innerHTML=t;return a;}

 let pos=Math.max(0,items.findIndex(i=>i.d===opt.value)),vel=0,target=pos,raf=0,sel=-1,lastTick=Math.round(pos);
 const geo=()=>{const w=root.clientWidth,kw=keys[0].offsetWidth;return{kw,step:w<560?.42:.34,R:(kw*1.02)/(w<560?.42:.34)};};
 let G=geo();
 const wrap=o=>{o=((o%n)+n)%n;return o>n/2?o-n:o;};
 function render(){const flat=reduce.matches;root.classList.toggle('flat',flat);if(flat){keys.forEach(k=>{k.style.transform='';k.style.opacity='';k.style.zIndex='';k.style.pointerEvents='';});return;}if(!G.kw)G=geo();
  keys.forEach((k,i)=>{const o=wrap(i-pos),a=Math.abs(o);
   let x,z,ry;
   {const t=Math.max(-1.45,Math.min(1.45,o*G.step));x=G.R*Math.sin(t);z=G.R*(Math.cos(t)-1);ry=t*180/Math.PI*.82;}
   const fade=a<1.6?1:Math.max(0,1-(a-1.6)/1.6);
   k.style.transform='translate(-50%,-50%) translate3d('+x.toFixed(1)+'px,0,'+z.toFixed(1)+'px) rotateY('+ry.toFixed(2)+'deg)';
   k.style.opacity=fade.toFixed(3);k.style.zIndex=100-Math.round(a*10);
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
 if('ResizeObserver'in window)new ResizeObserver(()=>{const g=geo();if(g.kw!==G.kw||g.R!==G.R){G=g;render();}}).observe(root);
 reduce.addEventListener?.('change',()=>render());
 render();select(Math.round(pos)%n,false);
 return{set(d){const i=items.findIndex(x=>x.d===d);if(i>=0)go(Math.round(target)+wrap(i-sel),false);}};
}
window.KeyCarousel=KeyCarousel;
})();

{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const body=document.body,root=document.documentElement,kb=$('#kb'),enter=$('#enter'),keys=$$('.k');
let mode='arrival',busy=false;
// the light under the board falls off towards its ends, so one-unit keys come in three pictures
keys.forEach(k=>{const x=parseFloat(k.style.getPropertyValue('--x'));if(k.classList.contains('w1'))k.classList.add(x<5.2?'at-l':x>9.8?'at-r':'at-c');});

// the board is sized by the short script at the top of index.html, before first paint

// ----- key sound: Marble, off until the visitor turns it on -----
// marble-keys.wav holds a few presses and releases for each size of key. Credits: media/keys/SOUND-CREDITS.txt
// The name has its own file: one Marble keystroke, split into hit, body and ring. The hit is the same on
// all thirteen letters; only the ring changes pitch, so the keyboard itself carries the tune.
const CLIPS={"key":[[[0.0,0.0734],[0.0784,0.0765],[0.1599,0.0766],[0.2415,0.0768],[0.3233,0.0762],[0.4045,0.0798],[0.4893,0.0777],[0.572,0.0781]],[[0.6551,0.0545],[0.7145,0.0549],[0.7744,0.0554],[0.8349,0.0554],[0.8953,0.0558]]],"space":[[[0.9561,0.0886],[1.0496,0.0878],[1.1424,0.085]],[[1.2323,0.0653],[1.3027,0.0653]]],"shift":[[[1.373,0.0771],[1.455,0.0739]],[[1.5339,0.0655],[1.6044,0.0771]]],"back":[[[1.6865,0.0739],[1.7653,0.0736]],[[1.8439,0.0608],[1.9097,0.0611]]],"enter":[[[1.9758,0.0838],[2.0646,0.0796]],[[2.1492,0.0783],[2.2324,0.0771]]]};
const PART={"impact":[0.0781,0.026],"body":[0.1101,0.0691],"ring":[0.1852,0.46],"release":[0.6512,0.0511]};
const RING=[698.46,830.61,1046.5,1244.51,1046.5,830.61,932.33, 783.99,1046.5,1318.51,1108.73,932.33,698.46]; // F minor, A flat, C, G diminished, home to F
const EVEN=[1.389,1.392,1.39,1.216,1.387,1.372,1.212,1.428,1.402,1.171,1.279,1.209,1.377]; // brings every letter to the same perceived loudness
const nameKeys=$$('.k-n'),seat=new Map(keys.map((k,i)=>[k,(i*37%100)/100]));
const VOLUME=.25; // the whole site's sound level: every sound passes through this one control
let ac=null,bus=null,master=null,hits=[],soundOn=false,files={},keyBuf=null,nameBuf=null,recent=[];const last={};
const wav=n=>files[n]=files[n]||fetch('media/keys/'+n+'.wav').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(()=>{delete files[n];return null;});
const fetchSound=()=>{wav('marble-name');wav('marble-keys');};
const decode=async n=>{const f=await wav(n);return f&&ac.decodeAudioData(f.slice(0));};
const near=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.155;
function initAudio(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();
   const lim=ac.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=4;lim.ratio.value=12;lim.attack.value=.001;lim.release.value=.06;
   bus=ac.createGain();bus.gain.value=1.61;master=ac.createGain();master.gain.value=0;bus.connect(lim).connect(master).connect(ac.destination);}
  if(ac.state==='suspended')ac.resume();return true;}catch(e){return false;}}
async function loadName(){return nameBuf=nameBuf||await decode('marble-name');}
async function loadSound(){await Promise.all([loadName(),keyBuf||decode('marble-keys').then(b=>keyBuf=b)]);return!!(keyBuf&&nameBuf);}
function out(gain,pan,to){const g=ac.createGain();g.gain.value=gain;let n=g;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan||0;n=g.connect(p);}n.connect(to||bus);return g;}
// keys pressed on top of each other share the level of one key, so a fast run never swells
function share(){const t=ac.currentTime;hits=hits.filter(x=>t-x<.14);hits.push(t);return 1/(1+(hits.length-1)*.75);}
const sizeOf=k=>{const c=k&&k.dataset.code||'';return c==='Space'?'space':c.startsWith('Shift')?'shift':c==='Backspace'?'back':k&&k===enter?'enter':'key';};
// each key keeps its own fixed pitch; each press differs from the last by a hair
function strike(k,up,gain){if(!soundOn||!keyBuf)return;const t=sizeOf(k),L=CLIPS[t][up?1:0],id=t+(up?1:0);let i=Math.floor(Math.random()*L.length);if(i===last[id])i=(i+1)%L.length;last[id]=i;
 const s=ac.createBufferSource();s.buffer=keyBuf;s.playbackRate.value=(.978+(k?seat.get(k):.5)*.044)*(1+near()*.004);s.connect(out(gain*share()*(1+near()*.025),k?panOf(k)*.7:0));s.start(ac.currentTime+.003,...L[i]);}
function ring(i,o={}){if(!soundOn||!nameBuf)return;const t=o.when||ac.currentTime,f=RING[i],to=out((o.gain??1)*(o.when?1:share())*EVEN[i]*(1+near()*.02),panOf(nameKeys[i])*.7,o.to);
 const part=(name,rate,gain,when,tau)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=nameBuf;s.playbackRate.value=rate;g.gain.setValueAtTime(gain,when);
  if(tau)g.gain.setTargetAtTime(0,when+.004,1/Math.max(1,1/tau-rate/.07));s.connect(g).connect(to);s.start(when,...PART[name]);};
 if(o.up)return part('release',Math.pow(f/936.0,.25),.8,t);
 part('impact',1+(Math.random()-.5)*.008,o.soft?.52:.95,t);part('body',f/936.0,.62,t+0.00299);part('ring',f/880.0,.4,t,.023);}
// the same call the Work dial and the small switches on other pages use
function play(kind,gain,pan,delay,soft){if(!soundOn)return;const now=ac.currentTime;recent=recent.filter(x=>now-x<.12);if(soft&&recent.length>=5)return;recent.push(now);strike(kind.startsWith('stab')?enter:null,kind.endsWith('Up'),Math.min(1,gain*1.1));}
const panOf=k=>{const x=parseFloat(k.style.getPropertyValue('--x'))||8,w=parseFloat(k.style.getPropertyValue('--w'))||1;return Math.max(-.4,Math.min(.4,((x+w/2)/16-.5)*.7));};
const letter=k=>nameKeys.indexOf(k);
// resting the cursor on a key takes up only the first part of its travel, so it is a much quieter touch
const sHover=k=>{const i=letter(k);i<0?strike(k,true,.34):ring(i,{soft:true,gain:.42});};
const sHoverUp=k=>{const i=letter(k);i<0?strike(k,true,.2):ring(i,{up:true,gain:.16});};
const sDown=(k,g=.85)=>{const i=letter(k);i<0?strike(k,false,g/.85):ring(i,{gain:g/.85});};
const sUp=(k,g=.38)=>{const i=letter(k),v=Math.min(1,g/.36);i<0?strike(k,true,v):ring(i,{up:true,gain:v*.72});};
const sndBtn=$('#snd');['pointerenter','focus','pointerdown'].forEach(e=>sndBtn.addEventListener(e,fetchSound,{once:true}));
// Sound is off until someone turns it on or presses Start. A choice made with the switch is remembered.
let want=false,choice=null;try{choice=localStorage.getItem('jd-sound');}catch(_){}
function showSound(on){sndBtn.setAttribute('aria-pressed',on);sndBtn.querySelector('.t').textContent=on?'Sound on':'Sound off';sndBtn.setAttribute('aria-label',on?'Sound on. Turn key sound off':'Sound off. Turn key sound on');}
async function setSound(on,quiet){want=on;soundOn=on&&initAudio();if(master)master.gain.setTargetAtTime(soundOn?VOLUME:0,ac.currentTime,.012);showSound(soundOn);if(!soundOn)return;
 const ok=await loadSound().catch(()=>false);if(!ok&&soundOn)return setSound(false);if(soundOn&&!quiet){play('press',.6);setTimeout(()=>play('pressUp',.3),110);}}
sndBtn.addEventListener('click',()=>{choice=want?'off':'on';try{localStorage.setItem('jd-sound',choice);}catch(_){}setSound(!want);});
// browsers only allow sound after a click or a key, so a remembered "on" waits for the first one
if(choice==='on'){want=true;showSound(true);const wake=e=>{if(e.target.closest&&e.target.closest('#snd'))return;['click','keydown'].forEach(t=>removeEventListener(t,wake,true));if(want&&!soundOn)setSound(true,true);};['click','keydown'].forEach(t=>addEventListener(t,wake,true));}
// the name is fetched once the page has settled, so it is ready when Start is pressed
if(choice!=='off'&&(!location.hash||location.hash==='#start')&&!(navigator.connection&&navigator.connection.saveData))addEventListener('load',()=>setTimeout(()=>wav('marble-name'),600));

// ----- the real cursor presses keys -----
const plate=$('#plate');
plate.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||mode!=='arrival')return;const k=e.target.closest('.k');if(!k||k.classList.contains('hov'))return;k.classList.add('hov');if(!k.classList.contains('down'))sHover(k);});
plate.addEventListener('pointerout',e=>{const k=e.target.closest('.k');if(!k)return;if(e.relatedTarget&&k.contains(e.relatedTarget))return;const was=k.classList.contains('hov')||k.classList.contains('down');k.classList.remove('hov','down');if(was)sHoverUp(k);});
plate.addEventListener('pointerdown',e=>{const k=e.target.closest('.k');if(!k||mode!=='arrival')return;k.classList.add('down');sDown(k,k.classList.contains('hov')?.7:.85);
 if(e.pointerType!=='mouse'){const up=()=>{if(k.classList.contains('down')){k.classList.remove('down');sUp(k);}removeEventListener('pointerup',up);removeEventListener('pointercancel',up);};addEventListener('pointerup',up);addEventListener('pointercancel',up);}});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')return;$$('.k.down').forEach(k=>{k.classList.remove('down');sUp(k,k.classList.contains('hov')?.3:.38);});});
enter.addEventListener('click',()=>start());

// ----- your physical keyboard presses the same keys, when nothing else is focused -----
const free=()=>{const a=document.activeElement;return !a||a===document.body||a===enter;};
const byKey={},byCode={},byCh={};
keys.forEach(k=>{if(k.dataset.key)byKey[k.dataset.key]=k;if(k.dataset.code)byCode[k.dataset.code]=k;if(k.dataset.ch)(byCh[k.dataset.ch]=byCh[k.dataset.ch]||[]).push(k);});
const matches=e=>{const L=(e.key||'').toUpperCase();if(byCh[L])return byCh[L];const t=byKey[(e.key||'').toLowerCase()]||byCode[e.code];return t?[t]:[];};
// a letter that appears more than once in the name presses the next one in order, so typing the name plays the whole phrase
let spot=-1;const heldName={};
const targets=e=>{const L=matches(e),at=L.map(letter).filter(i=>i>=0).sort((a,b)=>a-b);if(!at.length)return L;
 if(e.type!=='keydown')return heldName[e.code]?[heldName[e.code]]:[];if(spot>=12)spot=-1;spot=at.find(i=>i>spot)??at[0];return[heldName[e.code]=nameKeys[spot]];};
addEventListener('keydown',e=>{if(mode!=='arrival'||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Enter'){if(!free())return;e.preventDefault();if(!e.repeat){enter.classList.add('down');sDown(enter);}return;}
 if(!free()||e.repeat)return;const ts=targets(e);if(ts.length){ts.forEach((k,i)=>{k.classList.add('down');if(i===0)sDown(k,.8);});}});
addEventListener('keyup',e=>{if(e.key==='Enter'&&enter.classList.contains('down')){enter.classList.remove('down');sUp(enter);if(mode==='arrival')start();return;}
 const ts=targets(e).filter(k=>k.classList.contains('down'));ts.forEach((k,i)=>{k.classList.remove('down');if(i===0)sUp(k,.34);});});


// ResizeObserver's own spec fires this on the window whenever any observer's callback runs long;
// it is a benign notice, not a script error, and every major framework filters it for that reason.
addEventListener('error',e=>{if(e.message&&e.message.includes('ResizeObserver loop'))e.stopImmediatePropagation();});
// ===== site: routes, work collection, project pages, timeline =====
const P=[{"id":"pace-esports","name":"Pace Esports","c":["events","community","brand","esports"],"f":1},{"id":"lux-esports","name":"Lux Esports","c":["brand","community","events","esports"],"f":1},{"id":"fan-fest","name":"Coinbase × Mundo Dodgeball at Worlds 2026","c":["events","brand","esports"],"f":1},{"id":"resident-assistant","name":"Resident Assistant","c":["events","community","brand"]},{"id":"mlb-campaign","name":"MLB × AUSL: Path to Play","c":["brand","strategy"],"f":1},{"id":"dove-world-cup","name":"Dove Men+Care: World Cup sponsorship analysis","c":["strategy","brand"],"f":0},{"id":"worlds-study","name":"What makes Worlds feel like Worlds?","c":["strategy","events","esports"],"f":0},{"id":"thravos","name":"Thravos growth consulting","c":["strategy","brand"],"f":0},{"id":"spectrum-oils","name":"Spectrum Oils: Barbados market entry","c":["brand","content","strategy"],"f":0},{"id":"game-jam","name":"G:AME game jam","c":["events","community","esports"],"f":0},{"id":"uniqlearn","name":"UniqLearn","c":["brand","content"],"f":0},{"id":"marrow","name":"Marrow","c":["strategy","brand","esports"],"f":1},{"id":"speaker-spotlight","name":"Speaker Spotlight","c":["events","community","esports"],"f":0},{"id":"valorant-camp","name":"VALORANT All Stars Training Camp","c":["esports","community","events"],"f":0},{"id":"brooklyn-habit","name":"Brooklyn Habit: café marketing plan","c":["strategy","brand"],"f":0},{"id":"marcos","name":"Marco’s Pizza: paid social strategy","c":["brand","content","strategy"],"f":0},{"id":"hm-research","name":"H&M: sustainability perception study","c":["strategy"],"f":0},{"id":"second-servings","name":"Second Servings: food-rescue app","c":["strategy","brand"],"f":0},{"id":"nextgen","name":"NextGEN, Season 1","c":["community","esports"],"f":0},{"id":"content-twitch","name":"xmauimoon: Twitch and TikTok","c":["content","community","brand","events","esports"],"f":0}];
const CAT_LINE={"all":"Selected projects first, then everything else. Turn the dial to filter by discipline.","brand":"Brands, campaigns and marketing, for esports organizations, clients and class projects.","strategy":"Research, positioning and plans: consulting, go-to-market and campaign strategy. Class and independent work is labeled.","events":"Live activations, tournaments, game jams, speaker series and the study of live events.","content":"Streaming, video and social content, and the content plans inside campaigns.","community":"Clubs, teams and programs, and the communities that grew around them.","esports":"Esports organizations, competitive gaming programs and games-industry work."};
const VIEWS=['work','about','experience','contact'];
const IDS=P.map(p=>p.id);
let st={filter:'all',workY:0};
try{const s=JSON.parse(sessionStorage.getItem('jd-site')||'{}');if(s.filter)st.filter=s.filter;if(s.workY)st.workY=s.workY;}catch(_){}
const save=()=>{try{sessionStorage.setItem('jd-site',JSON.stringify(st));}catch(_){}};
let cur=null;
// Every history entry remembers where it was scrolled, so Back returns to the same place.
if('scrollRestoration'in history)history.scrollRestoration='manual';
let spots={},entry='';try{spots=JSON.parse(sessionStorage.getItem('jd-spots')||'{}');}catch(_){}
const keep=()=>{try{const k=Object.keys(spots);if(k.length>60)k.slice(0,k.length-60).forEach(x=>delete spots[x]);sessionStorage.setItem('jd-spots',JSON.stringify(spots));}catch(_){}};
const visit=()=>{const s=history.state;if(s&&s.jd){entry=s.jd;return spots[entry]||0;}entry='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);try{history.replaceState({jd:entry},'');}catch(_){}return null;};
let here=location.hash;addEventListener('scroll',()=>{if(entry&&location.hash===here)spots[entry]=Math.round(scrollY);},{passive:true});
addEventListener('pagehide',keep);
// Covers are fetched as soon as a link is likely to be used, then handed to the transition decoded.
const cover=id=>{const a=document.getElementById(id);return a&&a.classList.contains('proj')?a.querySelector('.hero img'):null;};
const warm=id=>{const im=cover(id);if(im&&im.loading==='lazy'){im.loading='eager';im.fetchPriority='high';}return im;};
['pointerover','focusin','touchstart'].forEach(t=>document.addEventListener(t,e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(a)warm(a.getAttribute('href').slice(1));},{passive:true}));
const bar=$('#bar');
const HOME_T=document.title,descEl=$('meta[name="description"]'),HOME_D=descEl.content;
const hh=()=>bar.offsetHeight;
const setHH=()=>root.style.setProperty('--hh',hh()+'px');addEventListener('resize',setHH);

function parse(){const h=decodeURIComponent(location.hash.slice(1));
 if(!h||h==='start')return{v:'home'};
 if(VIEWS.includes(h))return{v:h};
 if(h.startsWith('experience-')&&document.getElementById('r-'+h.slice(11)))return{v:'experience'}; // a link to one role
 if(IDS.includes(h))return{v:'project',id:h};
 return{v:'work'};}
function show(r){
 const home=r.v==='home';mode=home?'arrival':'site';
 body.classList.toggle('arrival',home);
 $$('.view').forEach(v=>v.hidden=v.id!==r.v);
 $$('.proj').forEach(a=>a.hidden=!(r.v==='project'&&a.id===r.id));
 $$('[data-nav]').forEach(a=>{const on=a.dataset.nav===r.v||(r.v==='project'&&a.dataset.nav==='work');if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.title=home?HOME_T:r.v==='project'?P.find(p=>p.id===r.id).name+' · Jazelle Dayeck':r.v[0].toUpperCase()+r.v.slice(1)+' · Jazelle Dayeck';
 const ld=r.v==='project'&&$('#'+r.id+' .lead');descEl.content=ld?ld.textContent:HOME_D;
 $$('video[data-poster]').filter(v=>!v.closest('[hidden]')).forEach(v=>{v.poster=v.dataset.poster;delete v.dataset.poster;});
 closeMenu();setHH();root.classList.remove('deep');}
function headingFor(r){if(r.v==='project')return document.getElementById(r.id+'-h');if(r.v==='home')return enter;const v=document.getElementById(r.v);return v&&v.querySelector('h1');}
function render(first){const r=parse(),from=cur,saved=visit();here=location.hash;
 if(from==='work'&&r.v!=='work')save();
 const y=saved!==null?saved:r.v==='work'&&from==='project'?st.workY||0:0;
 const apply=async()=>{show(r);if(r.v==='work')applyFilter(st.filter,false);
  const im=r.v==='project'?warm(r.id):null;
  scrollTo({top:y,behavior:'instant'});if(r.v==='project')spyNow();
  if(im&&!first&&!im.complete)await Promise.race([im.decode().catch(()=>{}),sleep(260)]);};
 const vt=!first&&!reduce&&from!=='home'&&r.v!=='home'&&document.startViewTransition;
 if(!first&&!reduce&&window.Staff&&Staff.carry&&Staff.carry(from,r.v,apply)){}
 else if(vt){try{const t=document.startViewTransition(apply);t.ready.catch(()=>{});t.finished.catch(()=>{});}catch(_){apply();}}else apply();
 if(!first){const h=headingFor(r);if(h)setTimeout(()=>h.focus({preventScroll:true}),vt?60:0);}
 cur=r.v;}
addEventListener('scroll',()=>{if(cur==='work'&&location.hash==='#work')st.workY=Math.round(scrollY);},{passive:true});
addEventListener('hashchange',()=>render(false));

// ----- Press Start: the name plays once, each letter pressing its own key, and the work comes forward -----
// A phrase of seven, a small breath, a phrase of six (ms). It starts softest, and stays below an ordinary key press.
const PHRASE=[0,178,352,520,692,868,1050, 1420,1592,1756,1930,2112,2330],TOUCH=[.42,.48,.54,.60,.58,.54,.56, .52,.56,.62,.60,.56,.52];
const TEMPO=1; // 1 is the approved pace, about two and a half seconds; higher is slower
let skip=null; // pressing Start again, Escape, or following any link goes straight on
async function start(){if(mode!=='arrival')return;if(busy){if(skip)skip();return;}busy=true;
 $$('.k.hov').forEach(k=>k.classList.remove('hov'));
 body.classList.add('lit','naming');
 const timers=[],later=(f,ms)=>timers.push(setTimeout(f,ms)),left=new Promise(r=>skip=r);let voice=null;
 if(choice!=='off'){if(!soundOn)setSound(true,true);
  // never hold the door for a slow connection: without the sound the letters simply ripple
  if(soundOn)await Promise.race([Promise.all([loadName(),ac.resume()]).catch(()=>{}),sleep(250),left]);}
 const heard=soundOn&&nameBuf&&ac.state==='running';
 if(mode==='arrival'&&(heard||!reduce)){const pace=heard?TEMPO:.28,hold=heard?100+56*TEMPO:100;let lag=0,t0=0;
  if(heard){voice=ac.createGain();voice.connect(bus);t0=ac.currentTime+.03;lag=30+Math.min(200,(ac.outputLatency||0)*1000);}
  nameKeys.forEach((k,i)=>{const at=PHRASE[i]*pace;
   if(heard){ring(i,{when:t0+at/1000,gain:TOUCH[i],to:voice});ring(i,{when:t0+(at+hold)/1000,up:true,gain:TOUCH[i]*.4,to:voice});}
   later(()=>{k.classList.add('played','down');},at+lag);later(()=>k.classList.remove('down'),at+lag+hold);});
  await Promise.race([sleep(PHRASE[12]*pace+lag+hold+70),left]);}
 // leaving early fades what is left, so no note plays without its key
 timers.forEach(clearTimeout);nameKeys.forEach(k=>k.classList.remove('down'));if(voice){const v=voice;v.gain.setTargetAtTime(0,ac.currentTime+.05,.03);setTimeout(()=>v.disconnect(),600);}
 skip=null;busy=false;setTimeout(()=>{body.classList.remove('lit','naming');nameKeys.forEach(k=>k.classList.remove('played'));},reduce?0:1200);
 if(mode!=='arrival')return;
 if(!reduce){body.classList.add('entering');setTimeout(()=>body.classList.remove('entering'),1800);}
 st.workY=0;save();location.hash='work';}
addEventListener('hashchange',()=>{if(skip)skip();});addEventListener('keydown',e=>{if(e.key==='Escape'&&skip)skip();});
function goHome(){location.hash='';}
$('#home').addEventListener('click',e=>{e.preventDefault();if(location.hash&&location.hash!=='#')location.hash='';});

// ----- work: keycap dial filter -----
window.KeySound={play:(...a)=>play(...a),letter:(i,o)=>ring(i,o)}; // the dial uses the same switch sound, and stays silent until sound is on
const CATS=[{"d": "all", "name": "All work", "n": 20, "glyph": "<svg aria-hidden=\"true\" class=\"gl\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.6\" viewbox=\"0 0 24 24\"><rect height=\"7\" rx=\"1\" width=\"7\" x=\"3.5\" y=\"3.5\"></rect><rect height=\"7\" rx=\"1\" width=\"7\" x=\"13.5\" y=\"3.5\"></rect><rect height=\"7\" rx=\"1\" width=\"7\" x=\"3.5\" y=\"13.5\"></rect><rect height=\"7\" rx=\"1\" width=\"7\" x=\"13.5\" y=\"13.5\"></rect></svg>"}, {"d": "brand", "name": "Branding & Campaigns", "n": 14, "glyph": "<svg aria-hidden=\"true\" class=\"gl\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.6\" viewbox=\"0 0 24 24\"><path d=\"M12 2.5l2.4 7.1 7.1 2.4-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4z\"></path></svg>"}, {"d": "strategy", "name": "Strategy & Research", "n": 10, "glyph": "<svg aria-hidden=\"true\" class=\"gl\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.6\" viewbox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"></circle><circle cx=\"12\" cy=\"12\" r=\"4.5\"></circle><path d=\"M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5\"></path></svg>"}, {"d": "events", "name": "Events & Experiences", "n": 9, "glyph": "<svg aria-hidden=\"true\" class=\"gl\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.6\" viewbox=\"0 0 24 24\"><path d=\"M3 6.5h18v3.2a2.3 2.3 0 0 0 0 4.6v3.2H3v-3.2a2.3 2.3 0 0 0 0-4.6z\"></path><path d=\"M9.5 7v10\" stroke-dasharray=\"1.6 2\"></path></svg>"}, {"d": "content", "name": "Content & Video", "n": 4, "glyph": "<svg aria-hidden=\"true\" class=\"gl\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.6\" viewbox=\"0 0 24 24\"><rect height=\"14\" rx=\"3\" width=\"19\" x=\"2.5\" y=\"5\"></rect><path d=\"M10 9.2v5.6l4.6-2.8z\"></path></svg>"}, {"d": "community", "name": "Community & Leadership", "n": 8, "glyph": "<svg aria-hidden=\"true\" class=\"gl\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.6\" viewbox=\"0 0 24 24\"><circle cx=\"8.8\" cy=\"9.6\" r=\"5\"></circle><circle cx=\"15.2\" cy=\"9.6\" r=\"5\"></circle><circle cx=\"12\" cy=\"15.2\" r=\"5\"></circle></svg>"}, {"d": "esports", "name": "Esports & Gaming", "n": 10, "glyph": "<svg aria-hidden=\"true\" class=\"gl\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.6\" viewbox=\"0 0 24 24\"><rect height=\"9\" rx=\"4.5\" width=\"19\" x=\"2.5\" y=\"8\"></rect><path d=\"M7.5 10.5v4M5.5 12.5h4\"></path><circle cx=\"16\" cy=\"11\" fill=\"currentColor\" r=\"1.1\" stroke=\"none\"></circle><circle cx=\"18.2\" cy=\"13.2\" fill=\"currentColor\" r=\"1.1\" stroke=\"none\"></circle></svg>"}];
const items=$$('.ws li, .wm li'),secs=[$('#feat'),$('#more')];
let car=null,applied=null;
function applyFilter(d,animate){st.filter=d;save();if(car)car.set(d);if(applied===d)return;applied=d;
 const before=new Set(items.filter(x=>!x.hidden));
 items.forEach(x=>{x.hidden=!(d==='all'||x.dataset.c.split(' ').includes(d));});
 const shown=items.filter(x=>!x.hidden&&x.closest('.ws'));shown.forEach((x,i)=>x.dataset.r=i);$('.ws').dataset.n=shown.length;
 secs.forEach(sc=>{sc.hidden=!sc.querySelector('li:not([hidden])');});const n=items.filter(x=>!x.hidden).length;const count=k=>k+' project'+(k===1?'':'s');$('#wk-n').textContent=count(shown.length);$('#wk-m').textContent=count(n-shown.length);
 $('#lens').textContent=(d==='all'?'':n+' project'+(n===1?'':'s')+'. ')+CAT_LINE[d];
 if(animate&&!reduce)items.filter(x=>!x.hidden&&!before.has(x)).forEach((x,i)=>x.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,delay:Math.min(i,10)*30,easing:'cubic-bezier(.2,.8,.16,1)',fill:'backwards'}));}
car=KeyCarousel($('#wkf'),{items:CATS,value:st.filter||'all',label:'Filter projects by discipline',onChange:(d,initial)=>{if(!initial)applyFilter(d,true);}});
// ----- project pages: section index follows what is being read -----
let spyArt=null;
function spyNow(){const art=$('.proj:not([hidden])');spyArt=art;if(!art)return;if(!art.querySelector('.sm-c')){spyArt=null;return;}
 const secs=[...art.querySelectorAll('.cs')];const line=hh()+(innerHeight-hh())*.3;let act=secs[0];
 for(const s of secs){if(s.getBoundingClientRect().top<=line)act=s;}
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)act=secs[secs.length-1];
 art.querySelectorAll('[data-go]').forEach(b=>b.setAttribute('aria-current',b.dataset.go===act.id?'true':'false'));
 art.querySelector('.sm-c').textContent=act.querySelector('h2').textContent;}
let sraf=0;addEventListener('scroll',()=>{if(!spyArt||spyArt.hidden)return;if(!sraf)sraf=requestAnimationFrame(()=>{sraf=0;spyNow();});},{passive:true});
addEventListener('resize',()=>{if(spyArt&&!spyArt.hidden)spyNow();});
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>{const s=document.getElementById(b.dataset.go);
 const y=s.getBoundingClientRect().top+scrollY-hh()-(innerWidth<=1000?76:20);
 scrollTo({top:y,behavior:reduce?'auto':'smooth'});
 const m=b.closest('.secmenu');if(m){m.querySelector('ol').hidden=true;m.querySelector('.sm-btn').setAttribute('aria-expanded','false');}
 setTimeout(()=>s.querySelector('h2').focus({preventScroll:true}),reduce?0:450);}));
$$('.sm-btn').forEach(b=>b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);b.nextElementSibling.hidden=!o;}));

// ----- menu (phones) -----
const menu=$('.menu'),nav=$('#nav');
function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}
menu.addEventListener('click',()=>{const o=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',o);nav.classList.toggle('open',o);});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(nav.classList.contains('open')){closeMenu();menu.focus();}
 $$('.secmenu .sm-btn[aria-expanded=true]').forEach(b=>{b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true;b.focus();});});

// ----- selected graphic design -----
const GDD=[{"id":"es-dti","term":"Fall 2026","title":"Dress to Impress Halloween party","date":"October 29, 2026","desc":"A Roblox Dress to Impress costume contest at the 15 Beekman Design Factory, with prizes for the top three.","w":393,"h":509},{"id":"es-ss-keoni","term":"Fall 2026","title":"Speaker Spotlight: Play the algorithm","date":"October 2026","desc":"Keoni \"heykeoni\" Paoner, social media manager for Minecraft consumer products at Microsoft.","w":400,"h":500},{"id":"es-ssb-cuddle","term":"Fall 2026","title":"Speaker Spotlight banner: The road to pro","date":"October 21, 2026","desc":"Banner for Jeannail \"Cuddle Core\" Carter's talk.","w":705,"h":282},{"id":"es-ss-cuddle","term":"Fall 2026","title":"Speaker Spotlight: The road to pro","date":"October 21, 2026","desc":"Jeannail \"Cuddle Core\" Carter, Tekken player and Red Bull athlete.","w":400,"h":500},{"id":"es-ss-glow","term":"Fall 2026","title":"Speaker Spotlight: Building GLOW","date":"October 2026","desc":"Jules \"julesvernnn\", co-founder and COO of the Gaming League of Women (GLOW).","w":400,"h":500},{"id":"es-ssb-glow","term":"Fall 2026","title":"Speaker Spotlight banner: Building GLOW","date":"October 2026","desc":"Banner for Jules \"julesvernnn\", co-founder of the Gaming League of Women.","w":705,"h":282},{"id":"es-ssb-reversah","term":"Fall 2026","title":"Speaker Spotlight banner: Designing the game","date":"October 3, 2026","desc":"Banner for Cory \"Reversah\" Poon's talk.","w":705,"h":282},{"id":"es-ss-reversah","term":"Fall 2026","title":"Speaker Spotlight: Designing the game","date":"October 3, 2026","desc":"Cory \"Reversah\" Poon, VALORANT content creator and UX/product designer.","w":400,"h":500},{"id":"es-recap-ss","term":"Fall 2026","title":"Event recap: September Speaker Spotlights","date":"September 2026","desc":"Recap of all three September talks.","w":400,"h":500},{"id":"es-ssb-rewind","term":"Fall 2026","title":"Speaker Spotlight banner: Professional graphic design","date":"September 26, 2026","desc":"Banner for the third talk.","w":705,"h":282},{"id":"es-ss-rewind","term":"Fall 2026","title":"Speaker Spotlight: Professional graphic design","date":"September 26, 2026","desc":"Carlos \"Rewind\" Rios, VALORANT event and 100 Thieves graphic designer.","w":400,"h":500},{"id":"es-recap-townhall","term":"Fall 2026","title":"Event recap: Town Hall #1","date":"September 24, 2026","desc":"Recap of the club's first town hall meeting of the year.","w":400,"h":500},{"id":"es-ssb-shua","term":"Fall 2026","title":"Speaker Spotlight banner: Competing and content creation","date":"September 17, 2026","desc":"Banner for the second talk.","w":705,"h":282},{"id":"es-ss-shua","term":"Fall 2026","title":"Speaker Spotlight: Competing and content creation","date":"September 17, 2026","desc":"Josh \"Shua\" Yoon, Radiant VALORANT player and creator.","w":400,"h":500},{"id":"es-ssb-nobii","term":"Fall 2026","title":"Speaker Spotlight banner: Casting 101","date":"September 12, 2026","desc":"Discord and web banner for the first talk.","w":705,"h":282},{"id":"es-ss-nobii","term":"Fall 2026","title":"Speaker Spotlight: Casting 101","date":"September 12, 2026","desc":"Nigel \"nobii\" Burnes, caster for VCT China English broadcasts.","w":400,"h":500},{"id":"es-recap-fair","term":"Fall 2026","title":"Event recap: Fall Activities Fair","date":"September 9, 2026","desc":"Recap of the club's table at the fall activities fair.","w":400,"h":500},{"id":"es-recap-brunch-2","term":"Fall 2026","title":"Event recap: Welcome Back Brunch, slide 2","date":"September 3, 2026","desc":"A second recap slide with member photos from the brunch.","w":400,"h":500},{"id":"es-recap-brunch","term":"Fall 2026","title":"Event recap: Welcome Back Brunch","date":"September 3, 2026","desc":"Recap post for the first GBM of the year.","w":400,"h":500},{"id":"es-eboard","term":"Spring 2026","title":"Eboard 2026–2027","date":"April 2026","desc":"Announcing the new executive board, with each role labelled.","w":447,"h":447},{"id":"es-keycaps","term":"Spring 2026","title":"Custom 3D-printed keycaps","date":"April 8, 2026","desc":"A collab with the Pace 3D Printing Club: design it, print it, keep it.","w":400,"h":500},{"id":"es-chess","term":"Spring 2026","title":"Chess.com tournament","date":"March 18, 2026","desc":"A collab with the Pace Chess Club: the winner took home a Beats speaker and runners-up got chess sets.","w":387,"h":516},{"id":"es-mk","term":"Spring 2026","title":"Mortal Kombat × Taekwondo","date":"March 4, 2026","desc":"A collab with Pace Taekwondo: real techniques inspired by Mortal Kombat moves.","w":387,"h":516},{"id":"es-banner","term":"Spring 2026","title":"Retractable banner","date":"Spring 2026","desc":"Pull-up banner for tabling and events, with the beagle mark.","w":292,"h":684},{"id":"es-stardew-flyer","term":"Spring 2026","title":"Stardew Valley Mental Health Initiative","date":"January 29, 2026","desc":"\"Start the new year right\": fishing games, stickers and giveaways in the Park Row student lounge.","w":400,"h":500},{"id":"es-clash","term":"Fall 2025","title":"Clash Royale tournament","date":"October 26, 2025","desc":"Online double-elimination, best-of-three tournament on Discord.","w":400,"h":500},{"id":"es-among-us","term":"Fall 2025","title":"Among Us virtual event","date":"October 18, 2025","desc":"\"There's an imposter among us\": crewmate sign-ups for an online night.","w":400,"h":500},{"id":"es-2xko-2","term":"Fall 2025","title":"2XKO poster, alternate","date":"Fall 2025","desc":"A second take on the 2XKO tournament poster around the launch art.","w":400,"h":500},{"id":"es-2xko","term":"Fall 2025","title":"2XKO tournament","date":"Fall 2025","desc":"Tournament poster for Riot's new fighting game.","w":400,"h":500},{"id":"es-jackbox-25","term":"Fall 2025","title":"Jackbox party games","date":"October 3, 2025","desc":"Comic-style flyer for a Jackbox night in the 41 Park Row lounge.","w":393,"h":509},{"id":"es-stardew-mhi","term":"Spring 2025","title":"Stardew Valley Mental Health Initiative","date":"Spring 2025","desc":"Graphic for the Stardew Valley edition of the Mental Health Initiative.","w":447,"h":447},{"id":"es-reg-story","term":"Spring 2025","title":"Registration is here, story","date":"April 2025","desc":"The same message as a 9:16 Instagram story.","w":335,"h":596},{"id":"es-reg-post","term":"Spring 2025","title":"Registration is here","date":"April 2025","desc":"Reminder to keep Thursdays 3:30 to 4:20 free when registering for next semester's classes.","w":400,"h":500},{"id":"es-repo","term":"Spring 2025","title":"R.E.P.O. night","date":"March 30, 2025","desc":"Ticket-stub poster for a monthly game night on Discord.","w":447,"h":447},{"id":"es-logo","term":"Spring 2025","title":"Club logo concept","date":"Spring 2025","desc":"The pixel beagle and \"P\" mark that became the club's logo.","w":435,"h":238,"transparent":1,"clear":1},{"id":"es-duos-prizes","term":"Spring 2025","title":"Duo's Day prizes","date":"February 23, 2025","desc":"The prize page: a custom VALORANT Kuronami Vandal and knife, Minecraft figurines and Marvel Rivals plushies.","w":537,"h":372},{"id":"es-duos-day","term":"Spring 2025","title":"Duo's Day","date":"February 23, 2025","desc":"A partner tournament across VALORANT, League, Marvel Rivals, Minecraft and Roblox, with real-life prizes.","w":537,"h":372},{"id":"es-mc-mhi","term":"Spring 2025","title":"Minecraft Mental Health Initiative","date":"February 6, 2025","desc":"Flyer for the spring wellness event: free food, stress toys, pixel art, origami and giveaways.","w":393,"h":509},{"id":"es-duo-form","term":"Spring 2025","title":"Duo's Day sign-up form header","date":"February 2025","desc":"Header for the Duo's Day sign-up form.","w":892,"h":223},{"id":"es-brainrot","term":"Fall 2024","title":"Brainrot meeting","date":"November 2024","desc":"A GBM with a Subway Surfers competition and slime-making, built on the first-meeting layout.","w":447,"h":447},{"id":"es-pkmn-ig","term":"Fall 2024","title":"Pokémon Mental Health Initiative, Instagram","date":"October 3, 2024","desc":"Square version of the flyer for the feed.","w":447,"h":447},{"id":"es-pkmn-flyer","term":"Fall 2024","title":"Pokémon Mental Health Initiative","date":"October 3, 2024","desc":"Flyer for a Pokémon-themed wellness GBM: cards, Lego, diamond painting, a photobooth and giveaways.","w":393,"h":509},{"id":"es-mc-form-2","term":"Fall 2024","title":"Minecraft server suggestion form","date":"Fall 2024","desc":"Header for the form where members suggested mods for the modded server.","w":892,"h":223},{"id":"es-mc-form-1","term":"Fall 2024","title":"Minecraft server whitelist form","date":"Fall 2024","desc":"Header for the sign-up form to join the club's vanilla Minecraft server.","w":892,"h":223},{"id":"es-upcoming-sep","term":"Fall 2024","title":"Upcoming events, Sept 27 to Oct 3","date":"September 27, 2024","desc":"A weekly calendar card: Jackbox, a Minecraft night, the Pokémon Mental Health GBM and a Dress to Impress competition.","w":447,"h":447},{"id":"es-tonight-jackbox","term":"Fall 2024","title":"Jackbox night, day-of post","date":"September 27, 2024","desc":"Same-day reminder for a Jackbox party night in the Bianco Room: free food, bring your device.","w":447,"h":447},{"id":"es-welcome-gbm","term":"Fall 2024","title":"First general meeting","date":"September 19, 2024","desc":"The club's first GBM of the year at Park Row, with a $100 gift-card raffle to bring people in.","w":447,"h":447}];
const esFitNow=()=>{$$('.es-grid').forEach(g=>{const gap=parseFloat(getComputedStyle(g.children[0]||g).paddingBottom)||0;g.querySelectorAll('.es-it').forEach(li=>{const b=li.firstElementChild,im=b.querySelector('img');const h=im.getBoundingClientRect().height+(b.classList.contains('clear')?parseFloat(getComputedStyle(b).paddingTop)*2:0);if(h>0)li.style.gridRowEnd='span '+Math.ceil((h+gap)/6);});});};
// Deferred to the next frame: writing gridRowEnd resizes the observed grid itself, and mutating
// layout inside a ResizeObserver callback on the same tick is what triggers its "undelivered
// notifications" loop warning. A rAF hop breaks that synchronous read/write cycle.
let esFitQueued=false;const esFit=()=>{if(esFitQueued)return;esFitQueued=true;requestAnimationFrame(()=>{esFitQueued=false;esFitNow();});};
addEventListener('load',esFit);addEventListener('resize',esFit);document.addEventListener('load',e=>{if(e.target.closest&&e.target.closest('.es-grid'))esFit();},true);if('ResizeObserver'in window)$$('.es-grid').forEach(g=>new ResizeObserver(esFit).observe(g));
const dlg=$('#gd-dlg');
if(dlg&&dlg.parentElement!==document.body)document.body.append(dlg);
document.addEventListener('click',e=>{const t=e.target.closest('.cal-tab');if(!t)return;const wrap=t.closest('.cal');const i=t.dataset.cal;[...wrap.querySelectorAll('.cal-tab')].forEach(x=>{x.classList.toggle('on',x===t);x.setAttribute('aria-pressed',x===t);});[...wrap.querySelectorAll('.cal-yr')].forEach(y=>{y.hidden=y.dataset.calyr!==i;});});
if(dlg){
 const openGD=(id,from)=>{const g=GDD.find(x=>x.id===id);if(!g)return;
  $('#gd-dt').textContent=g.title;
  const pic=$('#gd-pic');pic.textContent='';
  const src=from&&from.querySelector('img');const im=document.createElement('img');im.src=src?src.src:'';im.alt=g.title;pic.append(im);
  const dl=$('#gd-dl');dl.textContent='';[['Date',g.date],...(g.term!==g.date?[['Semester',g.term]]:[]),['About',g.desc]].forEach(([l,v])=>{const d=document.createElement('div'),t=document.createElement('dt'),x=document.createElement('dd');t.textContent=l;x.textContent=v;d.append(t,x);dl.append(d);});
  dlg._from=from;dlg.showModal();$('#gd-x').focus();};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-gd]');if(b){openGD(b.dataset.gd,b);}});
 $('#gd-x').addEventListener('click',()=>dlg.close());
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
 dlg.addEventListener('close',()=>{dlg._from&&dlg._from.focus({preventScroll:true});});
 addEventListener('hashchange',()=>{if(dlg.open)dlg.close();});
}

// ----- go -----
setHH();render(true);
// the first covers on the Work page, once the keyboard has settled
if(mode==='arrival')setTimeout(()=>{const f=()=>$$('.ws img').slice(0,2).forEach(i=>{i.loading='eager';});'requestIdleCallback'in window?requestIdleCallback(f):f();},2200);
if(mode==='arrival'){setTimeout(()=>body.classList.remove('arrive'),1900);}else body.classList.remove('arrive');

}

// Worlds 2026 Fan Fest photography: filmstrip controls and photo viewer
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.strip').forEach(st=>{
 const ol=st.querySelector('ol'),bs=st.querySelectorAll('.strip-b');
 const sync=()=>{bs[0].disabled=ol.scrollLeft<4;bs[1].disabled=ol.scrollLeft+ol.clientWidth>=ol.scrollWidth-4;};
 bs.forEach(b=>b.addEventListener('click',()=>{
  const items=[...ol.children],x=ol.scrollLeft,d=+b.dataset.dir,pad=parseFloat(getComputedStyle(ol).scrollPaddingLeft)||0;
  const pos=items.map(li=>li.offsetLeft-ol.offsetLeft-pad);
  let t=d>0?pos.find(p=>p>x+8):[...pos].reverse().find(p=>p<x-8);
  if(t===undefined)t=d>0?ol.scrollWidth:0;
  ol.scrollTo({left:t,behavior:reduce.matches?'auto':'smooth'});
 }));
 ol.addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);
 new IntersectionObserver(e=>{if(e[0].isIntersecting)sync();}).observe(ol);
});
const dlg=document.getElementById('mf-dlg');if(!dlg)return;
const im=document.getElementById('mf-img'),cap=document.getElementById('mf-cap'),num=document.getElementById('mf-n');
let list=[],at=0;
const show=i=>{at=(i+list.length)%list.length;const b=list[at],src=b.querySelector('img');
 im.src=b.dataset.mf;im.alt=src?src.alt:b.dataset.cap;cap.textContent=b.dataset.cap;num.textContent=(at+1)+' / '+list.length;};
document.addEventListener('click',e=>{const b=e.target.closest('[data-mf]');if(!b)return;
 list=[...(b.closest('[data-mfs]')||b.closest('article')).querySelectorAll('[data-mf]')];dlg._from=b;show(list.indexOf(b));dlg.showModal();});
document.getElementById('mf-p').addEventListener('click',()=>show(at-1));
document.getElementById('mf-nx').addEventListener('click',()=>show(at+1));
document.getElementById('mf-x').addEventListener('click',()=>dlg.close());
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(at-1);}else if(e.key==='ArrowRight'){e.preventDefault();show(at+1);}});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
dlg.addEventListener('close',()=>{im.removeAttribute('src');dlg._from&&dlg._from.focus({preventScroll:true});});
addEventListener('hashchange',()=>{if(dlg.open)dlg.close();});
})();

// ----- Marrow case study: lightbox, roster-substitution comparison, anatomy, 47 tabs, deck viewer, reveals -----
(()=>{const art=document.getElementById('marrow');if(!art)return;
 const q=s=>art.querySelector(s),qa=s=>[...art.querySelectorAll(s)];
 const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 art.classList.add('js');

 // expandable images
 const lb=q('#mw-lb');
 if(lb){if(lb.parentElement!==document.body)document.body.append(lb);
  const im=lb.querySelector('img'),cap=lb.querySelector('figcaption');let from=null;
  art.addEventListener('click',e=>{const b=e.target.closest('.mw-zoom');if(!b)return;from=b;
   const src=b.querySelector('img');im.src=b.dataset.lb;im.alt=src?src.alt:'';cap.textContent=b.dataset.cap||'';lb.showModal();lb.querySelector('.mw-lb-x').focus();});
  lb.querySelector('.mw-lb-x').addEventListener('click',()=>lb.close());
  lb.addEventListener('click',e=>{if(e.target===lb)lb.close();});
  lb.addEventListener('close',()=>{if(from)from.focus({preventScroll:true});});
  addEventListener('hashchange',()=>{if(lb.open)lb.close();});}

 // five minutes to air: today's workflow against the Marrow workflow
 const sim=q('.mw-sim');
 if(sim){const segs=[...sim.querySelectorAll('.mw-seg-b')],run=sim.querySelector('.mw-run'),clock=sim.querySelector('.mw-t'),
   fsteps=[...sim.querySelectorAll('.mw-steps-f li')],fl=sim.querySelector('.mw-steps-f'),mw=sim.querySelector('.mw-steps-m'),
   outs=[...sim.querySelectorAll('.mw-m-out li')],nums=[...sim.querySelectorAll('.mw-n')],note=sim.querySelector('.mw-sim-note');
  const NOTE={frag:'The same name, retyped by hand into every system. Each tool works; nothing connects, so every change adds cognitive load, live.',
   marrow:'One roster update is designed to reach the bracket, the broadcast graphics and the production team at once.'};
  let timers=[];const clear=()=>{timers.forEach(clearTimeout);timers=[];};
  const reset=()=>{clear();fsteps.forEach(s=>s.classList.remove('on'));outs.forEach(o=>o.classList.remove('on'));clock.textContent='T–05:00';run.disabled=false;sim.classList.add('idle');};
  const setMode=m=>{sim.dataset.mode=m;segs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));
   fl.hidden=m!=='frag';mw.hidden=m!=='marrow';nums.forEach(n=>n.textContent=n.dataset[m==='frag'?'f':'m']);note.textContent=NOTE[m];reset();};
  segs.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
  run.addEventListener('click',()=>{reset();sim.classList.remove('idle');run.disabled=true;
   if(sim.dataset.mode==='frag'){
    if(still()){fsteps.forEach(s=>s.classList.add('on'));clock.textContent='T–00:30';run.disabled=false;note.textContent='Seven manual updates across five tools, finished with thirty seconds to spare. '+NOTE.frag;return;}
    fsteps.forEach((s,i)=>timers.push(setTimeout(()=>{s.classList.add('on');clock.textContent=s.dataset.t.replace('T–','T–0');
     if(i===fsteps.length-1){run.disabled=false;note.textContent='Seven manual updates across five tools, finished with thirty seconds to spare. '+NOTE.frag;}},450+i*620)));}
   else{const done=()=>{outs.forEach(o=>o.classList.add('on'));run.disabled=false;note.textContent='One update, three places kept current. '+NOTE.marrow;};
    if(still())done();else timers.push(setTimeout(done,600));}});
  setMode('frag');}

 // campaigns: four tabs that change one space in place (without this script they stay as links to each one)
 const camps=qa('.mw-jump'),list=q('.mw-camps');
 if(list){list.setAttribute('role','tablist');list.setAttribute('aria-label','Campaigns');
  const panel=a=>document.getElementById(a.getAttribute('href').slice(1));
  const pick=(a,focus)=>{camps.forEach(x=>{const on=x===a;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;panel(x).hidden=!on;});if(focus)a.focus({preventScroll:true});
   if(!still()&&focus!==null)panel(a).animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.16,1)'});};
  camps.forEach((a,i)=>{a.parentElement.setAttribute('role','presentation');a.setAttribute('role','tab');a.id='mw-tab-'+(i+1);const p=panel(a);a.setAttribute('aria-controls',p.id);p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',a.id);
   a.addEventListener('click',e=>{e.preventDefault();pick(a,true);});
   a.addEventListener('keydown',e=>{const n={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:camps.length-1,' ':i}[e.key];if(n===undefined)return;e.preventDefault();pick(camps[(n+camps.length)%camps.length],true);});});
  pick(camps[0],null);}

 // anatomy of competition: systems light up their part of the diagram
 const c2=q('.mw-c2');
 if(c2){const btns=[...c2.querySelectorAll('.mw-anat-list button')],nodes=[...c2.querySelectorAll('.mw-an-nodes circle')],lines=[...c2.querySelectorAll('.mw-an-lines line')];
  let pinned='';
  const show=n=>{nodes.forEach(c=>c.classList.toggle('on',c.dataset.n===n));lines.forEach((l,i)=>l.classList.toggle('on',String(i)===n));};
  btns.forEach(b=>{b.addEventListener('click',()=>{pinned=pinned===b.dataset.n?'':b.dataset.n;btns.forEach(x=>x.setAttribute('aria-pressed',x.dataset.n===pinned));show(pinned);});
   b.addEventListener('pointerenter',()=>show(b.dataset.n));b.addEventListener('focus',()=>show(b.dataset.n));b.addEventListener('blur',()=>show(pinned));});
  c2.querySelector('.mw-anat-list').addEventListener('pointerleave',()=>show(pinned));}

 // 47 tabs: the browser bar collapses into one dashboard
 const c3=q('.mw-c3');
 if(c3){const tabs=[...c3.querySelectorAll('.mw-tabbar span')],dash=c3.querySelector('.mw-dash'),btn=c3.querySelector('.mw-collapse');
  tabs.forEach((t,i)=>t.style.setProperty('--i',i));
  const aim=()=>{const d=dash.getBoundingClientRect(),cx=d.left+d.width/2,cy=d.top+d.height/2;
   tabs.forEach(t=>{const r=t.getBoundingClientRect();t.style.setProperty('--dx',(cx-(r.left+r.width/2))+'px');t.style.setProperty('--dy',(cy-(r.top+r.height/2))+'px');});};
  btn.addEventListener('click',()=>{const on=c3.dataset.state!=='dash';if(on)aim();c3.dataset.state=on?'dash':'tabs';btn.setAttribute('aria-pressed',on);
   btn.textContent=on?'Bring the tabs back':'Collapse the tabs into one dashboard';});}

 // reveal on scroll; the voice-over lines arrive one by one; the pulse only runs while visible
 qa('.mw-vo li').forEach((l,i)=>l.style.setProperty('--i',i));
 const film=q('.mw-film');if(film)film.classList.add('mw-rv');
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -12% 0px'});
  qa('.mw-rv').forEach(el=>io.observe(el));
  const live=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('live',e.isIntersecting)),{threshold:.25});
  if(c2)live.observe(c2);}
 else qa('.mw-rv').forEach(el=>el.classList.add('in'));
})();

// Scream Counter: one silent total shared by every visitor, kept by the worker in counter/. The character hides at the edge; saying boo makes it jump, and adds one.
(function(){
const stage=document.getElementById('xm-stage');if(!stage)return;
// The TikTok player only loads when asked for, and waits for its own play button.
const pl=document.getElementById('xm-play');
pl.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();
 const f=document.createElement('iframe');f.src='https://www.tiktok.com/player/v1/7048392478088793391?rel=0';f.title='TikTok video: a year of valorant in screams (loud)';f.allow='fullscreen; encrypted-media';f.allowFullscreen=true;pl.replaceWith(f);f.focus();});
const boo=document.getElementById('xm-boo'),ch=document.getElementById('xm-char'),num=document.getElementById('xm-n'),img=ch.querySelector('img');
const you=document.getElementById('xm-you'),sr=document.getElementById('xm-total'),API=stage.dataset.counter;
const still=matchMedia('(prefers-reduced-motion: reduce)'),AH=['AH!','AAAH!','EEK!','AAAAH!','AH! AH!'],fmt=n=>n.toLocaleString('en-US');
// total: the last count from the worker. sending and waiting: clicks it hasn't answered for yet. mine: this visitor's, for this browser session.
let total=null,waiting=0,sending=0,mine=0,seenAt=0,shown=null,roll=0,n=0,jump=null,word=null;
try{mine=+sessionStorage.getItem('xm-boos')||0;}catch(e){}
stage.classList.add('js-peek');
function put(v){shown=v;const t=fmt(v);num.textContent=t;stage.style.setProperty('--len',t.length);}
function show(){
 if(total===null)return;
 const to=total+sending+waiting,from=shown;
 if(to===from)return;
 sr.textContent=fmt(to)+' screams so far';
 cancelAnimationFrame(roll);
 if(still.matches||(from!==null&&Math.abs(to-from)<2)){put(to);return;}
 const a=from||0,t0=performance.now(),d=from===null?900:450;
 stage.style.setProperty('--len',fmt(to).length);
 (function step(t){const k=Math.min(1,Math.max(0,(t-t0)/d));shown=Math.round(a+(to-a)*(1-Math.pow(1-k,4)));num.textContent=fmt(shown);if(k<1)roll=requestAnimationFrame(step);})(t0);
}
function say(t){you.textContent=t||(mine?'You’ve added '+fmt(mine)+'.':'');}
async function call(o,q){
 if(!API)throw new Error('no counter');
 const r=await fetch(API+(q||''),{...o,credentials:'omit',referrerPolicy:'origin',signal:AbortSignal.timeout(8000)});
 if(!r.ok&&r.status!==429)throw new Error('counter '+r.status);
 return r.json();
}
async function load(){
 if(sending||Date.now()-seenAt<15000)return;
 seenAt=Date.now();
 try{const r=await call();if(!sending){total=r.total;show();say();}}
 catch(e){seenAt=0;if(total===null)say('The counter is out of reach right now.');}
}
// One call at a time. Clicks made while it is out travel together in the next one.
async function send(){
 if(sending||!waiting)return;
 sending=Math.min(waiting,10);waiting-=sending;
 let note='';
 try{
  const r=await call({method:'POST',keepalive:true},'?n='+sending);
  total=r.total;seenAt=Date.now();mine+=r.added;
  try{sessionStorage.setItem('xm-boos',mine);}catch(e){}
  if(r.added<sending){waiting=0;note='Too many scares at once. Give me a minute.';}
 }catch(e){waiting=0;note='The counter is out of reach, so that one didn’t count.';}
 sending=0;show();say(note);send();
}
function scream(){
 n++;waiting++;show();send();
 if(word)word.remove();
 const w=word=document.createElement('span');w.className='xm-ah';w.textContent=AH[(n-1)%AH.length];ch.appendChild(w);
 const r=n%2?-7:5,done=()=>{w.remove();if(word===w)word=null;};
 if(still.matches){w.animate([{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:1200}).onfinish=done;return;}
 w.animate([{opacity:0,transform:'scale(.4) rotate('+r+'deg)'},{opacity:1,transform:'scale(1.08) rotate('+r+'deg)',offset:.14},{opacity:1,transform:'scale(1) rotate('+r+'deg)',offset:.7},{opacity:0,transform:'scale(1) rotate('+r+'deg)'}],{duration:1150,easing:'ease-out'}).onfinish=done;
 // A second boo catches the character wherever it is, instead of dropping it back first.
 const at=jump&&jump.playState==='running'?getComputedStyle(img).transform:'translateY(29%)';
 if(jump)jump.cancel();
 jump=img.animate([{transform:at},{transform:'translateY(0)',offset:.1,easing:'linear'},{transform:'translate(-5px,0)',offset:.16},{transform:'translate(5px,0)',offset:.22},{transform:'translate(-4px,0)',offset:.28},{transform:'translate(3px,0)',offset:.34},{transform:'translateY(0)',offset:.4},{transform:'translateY(0)',offset:.72,easing:'cubic-bezier(.4,0,.2,1)'},{transform:'translateY(29%)'}],{duration:1400,easing:'ease-out'});
 num.animate([{transform:'none'},{transform:'scale(1.06)',offset:.3},{transform:'none'}],{duration:260,easing:'ease-out'});
}
// The total is only fetched once the counter is on screen, and again when someone comes back to it.
new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))load();},{threshold:.2}).observe(stage);
boo.addEventListener('click',scream);ch.addEventListener('click',scream);
})();

// Resident Assistant: Behind the Door
(()=>{const art=document.getElementById('resident-assistant');if(!art)return;
const PH={ // photo: [w,h,alt,caption]
a03:[1536,1152,'Welcome Home, a midnight blue board edged in black glitter. The Other Mother holds a cake that says Welcome home.','Welcome Home, the first board of my first semester.'],
a04:[1536,1152,'The Boundaries with the Beldam board on a hallway wall. A paper Other Mother with needle hands climbs out of the frame and up the wall beside it.','Boundaries with the Beldam, on the wall.'],
a05:[1536,1152,'Close view of the board: Five Types of Boundaries, Guarding Your Buttons and Other World Warnings, with paper keys and green seeing stones.','Five Types of Boundaries, Guarding Your Buttons, and Other World Warnings.'],
a07:[1536,1152,'Balancing like Bobinsky, closed: two striped tents either side of the stretching acrobat.','Closed, the way residents found it.'],
a06:[1536,1084,'Balancing like Bobinsky with the tents and red circles open, showing study techniques and study spaces.','Open, with everything showing.'],
a01:[1152,1536,'A pile of finished button door tags on my laptop, each with a different character.','The finished tags.'],
a02:[1152,1536,'One button tag on a grey dorm door, with the rest of the stack held beside it.','Going door to door with the stack.'],
a09:[1536,1152,'Hextech Resolutions with the lights off: a purple board of New Year resolutions around a blue hextech crystal.','Hextech Resolutions, lights off.'],
a10:[1536,1152,'Hextech Resolutions with blue string lights glowing around the crystal.','Hextech Resolutions, lights on.'],
a14:[1536,1152,'Light Up the Undercity: a purple board framed in blue string lights. Two characters sit back to back among paper hearts with compliments.','Light Up the Undercity, with the envelope of blank hearts.'],
a15:[1536,1152,'Left side of the board, with hearts reading You’ve got this, You belong here and You’re doing great.','The left side, close up.'],
a16:[1536,1152,'Right side of the board, with hearts reading You are so loved and I’m very proud of you.','The right side, close up.'],
a12:[1536,1152,'Six framed silhouettes on cracked gold foil: Jinx, Vi, Caitlyn, Mel, Sevika and Sky, each with a title banner.','Every title matched to a silhouette.'],
a13:[1536,1152,'The full board before matching: silhouettes on the left, six title banners in a column on the right.','Before: titles waiting to be matched.'],
a11:[1536,1152,'The board with every silhouette lifted, showing the women’s names and stories.','After: every silhouette lifted.'],
a08:[1152,1536,'A stack of arched Arcane portrait tags with blank nameplates beside my glowing keyboard.','Arcane door tags, in production.'],
b03:[1536,1166,'You’ve Been Invited to the Game: seven brown invitation cards with circle, triangle and square, beside a man in a suit holding one.','You’ve Been Invited to the Game, the semester’s opening board.'],
b04:[1152,1536,'Three paper players in green tracksuits on a dorm door, each holding up a magnetic X or O card.','Three players on one door.'],
b02:[1152,1536,'A table covered in half-finished paper players, stacks of X and O cards, magnets and colored card.','In production.'],
b01:[1152,1536,'Close view of two paper players, one still without a face, with voting cards around them.','One player still waiting for a face.'],
b06:[1536,1152,'Red Light, Green Light: Signs of Domestic Violence. Red, yellow and green circles around a paper doll, with a traffic light on the right.','Red Light, Green Light, on the wall.'],
b05:[1536,1152,'The same board laid flat during production, with the circles in a different arrangement.','Laid out flat before it went up.'],
b07:[1536,1152,'Climb the Ranks: nine rows of paper hearts with handwritten acts of kindness and self-care, one row per rank. The single heart at the top is blank.','Climb the Ranks, filled in by residents.'],
b10:[1536,1152,'The Final Exam Attack Plan board: a dark tactical map with five exam problems marked by warning icons, and six pockets of ability cards.','Final Exam Attack Plan, ready to play.'],
b11:[1536,1152,'The board with ability cards placed on every problem.','One way through.'],
b09:[1536,1152,'The board with a different set of ability cards placed.','Another way through.'],
b08:[1536,1152,'The board from a different angle, before any cards were placed.','The map, still blank.'],
b12:[1152,1536,'Three VALORANT agent portraits on a dorm door, each cut to its outline with a nameplate below.','Agent door tags, one agent per resident.'],
b13:[1536,1152,'Achievement Made! Pace University! A green board laid out like a Minecraft screen, with six achievement banners, hearts, hunger icons and an inventory bar.','First build: Achievement Made! Pace University!'],
b14:[1536,1152,'The Achievement Made board on a hallway wall, with the two-bowl resource table standing underneath it.','The hallway: the achievement board, with the resource table underneath.'],
b19:[1536,1152,'Craft Your Mental Health Toolkit: a crafting grid where care, fuel, rest, talk and check-in combine into a heart labeled You.','Second build: Craft Your Mental Health Toolkit.'],
b20:[1536,1152,'Enchant Your Semester: a paper enchanting table with five enchanted books around it.','Third build: Enchant Your Semester.'],
b17:[1536,1152,'Four Minecraft avatars with wooden signs on a teal door.','Resident doors.'],
b16:[1536,1152,'Three Minecraft avatars with wooden signs on a teal door.','Each border color is different.'],
b18:[1536,1152,'Nineteen Minecraft avatars with wooden signs laid out on a table.','The Residential Life staff set.']};
// open: true shows its controls straight away; otherwise the visitor chooses to
const SEM={
coraline:{n:'Coraline',d:'Fall 2024',w:'Fall 2024 · Floor 8, 33 Beekman',tag:[1005,551,115,115],lead:'a04',
 i:'A girl moves somewhere new and has to work out which doors are safe to open. That’s also the first week in a residence hall.',
 c:'This was my first floor of residents, in my first semester as an RA. They were settling in, setting boundaries and getting through finals. The Other World looks welcoming and has rules you need to know, so I used its keys, buttons and circus tents to carry real campus advice. It’s all cut paper, hand lettering and layered cutouts that break out of the frame.',
 p:[{t:'Welcome Home',ph:['a03'],h:'The first thing residents saw.',x:'Which apps to download, how to get to know a professor, student discounts by QR code and places worth the walk.'},
 {t:'Boundaries with the Beldam',ph:['a04','a05'],h:'The Other Mother ignores every boundary she’s given, so she wouldn’t stay on the board either.',x:'She climbs out of the frame and across the wall. Inside it: five types of boundaries, six ways to set them with a key pinned beside each, and three warnings from the Other World.'},
 {t:'Balancing like Bobinsky',ph:['a07','a06'],h:'For finals week, study techniques were folded inside the circus tents and study spaces were behind the red circles.',x:'<b>In the tents</b> Active recall, spaced repetition, practice exams, mind mapping, summarizing notes, and breaks.</p><p><b>Behind the circles</b> The library, tutoring, the computer center and individual study spaces.',go:'bob',on:'a07',k:'Open the tents'},
 {t:'Everyone got a button',ph:['a01','a02'],h:'A black button, a ribbon for the name, and a different character from the film for each resident.'}]},
arcane:{n:'Arcane',d:'Spring 2025',w:'Spring 2025 · Floor 8, 33 Beekman',tag:[826,622,74,116],lead:'a09',
 i:'Arcane is about two cities and the people caught between them. I moved the boards from giving advice to giving something back.',
 c:'The same floor was coming back from winter break for a second semester together. The boards were about looking after yourself, looking after each other, and Women’s History Month. I made them with string lights, cracked gold foil, a hanging envelope and a pen on a string.',
 p:[{t:'Hextech Resolutions',ph:['a09','a10'],h:'A January board for people who were already tired.',x:'Stop romanticizing the grind. Learn a healthy no. Celebrate little wins.',go:'hex',on:'a09',open:1},
 {t:'Light Up the Undercity',ph:['a14','a15','a16'],h:'Take a compliment, leave a compliment.',x:'The envelope held blank hearts, so anyone walking past could add one.',go:'heart',on:'a14',k:'Take a compliment'},
 {t:'Women in History',ph:['a12','a13','a11'],h:'Six Arcane characters, each hiding real women with a similar story.',x:'Residents matched each title to a silhouette, then lifted it to see who was underneath.',go:'women',on:'a12',k:'Lift a silhouette'},
 {t:'Portraits for the hallway',ph:['a08'],h:'Door tags arched like picture frames, each on its own layered card with a nameplate at the base.',x:'Cut at my desk, a stack at a time.'}]},
squid:{n:'Squid Game',d:'Fall 2025',w:'Fall 2025 · Floors 9 and 10',tag:[822,731,63,115],lead:'b04',
 i:'In the show, players vote X or O on whether the game goes on. I put that vote on every door.',
 c:'This was my first semester with two floors. I wanted to give people something to do at their own door, then use that attention for a serious subject. Everyone already knew the invitation, the vote and the traffic light. I kept the visuals and changed what they were for.',
 p:[{t:'You’ve Been Invited to the Game',ph:['b03'],h:'The semester started with an invitation instead of a rule sheet.',x:'Seven brown cards on the opening board copy the one players are handed in the show.'},
 {t:'Players, one at a time',ph:['b04','b02','b01'],h:'Hairstyles, skin tones, glasses and background colors were cut for each person, so the hallway looked like the people living in it.',x:'Each one is layered card. Player numbers matched room numbers. The X and O cards were magnetic, so residents could change their vote at their own door.',go:'vote',on:'b04',k:'Change a vote'},
 {t:'Red Light, Green Light:<br>Signs of Domestic Violence',s:'Red Light, Green Light',ph:['b06','b05'],h:'The show only has red and green. I added yellow so that support sits right beside the warning signs.',x:'The doll gets people to stop. After that, the board is plain. Three colors sort a hard subject into what healthy looks like, what abuse looks like, and who can help, with the traffic light as the key.',go:'dv',on:'b06',open:1}]},
valorant:{n:'VALORANT',d:'Spring 2026',w:'Spring 2026 · Floors 9 and 10',tag:[740,561,80,105],lead:'b07',
 i:'A team shooter with a ranked ladder and a map you have to plan around. I borrowed the ladder for kindness and the map for finals.',
 c:'The same two floors were now playing against each other. I wanted to reward small good habits, then help people face finals with a plan, using the game’s rules as well as its look: teams climb together, and every problem has more than one counter. It took handwritten hearts, a printed tactical map and pockets of ability cards.',
 p:[{t:'Climb the Ranks',ph:['b07'],h:'One act of kindness or self-care per heart, one finished row per rank, and a prize for the first floor to reach Radiant.',x:'A row only counted once it was full, so a floor could only climb together.',go:'rank',on:'b07',k:'Climb from Iron'},
 {t:'Final Exam Attack Plan',ph:['b10','b11','b09','b08'],h:'Enemies on the map are exam problems. Abilities are study strategies.',x:'Residents picked an ability card and placed it on the problem they had.',go:'plan',on:'b10',k:'Plan your own'},
 {t:'Agents on the doors',ph:['b12'],h:'One agent per resident, each cut to its own outline with a nameplate below.'}]},
minecraft:{n:'Minecraft',d:'Fall 2026',w:'Fall 2026 · First-year hall, 182 Broadway',tag:[942,626,103,130],lead:'b13',
 i:'Minecraft gives new players almost no instructions and lets them earn their way in. That’s a fair description of starting college in New York.',
 c:'My first semester in a first-year hall, so the boards were about onboarding, independence and looking after yourself away from home. One wall was updated through the semester like a game: first unlock the basics, then craft what you need, then enchant what you have. The pixel art is printed and the banners are folded. The hotbar and health bar stayed up under every version.',
 p:[{t:'Achievement Made!<br>Pace University!',s:'Achievement Made!',b:'First build',ph:['b13','b14'],h:'Six things a new student has to figure out, treated as achievements to unlock.',go:'ach',on:'b13',k:'Unlock one'},
 {t:'Craft Your Mental Health Toolkit',s:'Mental Health Toolkit',b:'Second build',ph:['b19'],h:'Five ingredients make “You!”',x:'The inventory below them holds the Pace Counseling Center and the 988 Suicide &amp; Crisis Lifeline. The Achievement Made banner moved to the corner.',go:'craft',on:'b19',k:'Craft it'},
 {t:'Enchant Your Semester',b:'Third build',ph:['b20'],h:'In the game, enchantments make the tools you already have work better.',x:'Set boundaries, plan your week, keep going, find opportunities, take breaks.',go:'ench',on:'b20',k:'Enchant it'},
 {t:'A skin for everyone',ph:['b17','b16','b18'],h:'Each resident got a Minecraft avatar with their own outfit, a colored border and a wooden sign.',x:'Then I made a set for the RAs and professional staff I work with.'}]}};
const TB=[['b22','chocolate','Chocolate','Kinder Bueno, Mr. Goodbar, Reese’s and Snickers, with an allergen note for each. An instruction sheet stands behind the contraceptives.',{allergen:[54,66,27,31],instr:[2,7,43,23],safe:[25,57,15,10],take:[61,53,14,9]}],
['b23','winter','Winter','Candy canes, Hershey’s Kisses, cough drops and a sign pointing to them.',{cough:[10,61,42,38],allergen:[53,61,25,29],instr:[6,5,37,29],take:[58,46,12,10],safe:[25,45,12,11]}],
['b25','valentine','Valentine’s Day','Everything pink, a facility warning on the Nerds, and three kinds of condoms laid out to compare.',{cross:[63,61,24,35],opts:[21,60,20,24],take:[59,50,15,10],safe:[20,53,16,10]}],
['b15','fall','Fall 2026','My first-year hall. Lollipops this time, and the same two bowls.',{take:[58,35,15,18],safe:[21,41,16,16]}]];
const TD={allergen:['Allergens, by candy','Written out by hand with the real wrapper taped beside each list.','Yellow notes listing allergens, with the real wrapper taped on.'],
cross:['Cross-contamination','What it was made near, as well as what’s in it.','Note reading: Manufactured in a facility with milk, eggs, tree nuts, peanuts, wheat, soy.'],
opts:['Different options, out on the table','Provided with support from Pace’s Office of Sexual and Interpersonal Wellness and LGBTQIA+ Center.','Three different condoms laid out on the table.'],
instr:['Instructions, left in view','The less familiar option comes with its own how-to standing behind it.','An instruction sheet for internal condoms standing up behind the bowl.'],
cough:['What the season calls for','In winter, that meant cough drops.','A bag of Halls with a note reading cough drops.'],
safe:['A note on the other bowl','“Be safe!!!” in my handwriting, signed RA Jaz.','A handwritten note on the contraceptives, signed RA Jaz.'],
take:['Permission in writing','Take as many as you want.','Note: Take as many as you like, just don’t empty me out. RA Jaz.']};

const $=s=>art.querySelector(s),$$=s=>[...art.querySelectorAll(s)],M='media/ra/',rm=matchMedia('(prefers-reduced-motion: reduce)'),still=()=>rm.matches;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const btn=(c,h)=>{const b=el('button',c,h);b.type='button';return b;};
const key=(t,f)=>{const b=btn('ra-key',`<span>${t}</span>`);b.addEventListener('click',()=>{thock();f(b);});return b;};
const thock=()=>{window.KeySound&&window.KeySound.play('press',.5,0,0,false);};
const EZ='cubic-bezier(.2,.8,.16,1)',pop=(n,k,o)=>{if(!still())return n.animate(k,{duration:320,easing:EZ,...o});};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bar=()=>document.getElementById('bar').offsetHeight;
const im=(k,sz,cls)=>{const [w,h,a]=PH[k];return `<img${cls?` class="${cls}"`:''} src="${M+k}${sz==='s'?'-s':''}.webp"${sz==='s'?'':` srcset="${M+k}-s.webp 820w, ${M+k}.webp ${w}w" sizes="(max-width:900px) 100vw, 900px"`} width="${w}" height="${h}" alt="${sz==='s'?'':a}" decoding="async" loading="lazy">`;};
const K=Object.keys(SEM),short=p=>(p.s||p.t).replace(/<br>/g,' ');

/* ---- the exhibition: one room, five semesters ---- */
const ro=$('#ex-rooms'),room=$('#room'),rv=$('#rv'),st=$('#st'),pt=$('#pt'),ph=$('#ph'),cv=$('#canvas');
let S='',P=null,F='',stop=null;
const tabs=K.map(k=>{const s=SEM[k],b=btn('tab',`<span class="tab-n" data-f="${k}">${s.n}</span><span class="tab-d">${s.d}</span>`);b.setAttribute('role','tab');b.dataset.s=k;b.id='tab-'+k;b.setAttribute('aria-controls','room');$('#tabs').append(b);
 b.addEventListener('click',()=>{thock();enter(k);});b.addEventListener('keydown',e=>{const i=K.indexOf(k),n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:4}[e.key];if(n==null)return;e.preventDefault();const t=tabs[(n+5)%5];t.focus();sem(t.dataset.s);});return b;});
const card=s=>`<div class="inv" id="inv"><button type="button" aria-label="Turn over the invitation" aria-expanded="false"><span class="inv-f" aria-hidden="true"><svg viewBox="0 0 220 60"><circle cx="34" cy="30" r="22"/><path d="M110 8l26 44H84z"/><path d="M164 8h44v44h-44z"/></svg></span></button><div class="inv-b"><p class="when">${s.w}</p><h3>${s.n}</h3><p>${s.i}</p></div></div>`;
function sem(k,o={}){if(!K.includes(k))return;const s=SEM[k],same=k===S;S=k;ro.dataset.s=k;ro.dataset.lit=0;
 tabs.forEach(b=>{const on=b.dataset.s===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;});room.setAttribute('aria-labelledby','tab-'+k);
 if(same&&!o.force)return;
 const ctx=`<p class="ctx">${s.c}</p>`;
 $('#rh').innerHTML=(k==='squid'?`<div class="rh-t">${card(s)}</div>`:`<div class="rh-t"><p class="when">${s.w}</p><h3>${s.n}</h3></div><p class="big">${s.i}</p>`)+ctx;
 if(k==='squid'){const v=$('#inv'),b=v.querySelector('button'),set=q=>{v.classList.toggle('up',q);b.setAttribute('aria-expanded',q);b.setAttribute('aria-label',q?'Turn the invitation back over':'Turn over the invitation');};b.addEventListener('click',()=>{thock();set(!v.classList.contains('up'));});if(still()||o.force)set(true);else setTimeout(()=>set(true),420);}
 ph.innerHTML='';s.p.forEach(p=>{const li=el('li');const row=el('div','prs');li.append(row);
  p.ph.forEach((f,i)=>{const b=btn('th',im(f,'s')+(i?'':`<span class="lb">${p.b?`<i>${p.b}</i> `:''}${short(p)} <em>${p.ph.length>1?p.ph.length+' photos':'1 photo'}</em></span>`));b.dataset.p=f;b.style.setProperty('--ar',PH[f][0]/PH[f][1]);if(!i)b.classList.add('th1');b.setAttribute('aria-label',(i?short(p):(p.b?p.b+' ':'')+short(p)+(p.ph.length>1?' '+p.ph.length+' photos':' 1 photo'))+'. '+PH[f][3]);b.addEventListener('click',()=>{thock();show(f,{from:b});if(innerWidth<=900)st.scrollIntoView({block:'nearest',behavior:still()?'auto':'smooth'});});row.append(b);});ph.append(li);});
 $('#mfl').innerHTML=s.p.flatMap(p=>p.ph).map(f=>`<button type="button" data-mf="${M+f}.webp" data-cap="${PH[f][3]}"><img alt="${PH[f][2]}"></button>`).join('');
 
 show(s.lead,{quiet:true});
 if(!o.force){pop($('#rh'),[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420});pop(st,[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:460});pop(pt,[{opacity:0},{opacity:1}],{duration:460});
  ph.querySelectorAll('.th').forEach((t,i)=>{const a=pop(t,[{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:380,delay:60+i*28,fill:'backwards'});});}
}
function show(f,o={}){const s=SEM[S],p=s.p.find(p=>p.ph.includes(f)),old=F,from=o.from&&(o.from.querySelector('img').getBoundingClientRect()),was=rv.getBoundingClientRect(),changed=p!==P;
 end();F=f;P=p;
 const [w,h,,c]=PH[f];st.classList.toggle('port',h>w);rv.style.setProperty('--ar',w/h);rv.innerHTML=im(f);rv.querySelector('img').loading='eager';
 const z=btn('zoom');z.setAttribute('aria-label','Enlarge this photograph');z.addEventListener('click',big);rv.append(z);
 $('#st-cap').textContent=c;$('#st-n').textContent=p.ph.length>1?`Photo ${p.ph.indexOf(f)+1} of ${p.ph.length}`:'';
 ph.querySelectorAll('.th').forEach(b=>b.setAttribute('aria-current',b.dataset.p===f));ph.querySelectorAll('li').forEach((l,i)=>l.classList.toggle('cur',s.p[i]===p));
 if(from&&!still()){const r=rv.getBoundingClientRect();rv.animate([{transformOrigin:'0 0',transform:`translate(${from.left-r.left}px,${from.top-r.top}px) scale(${from.width/r.width},${from.height/r.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:420,easing:EZ});}
 pt.innerHTML=(p.b?`<p class="step">${p.b}</p>`:'')+`<h4>${p.t}</h4><p class="hk">${p.h}</p>`+(p.x?`<p>${p.x}</p>`:'');const c2=el('div','ctl');pt.append(c2);
 if(p.go){if(p.open&&f===p.on)play(p,c2);else c2.append(key(p.open?'See it with the lights on':p.k,()=>{if(F!==p.on){show(p.on);if(p.open)return;}play(P,pt.querySelector('.ctl'),true);}));
  if(p.go==='dv'&&f!==p.on)c2.innerHTML='',play(p,c2);}
 if(changed&&!o.quiet)pop(pt,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340});
}
function big(){const b=$$('#mfl [data-mf]')[SEM[S].p.flatMap(p=>p.ph).indexOf(F)];b.click();}
$('#st-big').addEventListener('click',big);
function end(){if(stop){stop();stop=null;}cv.classList.remove('playing');room.classList.remove('playing');ro.dataset.lit=0;rv.className='rv';}
function play(p,c,go){c.innerHTML='';const b=G[p.go](rv,c,go);if(!p.open){cv.classList.add('playing');room.classList.add('playing');rv.querySelector('.zoom').remove();
  const x=btn('lnk back','Back to the photographs');x.addEventListener('click',()=>{thock();show(F);const k=pt.querySelector('.ra-key');k&&k.focus({preventScroll:true});});c.append(x);
  const n=c.querySelector('button:not(.back),input');n&&go&&n.focus({preventScroll:true});}stop=b||null;}

/* ---- interactions, made from photographs of the same boards ---- */
const clip=(x,y,w,h)=>`inset(${y}% ${100-x-w}% ${100-y-h}% ${x}%)`,note=t=>el('p','nt',t);
function piece(box,src,r,label,cb){const m=el('img','ov');m.src=M+src+'.webp';m.alt='';m.style.clipPath=clip(...r);const b=btn('hit');b.style.cssText=`left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed','false');box.append(m,b);
 const set=v=>{m.classList.toggle('on',v);b.setAttribute('aria-pressed',v);};b.addEventListener('click',()=>{thock();const v=!m.classList.contains('on');set(v);cb&&cb(v);});return{set,on:()=>m.classList.contains('on'),b};}
const spots=(box,list,cls,L,cb)=>{const Q=list.map(([x,y,w,h,t,d])=>{const b=btn(cls);b.tabIndex=-1;b.setAttribute('aria-hidden','true');b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;const li=el('li','',`<button type="button" aria-pressed="false"><b>${t}</b> <span>${d}</span></button>`),k=li.firstChild;const f=()=>{thock();Q.forEach(z=>{const on=z.b===b;z.b.classList.toggle('on',on);z.k.setAttribute('aria-pressed',on);});cb&&cb(t,d);};b.addEventListener('click',f);k.addEventListener('click',f);box.append(b);L.append(li);return{b,k,f};});return Q;};
const HEARTS=['You matter','You’re doing great','Look how far you’ve come','You are so loved!','I’m very proud of you','It’s okay to not be okay','You’ve got this!','Saying “no” is a form of self-respect','You are more than a grade, a skill or a resume','You belong here'],HC=['#7ccb5e','#5f8fd8','#f5d83a','#ee5a3a','#f07f2c','#f07f2c','#b98ac2','#f5d83a','#7ccb5e','#ee5a3a'];
const DV={r:[[44.4,39.2],[61,40.2],[69.2,60.5],[38,64],[53.1,84.8],[65.2,84.3],[84.7,44.9]],y:[[35.2,44.3],[73.3,40.7],[52.7,65.2],[73.9,77.5],[40.5,84.7],[85,55.1]],g:[[26.3,37.3],[52.8,51.4],[43.4,53.5],[64.1,52.1],[44.2,73.3],[61.9,73.1],[85.1,65.1]]};
const RK=[['Iron','“Held the elevator door open for someone!”'],['Bronze','“Comforted someone in a dark time”'],['Silver','“Offered up my seat”'],['Gold','“Watered my friend’s plants”'],['Platinum','“Complimented someone’s outfit”'],['Diamond','“Took a walk”'],['Ascendant','“Helped my roommate do laundry”'],['Immortal','“Did some volunteer work”'],['Radiant','One heart left, still blank in this photo.']],RB=[18,28.5,37.5,46.5,57,67.5,78,88],RX=[22,29,37,45,53,60,69,77];
const AB={neon:['Neon Stun','Reset your mind'],breach:['Breach Flash','Get clarity fast'],shock:['Shock Dart','Take action now'],sova:['Sova Dart','Find the problem'],omen:['Omen Smokes','Control distractions'],cypher:['Cypher Trip','Build structure']};
const TG=[{q:'I don’t understand my class.',x:12.5,y:26,ok:{breach:'Ask for help and go back over the concepts.',sova:'Work out exactly which part you don’t understand, then ask about that.'}},{q:'I’m overwhelmed.',x:45.5,y:37.2,ok:{neon:'Take a break first, then come back to it.',cypher:'A schedule turns one huge thing into several small ones.'}},{q:'I can’t focus.',x:54.8,y:31.3,ok:{omen:'Change your environment and put the phone away.'}},{q:'I let things pile up until it’s too late.',x:34.9,y:47.3,ok:{shock:'Start the work. One practice problem counts.',cypher:'Make a schedule before the pile exists.'}},{q:'I procrastinate everything.',x:85.5,y:47.5,ok:{cypher:'Build structure so starting isn’t a decision every time.',shock:'Take action now, before you talk yourself out of it.'}}];
const CR={care:['Care',0],fuel:['Fuel',1],rest:['Rest',2],talk:['Talk',4],checkin:['Check-in',7]},MISS={care:'Still missing care.',fuel:'Still missing fuel. Eat something.',rest:'Still missing rest.',talk:'Still missing someone to talk to.',checkin:'Still missing a check-in with yourself.'};
const G={
bob(box,c){const k=key('Close everything',()=>all(!B.every(x=>x.on()))),sync=()=>{k.firstChild.textContent=B.every(x=>x.on())?'Close everything':'Open everything';},B=[[[9.5,26,40.5,25],'Left tent'],[[51,26,41,25],'Right tent'],[[9,71,20,22],'Left circles'],[[74,71,18,21],'Right circles']].map(([r,l])=>piece(box,'a06_on',r,l,sync));
 const T=[],all=v=>{B.forEach((x,i)=>T.push(setTimeout(()=>{x.set(v);sync();},still()?0:i*130)));};all(true);c.append(k,note('Or tap a tent or a circle. Made from my two photos of the board, closed and open.'));return()=>T.forEach(clearTimeout);},
hex(box,c){box.classList.add('lamp');box.querySelector('img').insertAdjacentHTML('afterend',`<img class="ov" src="${M}a10_on.webp" alt="">`);const b=btn('lsw','<i aria-hidden="true"></i><span>Lights off</span>');b.setAttribute('role','switch');b.setAttribute('aria-checked','false');
 b.addEventListener('click',()=>{thock();const on=ro.dataset.lit!=='1';ro.dataset.lit=on?1:0;b.setAttribute('aria-checked',on);b.lastChild.textContent=on?'Lights on':'Lights off';$('#st-cap').textContent=PH[on?'a10':'a09'][3];});c.classList.add('ctl-l');c.append(b,note('The string lights are real. These are my two photos of the board.'));},
heart(box,c){let i=-1;const h=el('p','heart','<span></span>');h.setAttribute('aria-live','polite');const f=()=>{i=(i+1)%HEARTS.length;h.firstChild.textContent=HEARTS[i];h.style.setProperty('--hc',HC[i]);pop(h,[{transform:'translateY(24px) rotate(-6deg) scale(.88)',opacity:0},{transform:'none',opacity:1}]);};f();c.append(h,key('Take another',f),note('Every one of these is written on the board.'));},
women(box,c){const Y1=[1,40],Y2=[44,42],W=[['Jinx','The Chaotic Genius & Misunderstood Rebel','Emily Dickinson, Frida Kahlo, Joan of Arc, Mata Hari and Nellie Bly.',11.5,Y1],['Vi','The Fighter & Protector','Marsha P. Johnson, Rosa Parks, Sojourner Truth, Boudica and Bonnie Parker.',38,Y1],['Caitlyn','The Lawmaker & Justice Seeker','Elizabeth Cady Stanton, Ruth Bader Ginsburg and Ida B. Wells.',62,Y1],['Mel','The Diplomatic Strategist & Power Player','Cleopatra, Marie Antoinette, Catherine the Great, Condoleezza Rice and Queen Nzinga.',11.5,Y2],['Sevika','The Ruthless Survivor','Hua Mulan, Grace O’Malley, Anne Bonny and Sojourner Truth.',38,Y2],['Sky','The Curious Innovator','Marie Curie, Ada Lovelace and Rachel Carson.',62,Y2]];
 const t=el('p','wom-t'),g=el('div','wom-b');t.setAttribute('aria-live','polite');g.setAttribute('role','group');g.setAttribute('aria-label','Characters');c.append(g,t);
 const Q=W.map(([n,ti,d,x,y])=>{const k=btn('ra-key',`<span>${n}</span>`),tell=v=>{t.innerHTML=v?`<b>${n}, ${ti}</b>Underneath: ${d}`:'<b>Lift a silhouette</b>Choose a character here or on the board.';k.setAttribute('aria-pressed',v);},p=piece(box,'a11_on',[x,y[0],18.5,y[1]],'Lift '+n,tell);k.setAttribute('aria-pressed','false');k.addEventListener('click',()=>p.b.click());g.append(k);return[p,tell];});Q[0][0].set(true);Q[0][1](true);c.append(note('Made from my photos of the board.'));},
vote(box,c){[[11.3,39,15.4,7.3,'O'],[49,26.2,13.4,8,'X'],[75.9,41.1,12.6,6.6,'O']].forEach(([x,y,w,h,v],i)=>{const lab=o=>{p.b.removeAttribute('aria-pressed');p.b.setAttribute('aria-label',`Player ${i+1} votes ${o?(v==='O'?'X':'O'):v}. Change the vote`);pop(p.b,[{transform:'scale(1.15)'},{transform:'none'}]);},p=piece(box,'b04s',[x,y,w,h],'',lab);p.b.classList.add('vt');lab(false);});c.append(el('p','say','Tap an X or an O to change it.'),note('This is a digital version. The real cards were magnetic.'));},
dv(box,c){const on=F==='b06';if(on)box.querySelector('img').insertAdjacentHTML('afterend','<svg viewBox="0 0 1536 1152" preserveAspectRatio="none" aria-hidden="true"></svg>');c.classList.add('dv-l');
 [['g','Healthy','Trust, respect, consent, honesty, safety, support.'],['r','Abuse','Emotional or psychological, physical, sexual, financial and digital abuse, and threats.'],['y','Who can help','The Domestic Violence Hotline, the NYC Human Resources Administration, DomesticShelters.org, the Office on Women’s Health and the National Coalition Against Domestic Violence.']].forEach(([l,t,d])=>{const v=el('div','',`<h5>${on?`<button type="button" aria-pressed="false">${t}</button>`:`<span>${t}</span>`}</h5><p>${d}</p>`);v.dataset.l=l;c.append(v);
  if(on){const b=v.querySelector('button');b.addEventListener('click',()=>{thock();const q=b.getAttribute('aria-pressed')!=='true';c.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',q&&x===b));box.querySelector('svg').innerHTML=q?'<mask id="dvm"><rect width="1536" height="1152" fill="#fff"/>'+DV[l].map(([x,y])=>`<circle cx="${x*15.36}" cy="${y*11.52}" r="52"/>`).join('')+'</mask><rect width="1536" height="1152" mask="url(#dvm)" fill="rgba(6,18,16,.78)"/>':'';});}});
 c.append(el('p','hot-l','If you need it: in the US, the National Domestic Violence Hotline is <a href="tel:18007997233">800-799-7233</a>, at any hour.'));},
rank(box,c){const m=el('i','rk-c');m.setAttribute('aria-hidden','true');box.append(m);c.insertAdjacentHTML('beforeend','<p class="rk-r" aria-live="polite"><strong></strong><span></span></p><input type="range" min="0" max="8" value="0" step="1" aria-label="Rank shown">');const r=c.querySelector('input'),set=n=>{r.setAttribute('aria-valuetext',RK[n][0]);c.querySelector('strong').textContent=RK[n][0];c.querySelector('.rk-r span').textContent=RK[n][1];
 const k=8-n;let p='0 0';for(let i=0;i<8;i++){const j=Math.min(i,k-1),t=i?RB[Math.min(i-1,k-1)]:0,b=RB[j<0?0:j];p+=k?`,${RX[j]}% ${i>k-1?RB[k-1]:t}%,${RX[j]}% ${b}%`:',0 0,0 0';}p+=k?`,0 ${RB[k-1]}%`:',0 0';m.style.clipPath=`polygon(${p})`;};r.addEventListener('input',()=>set(+r.value));set(0);c.append(note('Digital version. On the real board, residents wrote these on paper hearts.'));},
plan(box,c){let held=null;const done=new Set(),q=el('p','say'),a=el('div','ap-a'),say=t=>{q.textContent=t;},W=[];q.setAttribute('aria-live','polite');a.setAttribute('role','group');a.setAttribute('aria-label','Abilities');const START='Pick an ability, then place it on a warning sign.';say(START);
 const hold=k=>{held=k;a.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));box.classList.toggle('holding',!!k);};
 const place=i=>{const t=TG[i],b=W[i];if(!held){say('“'+t.q+'” Pick an ability first.');return;}const n=AB[held][0],ok=t.ok[held];if(!ok){say(`${n} on “${t.q}” Not quite. Try another ability.`);pop(b,[{transform:'translate(-50%,-50%)'},{transform:'translate(-64%,-50%)'},{transform:'translate(-36%,-50%)'},{transform:'translate(-50%,-50%)'}]);hold(null);return;}
  thock();done.add(i);b.classList.add('done');b.innerHTML=`<img src="${M}i-${held}.webp" alt="">`;b.setAttribute('aria-label',t.q+' Solved with '+n);say(`${n}: ${ok}${done.size===TG.length?' That’s the whole map cleared.':''}`);hold(null);};
 Object.entries(AB).forEach(([k,[n,d]])=>{const b=btn('',`<img src="${M}i-${k}.webp" alt="" draggable="false"><span><b>${n}</b>${d}</span>`);b.dataset.k=k;b.setAttribute('aria-pressed','false');let drag=false;
  b.addEventListener('click',()=>{if(drag){drag=false;return;}thock();const on=held!==k;hold(on?k:null);say(on?n+' selected. Which problem does it solve?':START);});
  b.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;const x0=e.clientX,y0=e.clientY;let g=null;const mv=m=>{if(!g&&Math.hypot(m.clientX-x0,m.clientY-y0)>6){g=el('img','ap-g');g.src=M+'i-'+k+'.webp';art.append(g);hold(k);}if(g)g.style.transform=`translate(${m.clientX-28}px,${m.clientY-28}px)`;},up=m=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!g)return;g.remove();drag=true;setTimeout(()=>drag=false,50);const h=document.elementFromPoint(m.clientX,m.clientY),t=h&&h.closest('.ap-w');t?place(+t.dataset.t):hold(null);};addEventListener('pointermove',mv);addEventListener('pointerup',up);});a.append(b);});
 TG.forEach((t,i)=>{const b=btn('ap-w');b.dataset.t=i;b.style.left=t.x+'%';b.style.top=t.y+'%';b.setAttribute('aria-label',t.q);b.addEventListener('click',()=>place(i));box.append(b);W.push(b);});
 const r=btn('lnk','Clear the map');r.addEventListener('click',()=>{done.clear();W.forEach((b,i)=>{b.classList.remove('done');b.innerHTML='';b.setAttribute('aria-label',TG[i].q);});hold(null);say(START);});c.append(a,q,r,note('Digital version. The real map used paper cards.'));},
ach(box,c){const o=el('p','toast'),L=el('ul','ach-l');o.setAttribute('aria-live','polite');box.classList.add('cut');const Q=spots(box,[[8.4,24,24.5,10.5,'XP Gained!','College Survival 101.'],[37.4,14.5,24,10,'Food Acquired!','Master your meal plan.'],[68.2,18.5,24,10.5,'What a Deal!','Save your diamonds.'],[15.6,63,22,9.8,'New Biome Found!','Go touch some NYC grass.'],[41.6,54.8,20.4,9.2,'Spawn Point Set!','Your 182 survival guide.'],[71.6,54.6,21,10,'Multiplayer Unlocked!','There’s more to college than class.']],'spot',L,(t,d)=>{o.innerHTML=`<b>${t}</b>${d}`;o.classList.add('on');pop(o,[{transform:'translateX(110%)'},{transform:'none'}],{duration:420});});box.append(o);c.append(L,note('The pop-ups are digital. The board was paper.'));Q[0].f();},
ench(box,c){const L=el('ul','enc');const Q=spots(box,[[23.4,28,11.8,14,'Protection IV','Set boundaries.'],[69,29.5,12,14,'Efficiency V','Plan your week.'],[24,51.4,12,14,'Unbreaking III','Keep going.'],[73.5,54,12.3,14,'Fortune III','Find opportunities.'],[48.5,67.3,11.6,14,'Mending','Take breaks.']],'spot glint',L);c.append(L,note('The glow is digital. The board was paper.'));Q[0].f();},
craft(box,c){const has=new Set(),w=el('div','cr','<div class="cr-g"></div><span class="cr-ar" aria-hidden="true"></span><div class="cr-o"></div><p class="cr-m" aria-live="polite"></p><div class="cr-i" role="group" aria-label="Ingredients"></div>'),q=s=>w.querySelector(s);for(let i=0;i<9;i++)q('.cr-g').append(el('span'));
 const f=()=>{[...q('.cr-g').children].forEach((s,i)=>{const k=Object.keys(CR).find(z=>CR[z][1]===i);s.innerHTML=k&&has.has(k)?`<img src="${M}c-${k}.webp" alt="${CR[k][0]}">`:'';});w.querySelectorAll('.cr-i button').forEach(b=>b.setAttribute('aria-pressed',has.has(b.dataset.k)));const m=Object.keys(CR).filter(k=>!has.has(k)),d=!m.length;w.classList.toggle('done',d);q('.cr-o').innerHTML=d?`<img src="${M}c-you.webp" alt="A red heart labeled You">`:'';q('.cr-m').textContent=d?'You! If you ever need more than a toolkit, call or text 988 in the US, any time.':has.size?MISS[m[0]]:'Add all five ingredients.';};
 Object.entries(CR).forEach(([k,[n]])=>{const b=btn('',`<img src="${M}c-${k}.webp" alt=""><span>${n}</span>`);b.dataset.k=k;b.addEventListener('click',()=>{thock();has.has(k)?has.delete(k):has.add(k);f();});q('.cr-i').append(b);});f();c.append(w,note('This grid is digital. The board was paper.'));}};

/* ---- the door ---- */
const ent=$('.ent'),cam=$('#cam'),leaf=$('#leaf'),door=$('#entph'),hot=$('#hot');let busy=false;
leaf.append(hot,$('#handle'));
K.forEach(k=>{const s=SEM[k],[x,y,w,h]=s.tag,L=.3885*1560,T=.0316*1834,W=.4103*1560,H=.8353*1834,b=btn('hot',`<span>${s.n}</span>`);b.dataset.s=k;b.setAttribute('aria-label',`${s.n}, ${s.d}. Open the door to this semester`);b.style.cssText=`left:${(x-L)/W*100}%;top:${(y-T)/H*100}%;width:${w/W*100}%;height:${h/H*100}%`;hot.append(b);b.addEventListener('click',()=>{thock();enter(k);});});
const lit=s=>$$('.hot,.tab').forEach(b=>b.classList.toggle('lit',b.dataset.s===s));
[hot,$('#tabs')].forEach(b=>{['pointerover','focusin'].forEach(t=>b.addEventListener(t,e=>{const q=e.target.closest('[data-s]');if(q){lit(q.dataset.s);$('#entb').src=M+SEM[q.dataset.s].lead+'-s.webp';}}));['pointerout','focusout'].forEach(t=>b.addEventListener(t,()=>lit('')));});
$('#handle').addEventListener('click',()=>{thock();enter(S||K[0]);});
const top=()=>ro.getBoundingClientRect().top+scrollY-bar()+1;
function enter(k){if(busy)return;const e=ent.getBoundingClientRect(),near=e.bottom>innerHeight*.55,t=()=>room.focus({preventScroll:true});
 if(!near){sem(k);const y=top();if(scrollY>y+room.offsetHeight*.45||scrollY<y-40)scrollTo({top:y,behavior:still()?'auto':'smooth'});return;}
 if(still()){sem(k);scrollTo({top:top(),behavior:'auto'});t();return;}
 busy=true;sem(k,{force:true});$('#entin').style.background=getComputedStyle(room).backgroundColor;$('#entb').src=M+SEM[k].lead+'-s.webp';
 const c=ent.clientWidth,h=ent.clientHeight,w=door.offsetWidth,H=door.offsetHeight,dx=door.offsetLeft+w*.594,dy=door.offsetTop+H*.45,Z=Math.max(c/(w*.41),h/(H*.835))*1.08;
 ent.classList.add('going');leaf.animate([{transform:leaf.style.transform||'perspective(1500px) rotateY(0deg)'},{transform:'perspective(1500px) rotateY(86deg)'}],{duration:620,easing:'cubic-bezier(.45,.05,.3,1)',fill:'forwards'});
 cam.style.transformOrigin=`${dx}px ${dy}px`;const a=cam.animate([{transform:'none'},{transform:'none',offset:.22},{transform:`translate(${c/2-dx}px,${h/2-dy}px) scale(${Z})`}],{duration:940,easing:'cubic-bezier(.5,0,.25,1)',fill:'forwards'});
 a.onfinish=()=>{scrollTo({top:top(),behavior:'instant'});sem(k,{force:true});pop(room.querySelector('.rg'),[{opacity:0,transform:'scale(.975)'},{opacity:1,transform:'none'}],{duration:380});t();leaf.getAnimations().forEach(x=>x.cancel());a.cancel();ent.classList.remove('going');busy=false;swing();};}
// scrolling past the door swings it open too, so nothing waits on a click
let q=0;function swing(){if(art.hidden||busy||still())return;const p=clamp(scrollY/Math.max(1,ent.offsetHeight*.8));leaf.style.transform=p>.01?`perspective(1500px) rotateY(${(p*74).toFixed(2)}deg)`:'';}
addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(()=>{q=0;swing();});},{passive:true});

/* ---- two bowls ---- */
let ts=0,td='allergen';const tbp=$('#tbp');
tbp.innerHTML=TB.map(([f,,n,d])=>`<img src="${M+f}.webp" srcset="${M+f}-s.webp 820w, ${M+f}.webp 1536w" sizes="(max-width:900px) 100vw, 900px" width="1536" height="1152" alt="${n} version of the resource table. ${d}" loading="lazy">`).join('');
$('#tbmfl').innerHTML=TB.map(([f,,n])=>`<button type="button" data-mf="${M+f}.webp" data-cap="Two Bowls, ${n}."></button>`).join('');
TB.forEach(([f,,n],i)=>{const b=btn('tb-b',`<img src="${M+f}-s.webp" width="820" height="615" alt="" loading="lazy"><span>${n}</span>`);b.addEventListener('click',()=>{thock();const ks=Object.keys(TB[i][4]);table(i,ks.includes(td)?td:ks[0]);});$('#tbs').append(b);});
Object.entries(TD).forEach(([k,[t]])=>{const li=el('li'),b=btn('',t);b.dataset.k=k;b.addEventListener('click',()=>{thock();table(TB[ts][4][k]?ts:TB.findIndex(x=>x[4][k]),k);});li.append(b);$('#tbl').append(li);});
function table(i,k,init){ts=i;td=k;const [f,sn,n,d,sp]=TB[i];[...tbp.children].forEach((m,j)=>{m.classList.toggle('on',j===i);m.setAttribute('aria-hidden',j!==i);});[...$('#tbs').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 $('#tbn').innerHTML=`<b>${n}</b> ${d}`;const h=$('#tbhot');h.innerHTML='';Object.entries(sp).forEach(([q,[x,y,w,H]])=>{const b=btn('ths');b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${H}%`;b.setAttribute('aria-label',TD[q][0]);b.setAttribute('aria-pressed',q===k);b.addEventListener('click',()=>{thock();table(ts,q);});h.append(b);});
 const o=$('#tbd');o.innerHTML=`<img src="${M}z_${sn}_${k}.webp" alt="${TD[k][2]}" loading="lazy"><figcaption><b>${TD[k][0]}.</b> ${TD[k][1]}</figcaption>`;$$('#tbl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));if(!init)pop(o,[{opacity:0,transform:'translateY(12px) scale(.97)'},{opacity:1,transform:'none'}]);}
table(0,'allergen',true);

sem(K[0],{force:true});
rm.addEventListener('change',()=>{leaf.style.transform='';swing();});
new MutationObserver(()=>{if(!art.hidden)swing();}).observe(art,{attributes:true,attributeFilter:['hidden']});
})();

// ===== About: five interests are five strings. They start as straight lanes and run through everything after. Experience: the same five strings, over time and beside every role =====
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rm=matchMedia('(prefers-reduced-motion: reduce)'),calm=()=>rm.matches;
const KEYS=['perform','play','make','lead','measure'],COLOR=['#F3F5F4','#8cc0c6','#4f9fa9','#7da2cc','#aab7b5'];
const view=$('#about'),ab=$('.cb',view),exp=$('#experience'),xb=$('.cb',exp);
let chosen=null,group=null; // one interest, or the several that a photograph belongs to

// these two pages are silent for now; the hooks stay so that a sound can be added in one place
const Music={play(){},note(){},bow(){},hush(){},set(){}};
const snd=$('#snd'),hear=()=>Music.set(snd.getAttribute('aria-pressed')==='true'&&!(view.hidden&&exp.hidden));
new MutationObserver(hear).observe(snd,{attributes:true,attributeFilter:['aria-pressed']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)Music.hush();});

// ----- the strings, drawn behind the page -----
// one per page. paths() gives its lines: {i: which interest, id, pts}. A point with w is part of a band w thick, any other part of a plain line.
const M=240; // the canvas is taller than the screen, so it scrolls with the page between two drawings
function Strings(view,ab,paths,quiet){
const cv=$('.cb-cv',ab),cx=cv.getContext('2d');
let runs=[],raf=0,W=0,H=0,D=1,shown=false,last=0,pulse=null;
const plucks=KEYS.map(()=>[]),look=KEYS.map(()=>({w:2.1,a:.85}));
const box=el=>{const r=el.getBoundingClientRect(),t=ab.getBoundingClientRect().top;return{l:r.left,r:r.right,t:r.top-t,b:r.bottom-t,w:r.width,h:r.height};};
function rebuild(){runs=paths(W).map(r=>{const P=[];
  for(let i=0;i<r.pts.length-1;i++){const a=r.pts[i],b=r.pts[i+1];if(a.w){P.push({x:a.x,y:a.y,w:a.w});continue;}const dx=b.x-a.x,dy=b.y-a.y,k=Math.max(40,(Math.abs(dx)+Math.abs(dy))*.42),ax=a.h?k:0,ay=a.h?0:k,bx=b.h?k:0,by=b.h?0:k,n=clamp(Math.ceil(Math.hypot(dx,dy)/7),6,260);
   for(let j=0;j<n;j++){const t=j/n,u=1-t,A=u*u*u,B=3*u*u*t,C=3*u*t*t,E=t*t*t;P.push({x:A*a.x+B*(a.x+ax)+C*(b.x-bx)+E*b.x,y:A*a.y+B*(a.y+ay)+C*(b.y-by)+E*b.y});}}
  const e=r.pts[r.pts.length-1];P.push({x:e.x,y:e.y,w:e.w});let s=0;P.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-P[i-1].x,p.y-P[i-1].y);p.s=s;});
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;p.nx=-(b.y-a.y)/l;p.ny=(b.x-a.x)/l;});return{i:r.i,id:r.id,P};});}
function draw(now){raf=0;if(!shown)return;const dt=Math.min(50,now-last||16);last=now;let live=false;
 const y0=scrollY-M,m=W<=760;cv.style.transform=`translateY(${y0}px)`;cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H+2*M);cx.lineJoin=cx.lineCap='round';
 const order=[...runs].sort((a,b)=>(KEYS[a.i]===chosen)-(KEYS[b.i]===chosen)); // the chosen string is drawn last, on top
 order.forEach(r=>{const i=r.i,act=KEYS[i]===chosen,L=(plucks[i]=plucks[i].filter(p=>now-p.t<1700)).filter(p=>p.id===r.id),q=look[i],tw=act?(m?3.5:5):m?1.5:2.1,ta=chosen?(act?1:.4):.85;
  // width and strength ease from one state to the other instead of switching
  if(calm()){q.w=tw;q.a=ta;}else{const f=1-Math.exp(-dt/130);q.w+=(tw-q.w)*f;q.a+=(ta-q.a)*f;if(Math.abs(tw-q.w)>.02||Math.abs(ta-q.a)>.004)live=true;}
  if(plucks[i].length)live=true;cx.strokeStyle=COLOR[i];cx.globalAlpha=q.a;cx.lineWidth=q.w;let open=false;const front=pulse&&pulse.id===r.id?pulse.s+(now-pulse.t)*2:-1e4,seg=[],band=[];
  for(const p of r.P){if(p.y<y0-20||p.y>y0+H+2*M+20){if(open){cx.stroke();open=false;}continue;}
   let d=0;for(const e of L){const u=(p.s-e.s)/300;if(Math.abs(u)<1){const a=(now-e.t)/1000;d+=e.a*Math.cos(u*1.5708)**2*Math.min(1,a*28)*Math.exp(-a*3.1)*Math.cos(a*(30+i*4));}}
   const x=p.x+p.nx*d,y=p.y+p.ny*d-y0;if(p.w)band.push([x,y,p.w/2+(act?1.2:0)]);else if(!open){cx.beginPath();cx.moveTo(x,y);open=true;}else cx.lineTo(x,y);
   const u=(front-p.s)/170;if(Math.abs(u)<1)seg.push([x,y,Math.cos(u*1.5708)**2]);}
  if(open)cx.stroke();
  if(band.length){cx.beginPath();band.forEach(b=>cx.lineTo(b[0],b[1]-b[2]));band.reverse().forEach(b=>cx.lineTo(b[0],b[1]+b[2]));cx.fillStyle=COLOR[i];cx.fill();}
  for(let j=1;j<seg.length;j++){cx.lineWidth=q.w+seg[j][2]*(m?4:6);cx.beginPath();cx.moveTo(seg[j-1][0],seg[j-1][1]);cx.lineTo(seg[j][0],seg[j][1]);cx.stroke();}});
 if(pulse){if(now-pulse.t>2200)pulse=null;else live=true;}
 if(live)kick();}
const kick=()=>{if(!raf&&shown)raf=requestAnimationFrame(draw);};
function size(){W=ab.clientWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=(H+2*M)*D;cv.style.width=W+'px';cv.style.height=H+2*M+'px';}
function pluck(i,a=14,x,y){if(calm())return;const my=scrollY+H*.5;let best=null,bd=1e9,id;runs.filter(r=>r.i===i).forEach(r=>r.P.forEach(p=>{const d=x===undefined?Math.abs(p.y-my):Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p;id=r.id;}}));
 if(best){plucks[i].push({id,s:best.s,a,t:performance.now()});if(plucks[i].length>4)plucks[i].shift();kick();}}
// the cursor sets any string it crosses ringing
let lx,ly;const side=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x),cross=(a,b,c,d)=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0;
ab.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const x=e.clientX,y=e.clientY-ab.getBoundingClientRect().top;
 if(lx!==undefined&&!e.target.closest(quiet)){const a={x:lx,y:ly},b={x,y},sp=Math.hypot(x-lx,y-ly);
  if(sp>1&&sp<400)runs.forEach(r=>{for(let i=1;i<r.P.length;i++){const p=r.P[i-1],q=r.P[i];if(Math.min(p.y,q.y)>Math.max(y,ly)+2||Math.max(p.y,q.y)<Math.min(y,ly)-2)continue;if(cross(a,b,p,q)){pluck(r.i,Math.min(18,4+sp*.3),x,y);Music.bow(r.i,.34,(x/W-.5)*.6);break;}}});}
 lx=x;ly=y;},{passive:true});ab.addEventListener('pointerleave',()=>{lx=undefined;});
addEventListener('scroll',kick,{passive:true});

const relay=()=>{if(!ab.clientWidth)return;size();rebuild();kick();};
new ResizeObserver(relay).observe(ab);addEventListener('resize',relay);document.fonts.ready.then(relay);
function visit(){const v=!view.hidden;if(v===shown)return false;shown=v;if(v)relay();else{cancelAnimationFrame(raf);raf=0;pulse=null;lx=undefined;}return true;}
return{box,rebuild,kick,pluck,relay,visit,get W(){return W;},get shown(){return shown;},run:id=>runs.find(r=>r.id===id),swell(id,from){pulse=id?{id,s:from,t:performance.now()}:null;}};}
// ----- About: five threads, each one unbroken path from its lane in the opening staff to the last photographs -----
// The whole page is one drawing. The course of a thread is set by where the words and photographs really are, so it is
// worked out again whenever the page changes shape. Between those places it is one smooth curve that never turns back.
const NS='http://www.w3.org/2000/svg',TH=$('.cb-th',ab),lanes=$$('.cb-lane',ab),leg=$('.cb-leg',ab);
const photos=$$('.cb-ph',ab).map(f=>({f,im:$('.cb-im',f),on:f.dataset.tie.split(' ').map(k=>KEYS.indexOf(k)),x:0,y:0,r:0,vx:0,vy:0,vr:0,hx:0,hy:0,hr:0}));
const A=(()=>{
let W=0,H=0,shown=false,raf=0,last=0,runs=[],swells=[],due=[];
const line=KEYS.map((k,i)=>{const p=TH.appendChild(document.createElementNS(NS,'path'));p.setAttribute('stroke',COLOR[i]);return p;});
const bead=KEYS.map((k,i)=>{const p=TH.appendChild(document.createElementNS(NS,'path'));p.setAttribute('class','sw');p.style.fill=COLOR[i];return p;});
const plucks=KEYS.map(()=>[]);
// boxes in page units: a photograph where it rests, and the words themselves rather than the block that holds them
const rest=el=>{let x=0,y=0,n=el;while(n&&n!==ab){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent;}return{l:x,t:y,r:x+el.offsetWidth,b:y+el.offsetHeight,w:el.offsetWidth,h:el.offsetHeight};};
const words=s=>{const R=document.createRange(),o=ab.getBoundingClientRect(),q={l:1e9,t:1e9,r:-1e9,b:-1e9};$$(s,ab).forEach(e=>{R.selectNodeContents(e);for(const c of R.getClientRects())if(c.width>1){q.l=Math.min(q.l,c.left-o.left);q.r=Math.max(q.r,c.right-o.left);q.t=Math.min(q.t,c.top-o.top);q.b=Math.max(q.b,c.bottom-o.top);}});return q;};
const pic=k=>rest($(`.ph-${k} .cb-im`,ab));
// the score: at height y, where each thread is. P Y K L M are Perform, Play, Make, Lead, Measure
function score(){
 const S=KEYS.map(()=>[]),n='PYKLM',at=(y,o)=>{for(const k in o)S[n.indexOf(k)].push([y,o[k]]);},mix=(a,b,f)=>a+(b-a)*f;
 const ly=lanes.map(l=>{const b=rest(l);return b.b;}),t1=words('.b1 .x'),t2=words('.b2 .x'),t3=words('.b3 .x'),tf=words('.bf .op'),t5=words('.b5 .x'),s1=words('.b5 .s1'),s2=words('.b5 .s2'),t8=words('.b8 .cb-g'),
  pi=pic('piano'),ba=pic('ballet'),sp=pic('speech'),rk=pic('rank'),st=pic('stream'),lx=pic('lux'),wo=pic('worlds'),mu=pic('mundo'),cl=pic('class');
 const left=t8.l-0,pad=parseFloat(getComputedStyle($('.b1',ab)).paddingLeft)+$('.b1',ab).offsetLeft;let bend;
 if(W>=1100){
  const c=(a,b)=>f=>mix(a,b,f),c1=c(t1.r,pi.l),y0=ly[4]+Math.max(70,(ly[1]-ly[0])*1.1);
  bend={y:y0,x:[pi.l+pi.w*.3,c1(.84),c1(.64),c1(.44),c1(.24)]};
  // one chapter each: the staff turns down between words and piano, and Perform goes to the piano
  at(y0,{P:bend.x[0],Y:bend.x[1],K:bend.x[2],L:bend.x[3],M:bend.x[4]});
  at(pi.t+pi.h*.3,{P:pi.l+pi.w*.32,Y:c1(.8),K:c1(.6),L:c1(.38),M:c1(.2)});
  at(pi.t+pi.h*.62,{P:pi.l+pi.w*.2,Y:c1(.78)});
  const c2=c(ba.r,t2.l),c3=c(sp.r,t3.l);
  at(t2.t+20,{Y:c2(.8),K:c2(.62),L:c2(.43),M:c2(.25)});
  at(ba.t+ba.h*.45,{P:ba.l+ba.w*.62});at(ba.b,{P:ba.l+ba.w*.55});
  // Lead leaves the others to join Perform at the podium
  at(sp.t+sp.h*.12,{P:sp.l+sp.w*.5,L:sp.r-sp.w*.1,M:c3(.3),K:c3(.55),Y:c3(.8)});at(sp.t+sp.h*.4,{P:sp.l+sp.w*.46,L:sp.l+sp.w*.72,M:c3(.24),K:c3(.5),Y:c3(.76)});
  // and all five move together to gaming
  at(t3.b+34,{M:c3(.24),K:c3(.5),Y:c3(.76)});if(t3.b>sp.t+sp.h*.6)at(t3.b+14,{P:sp.l+sp.w*.8,L:Math.min(sp.r,c3(.06))});
  const cR=pad+t1.l-pad+W-2*t1.l,cf=c(tf.r,cR),yy=mix(sp.b,tf.t,.5);
  at(Math.max(tf.t-10,yy),{P:cf(.12),L:cf(.24),M:cf(.36),K:cf(.48),Y:cf(.6)});
  // beside the speech: Perform and Lead pass behind the photograph taken from among the graduates, the others keep to the space before it
  {const g=c(Math.min(tf.r,cl.l-60),cl.l);at(cl.t-90,{M:cf(.3),K:cf(.42),Y:cf(.54),P:cf(.66),L:cf(.78)});for(const f of[.12,.88])at(cl.t+cl.h*f,{M:g(.3),K:g(.52),Y:g(.74),P:cl.l+cl.w*.3,L:cl.l+cl.w*.6});at(cl.b+70,{M:cf(.24),K:cf(.36),Y:cf(.48),P:cf(.6),L:cf(.72)});}
  at(Math.max(tf.b,cl.b+190),{P:cf(.14),L:cf(.26),M:cf(.38),K:cf(.5),Y:cf(.62)});
  // where each part takes its own way again: Play to the rank, Perform and Make to the channel, Lead and Make to Lux
  const c5=c(t5.r,rk.l),c6=c(st.r,lx.l);
  at(rk.t+rk.h*.45,{P:c5(.18),L:c5(.36),M:c5(.52),K:c5(.68),Y:rk.l+rk.w*.3});
  at(t5.b+12,{P:c5(.16),L:c5(.5),M:c5(.4),K:c5(.3)});at(rk.b-rk.h*.06,{Y:rk.l+4});
  at(st.t+st.h*.6,{P:st.l+st.w*.78,K:st.l+st.w*.92,M:c6(.45)});at(lx.t+lx.h*.5,{L:lx.l+lx.w*.12,Y:lx.l+lx.w*.26});
  at(st.b+16,{P:Math.max(s1.r+44,st.l+st.w*.78),K:Math.max(s1.r+94,st.l+st.w*.92),M:c6(.4)});at(s1.b-20,{P:s1.r+40,K:s1.r+90,M:c6(.2)});at(lx.b+4,{L:lx.l-lx.w*.06,Y:lx.l+lx.w*.05});
  // the five come back together and settle into one staff
  const c8=c(pad,left),c9=c(wo.l,wo.r);
  at(t8.t+30,{P:c8(.74),Y:c8(.6),K:c8(.46),L:c8(.32),M:c8(.18)});at(t8.b-30,{P:c8(.7),Y:c8(.57),K:c8(.44),L:c8(.31),M:c8(.18)});
  at(wo.t+wo.h*.1,{P:c9(.78),Y:c9(.62),K:c9(.46),L:c9(.3),M:c9(.14)});
 }else{
  const gw=parseFloat(getComputedStyle($('.b1',ab)).paddingRight),d=clamp(gw*.13,6.4,22),R=j=>W-Math.max(7,gw*.1)-j*d,Lf=j=>Math.max(9,gw*.12)+j*d,y0=ly[4]+18+4*d;
  const all=(y,f,o={})=>at(y,{P:f(0),Y:f(1),K:f(2),L:f(3),M:f(4),...o}),alll=(y,f)=>at(y,{M:f(0),L:f(1),K:f(2),Y:f(3),P:f(4)});
  bend={y:y0,x:[0,1,2,3,4].map(R)};all(y0,R);
  const go=(p,k,f)=>{at(p.t+p.h*.3,{[k]:p.l+p.w*f});at(p.t+p.h*.62,{[k]:p.l+p.w*f});},home=y=>all(y,R);
  home(pi.t-6);at(pi.t+pi.h*.5,{P:pi.r-pi.w*.3,Y:R(1)-d,K:R(2)-d,L:R(3)-d,M:R(4)-d});home(pi.b+4);home(t1.b);
  home(ba.t-10);go(ba,'P',.88);home(ba.b+34);home(sp.t-10);go(sp,'P',.6);go(sp,'L',.82);home(sp.b+44);home(t5.b);
  at(rk.t+rk.h*.5,{P:R(0),Y:rk.l+rk.w*.6,K:R(2),L:R(3),M:R(4)});at(st.t+st.h*.5,{L:R(3),M:R(4)});
  go(st,'P',.76);go(st,'K',.84);go(st,'Y',.92);home(st.b+44);home(s1.b);home(lx.t-8);
  // they change sides behind Lux
  alll(lx.b+6,Lf);
  alll(t8.t,Lf);alll(t8.b,Lf);
  const c9=f=>wo.l+wo.w*f;at(wo.t+wo.h*.12,{P:c9(.5),Y:c9(.4),K:c9(.3),L:c9(.2),M:c9(.1)});
 }
 S.forEach(s=>s.sort((a,b)=>a[0]-b[0]));
 return{S,ly,bend,wo,mu};}
// a curve through the stations that never overshoots them, then eased so that its bending is even too
function curve(s,sig){const n=s.length,h=[],m=[],t=[];for(let i=0;i<n-1;i++){h[i]=Math.max(1,s[i+1][0]-s[i][0]);m[i]=(s[i+1][1]-s[i][1])/h[i];}
 t[0]=0;t[n-1]=0;for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/m[i-1]+(h[i]+2*h[i-1])/m[i]);
 const y0=s[0][0],y1=s[n-1][0],N=clamp(Math.round((y1-y0)/8)||2,2,4000),dy=(y1-y0)/N,X=[];let j=0;
 for(let i=0;i<=N;i++){const y=y0+i*dy;while(j<n-2&&y>s[j+1][0])j++;const u=clamp((y-s[j][0])/h[j],0,1),u2=u*u,u3=u2*u;X.push((2*u3-3*u2+1)*s[j][1]+(u3-2*u2+u)*h[j]*t[j]+(3*u2-2*u3)*s[j+1][1]+(u3-u2)*h[j]*t[j+1]);}
 const r=Math.ceil(sig*2.6/dy),w=[];let sum=0;for(let k=-r;k<=r;k++){const g=Math.exp(-((k*dy/sig)**2)/2);w.push(g);sum+=g;}
 const at=i=>i<0?2*X[0]-X[Math.min(N,-i)]:i>N?2*X[N]-X[Math.max(0,2*N-i)]:X[i];
 return X.map((_,i)=>{let v=0;for(let k=-r;k<=r;k++)v+=w[k+r]*at(i+k);return{x:v/sum,y:y0+i*dy};});}
function rebuild(){W=ab.clientWidth;H=ab.offsetHeight;TH.setAttribute('width',W);TH.setAttribute('height',H);if(!W||!photos[0].im.offsetHeight)return;const {S,ly,bend,wo,mu}=score(),wide=W>=1100,says=lanes.map((l,i)=>words(`.cb-lane:nth-of-type(${i+1}) span`).r);
 runs=KEYS.map((k,i)=>{const C=curve(S[i],wide?50:20),P=[],x0=C[0].x,ry=bend.y-ly[i],rx=Math.max(20,Math.min(ry*(wide?1.25:1),x0-(wide?16:9)-Math.max(0,...says.slice(i+1)))),bez=(a,b,c,d,n)=>{for(let j=0;j<n;j++){const t=j/n,u=1-t;P.push({x:u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],y:u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]});}};
  // out of the lane and round the bend, all five about one centre
  const xs=x0-rx;for(let x=-24;x<xs;x+=16)P.push({x,y:ly[i]});bez([xs,ly[i]],[xs+rx*.56,ly[i]],[x0,bend.y-ry*.56],[x0,bend.y],Math.ceil((rx+ry)/9));
  C.forEach(p=>P.push(p));P.pop();
  // round once more behind the last photographs, level again, and on to the next page
  const e=C[C.length-1],F=wo,yy=F.b-F.h*(wide?.06:.07)-(4-i)*F.h*(wide?.062:.06),xe=wo.r-wo.w*.04;bez([e.x,e.y],[e.x,e.y+(yy-e.y)*.6],[e.x+(xe-e.x)*.3,yy],[xe,yy],70);for(let x=xe;x<W+30;x+=16)P.push({x,y:yy});
  let s=0;P.forEach((p,j)=>{if(j)s+=Math.hypot(p.x-P[j-1].x,p.y-P[j-1].y);p.s=s;});
  P.forEach((p,j)=>{const a=P[Math.max(0,j-1)],b=P[Math.min(P.length-1,j+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;p.nx=-(b.y-a.y)/l;p.ny=(b.x-a.x)/l;p.dx=p.dy=0;});
  return{i,P};});
 // the stretch of thread that a photograph holds, and how firmly along it: fully behind the picture, less and less beyond
 photos.forEach(o=>{const b=o.box=rest(o.im);o.hold=[];o.on.forEach(i=>{const P=runs[i].P,L=wide?230:120;let best=1e9,mid=null;const g=[];P.forEach((p,j)=>{if(p.y<b.t-L-20||p.y>b.b+L+20)return;const dx=Math.max(b.l-p.x,0,p.x-b.r),dy=Math.max(b.t-p.y,0,p.y-b.b),d=Math.hypot(dx,dy);if(d<L){const c=Math.cos(d/L*1.5708)**2;g.push([j,c]);}const q=Math.hypot(p.x-(b.l+b.r)/2,p.y-(b.t+b.b)/2);if(q<best){best=q;mid=p;}});o.hold.push({i,g,mid});});});
 dirty=[1,1,1,1,1];}
let dirty=[1,1,1,1,1];
const kick=()=>{if(!raf&&shown){raf=requestAnimationFrame(frame);}};
function frame(now){raf=0;if(!shown||!runs.length)return;const dt=clamp((now-last)/1000,.001,.034);last=now;let live=false;
 due=due.filter(d=>{if(now<d.t){live=true;return true;}d.go();return false;});
 // photographs: a soft spring, close to its rest, so one slow swell and no bouncing
 photos.forEach(o=>{const move=Math.abs(o.x-o.hx)+Math.abs(o.y-o.hy)+Math.abs(o.r-o.hr)*8+Math.abs(o.vx)*.1+Math.abs(o.vy)*.1+Math.abs(o.vr);if(move<.06){if(!o.still){o.still=true;o.x=o.hx;o.y=o.hy;o.r=o.hr;o.vx=o.vy=o.vr=0;o.on.forEach(i=>dirty[i]=1);o.f.style.transform=o.x||o.y||o.r?`translate(${o.x}px,${o.y}px) rotate(${o.r}deg)`:'';}return;}
  o.still=false;live=true;for(let n=0;n<2;n++){const h=dt/2,k=o.held?260:30,c=o.held?28:7.6;o.vx+=((o.hx-o.x)*k-o.vx*c)*h;o.vy+=((o.hy-o.y)*k-o.vy*c)*h;o.vr+=((o.hr-o.r)*k-o.vr*c)*h;o.x+=o.vx*h;o.y+=o.vy*h;o.r+=o.vr*h;}
  o.on.forEach(i=>dirty[i]=1);o.f.style.transform=`translate(${o.x.toFixed(2)}px,${o.y.toFixed(2)}px) rotate(${o.r.toFixed(3)}deg)`;});
 runs.forEach(({i,P})=>{plucks[i]=plucks[i].filter(p=>now-p.t<1800);if(plucks[i].length){dirty[i]=1;live=true;}if(!dirty[i])return;dirty[i]=0;
  for(const p of P)p.dx=p.dy=0;
  photos.forEach(o=>{if(o.x||o.y)o.hold.forEach(h=>{if(h.i===i)for(const [j,c] of h.g){P[j].dx+=o.x*c;P[j].dy+=o.y*c;}});});
  for(const e of plucks[i]){const a=(now-e.t)/1000,v=e.a*Math.min(1,a*24)*Math.exp(-a*2.9)*Math.cos(a*(25+i*3));for(const p of P){const u=(p.s-e.s)/320;if(u>-1&&u<1){const c=Math.cos(u*1.5708)**2*v;p.dx+=p.nx*c;p.dy+=p.ny*c;}}}
  if(plucks[i].length)dirty[i]=1;
  let d='',a=P[0];d=`M${(a.x).toFixed(1)} ${(a.y).toFixed(1)}`;for(let j=1;j<P.length-1;j++){const p=P[j],q=P[j+1],px=p.x+p.dx,py=p.y+p.dy;d+=`Q${px.toFixed(1)} ${py.toFixed(1)} ${((px+q.x+q.dx)/2).toFixed(1)} ${((py+q.y+q.dy)/2).toFixed(1)}`;}
  line[i].setAttribute('d',d);});
 // a swell: the thread thickens for a moment, and that travels down the page
 bead.forEach((b,i)=>{const w=swells.find(w=>w.i===i);if(!w){if(b.hasAttribute('d'))b.removeAttribute('d');return;}live=true;const f=w.s+(now-w.t)*1.5,A1=[],B1=[];for(const p of runs[i].P){const u=(p.s-f)/230;if(u<-1||u>1)continue;const c=1+Math.cos(u*1.5708)**2*2.4,x=p.x+p.dx,y=p.y+p.dy;A1.push(`${(x+p.nx*c).toFixed(1)} ${(y+p.ny*c).toFixed(1)}`);B1.unshift(`${(x-p.nx*c).toFixed(1)} ${(y-p.ny*c).toFixed(1)}`);}
  if(A1.length>1)b.setAttribute('d','M'+A1.join('L')+'L'+B1.join('L')+'Z');else b.removeAttribute('d');});
 swells=swells.filter(w=>now-w.t<2800);
 if(live)kick();}
// what a movement in one thread does to the photographs lying on it: near ones first and most, far ones later and less
function stir(i,s,a){photos.forEach(o=>{if(o.held||!o.on.includes(i)||!o.hold)return;const h=o.hold.find(h=>h.i===i);if(!h||!h.mid)return;const d=Math.abs(h.mid.s-s);if(d>1300)return;const f=a*Math.exp(-d/520),q=h.mid;
  due.push({t:performance.now()+d*.55,go(){o.vx+=q.nx*f*5;o.vy+=q.ny*f*5;o.vr+=(q.nx>0?1:-1)*f*.32;o.still=false;}});});}
function pluck(i,a=12,x,y){if(calm()||!runs[i])return;const my=scrollY+innerHeight*.5;let best=null,bd=1e9;runs[i].P.forEach(p=>{const d=x===undefined?Math.abs(p.y-my):Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p;}});
 if(best){plucks[i].push({s:best.s,a,t:performance.now()});if(plucks[i].length>4)plucks[i].shift();stir(i,best.s,a);kick();}}
// following interests: from the top of the screen a swell runs down each thread, and its photographs lift as it passes
function swell(is){swells=[];if(!is||calm()||!runs.length)return;const top=scrollY+$('#bar').offsetHeight,now=performance.now();is.forEach(i=>{const P=runs[i].P,p=(scrollY<200&&P[0])||P.find(q=>q.y>=top)||P[0];swells.push({i,s:p.s,t:now});
  photos.forEach(o=>{const h=o.on.includes(i)&&o.hold.find(h=>h.i===i);if(!h||!h.mid||h.mid.s<p.s||h.mid.s-p.s>4000)return;due.push({t:now+(h.mid.s-p.s)/1.5,go(){o.vy-=42;o.vr+=(o.on[0]%2?1:-1)*3.2;o.still=false;}});});});kick();}
let lx,ly;const side=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x),cross=(a,b,c,d)=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0;
ab.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const x=e.clientX,y=e.clientY-ab.getBoundingClientRect().top;
 if(lx!==undefined&&!e.target.closest('.cb-ph,.cb-leg')){const a={x:lx,y:ly},b={x,y},sp=Math.hypot(x-lx,y-ly);
  if(sp>1&&sp<400)runs.forEach(({i,P})=>{for(let j=1;j<P.length;j++){const p=P[j-1],q=P[j];if(Math.min(p.y,q.y)>Math.max(y,ly)+2||Math.max(p.y,q.y)<Math.min(y,ly)-2)continue;if(cross(a,b,p,q)){pluck(i,Math.min(15,4+sp*.25),x,y);Music.bow(i,.34,(x/W-.5)*.6);break;}}});}
 lx=x;ly=y;},{passive:true});ab.addEventListener('pointerleave',()=>{lx=undefined;});
const relay=()=>{if(!ab.clientWidth)return;rebuild();kick();};
new ResizeObserver(relay).observe(ab);addEventListener('resize',relay);document.fonts.ready.then(relay);photos.forEach(o=>$('img',o.im).addEventListener('load',relay));
function visit(){const v=!view.hidden;if(v===shown)return false;shown=v;if(v){last=performance.now();relay();}else{cancelAnimationFrame(raf);raf=0;swells=[];due=[];lx=undefined;}return true;}
return{kick,pluck,swell,visit,stir,light(is){TH.classList.toggle('some',!!is);line.forEach((l,i)=>l.classList.toggle('up',!!is&&is.includes(i)));},get shown(){return shown;},get runs(){return runs;}};})();
const still=f=>{const b=f._s.box(f),i=$('.cb-in',f),o=f._o;return{l:b.l,r:b.r,t:b.t,b:b.t+i.offsetHeight,w:b.w,h:i.offsetHeight,o};}; // the photograph on Experience, with the pull of the hand
// what is being followed on About: the threads, their photographs and the words tied to them
function light(ks){const on=!!ks;if(on)ab.dataset.on=ks.join(' ');else delete ab.dataset.on;A.light(ks&&ks.map(k=>KEYS.indexOf(k)));
 $$('[data-tie]',ab).forEach(e=>e.classList.toggle('lit',!on||e.dataset.tie.split(' ').some(k=>ks.includes(k))));$$('.cb-tie',ab).forEach(e=>e.classList.toggle('lit',!on||ks.includes(e.dataset.t)));
 photos.forEach(o=>{const up=on&&!!group&&group===o;o.im.setAttribute('aria-pressed',up);});}
// the small list of interests shows between the opening staff and the last photographs
let legY=0;const legend=()=>{if(view.hidden)return;const t=lanes[4].getBoundingClientRect().bottom,b=$('.b9',ab).getBoundingClientRect().top,h=innerHeight,on=(t<$('#bar').offsetHeight+30&&b>h*.55)||leg.classList.contains('has')&&!leg.classList.contains('rest')&&b>h*.55;leg.classList.toggle('here',on);
 if(Math.abs(scrollY-legY)>260)leg.classList.add('rest');if(!on)fold();};
const tog=$('.cb-tog',leg),fold=o=>{leg.classList.toggle('open',!!o);tog.setAttribute('aria-expanded',!!o);};
tog.addEventListener('click',()=>{const o=!leg.classList.contains('open');fold(o);if(o){leg.classList.remove('rest');legY=scrollY;}});
$('.cb-ways',leg).addEventListener('click',()=>{if(tog.offsetWidth){fold();tog.focus({preventScroll:true});}});
document.addEventListener('click',e=>{if(!e.target.closest('.cb-leg'))fold();});
addEventListener('scroll',legend,{passive:true});addEventListener('resize',legend);addEventListener('keydown',e=>{if(e.key!=='Escape'||view.hidden)return;if(leg.classList.contains('open')){fold();tog.focus();}else if(ab.dataset.on)choose(null);});

// ----- following one interest -----
const roles=$$('.cx-r[data-r]',exp).map(l=>({id:l.dataset.r,th:l.dataset.tie.split(' '),n:({grad:'Pace Esports now',president:'Pace Esports as President',content:'Pace Esports creative'})[l.dataset.r]||l.dataset.short}));
const FROM={perform:['Piano and violin, ballet, cheer and a graduation speech','piano'],play:['Streaming games, then competing in them','rank'],make:['Editing video since 2012','stream'],lead:['Concertmaster, then the podium at graduation','speech'],measure:['Digital marketing, then business analytics']};
function choose(k,quiet){chosen=k;group=null;[ab,xb].forEach(p=>{if(k)p.dataset.on=k;else delete p.dataset.on;
  $$('[data-tie]',p).forEach(e=>e.classList.toggle('lit',!k||e.dataset.tie.split(' ').includes(k)));$$('.cb-tie',p).forEach(e=>e.classList.toggle('lit',!k||e.dataset.t===k));
  $$('.cb-sel button,.cb-lane,.cb-ways button',p).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===k));$('.cb-out',p).scrollLeft=0;});
 light(k?[k]:null);leg.classList.toggle('has',!!k);leg.classList.remove('rest');legY=scrollY;
 $('.cb-out',ab).innerHTML=k?'<span>Used at '+roles.filter(r=>r.th.includes(k)).map(r=>`<a href="#experience-${r.id}">${r.n}</a>`).join(', ')+'</span>':'Pick one to see where it went.';
 const im=k&&FROM[k][1]&&$(`[data-c=${FROM[k][1]}] img`,ab);$('.cb-out',xb).innerHTML=k?(im?`<img src="${im.getAttribute('src').replace(/(-800|-s)?\.webp$/,FROM[k][1]==='stream'?'-800.webp':'-s.webp')}" width="${im.getAttribute('width')}" height="${im.getAttribute('height')}" alt="">`:'')+`<span>${FROM[k][0]}. <a href="#about">See it in About</a></span>`:'Pick one to see where it was used.';
 X.swell();
 if(k&&!quiet&&!calm()){const i=KEYS.indexOf(k);if(X.shown){const top=scrollY+hh(),rail=X.run('r'+i),id=rail&&rail.P[0].y<scrollY+innerHeight*.75?'r'+i:'s'+i,q=X.run(id);if(q){const p=q.P.find(p=>p.y>=top)||q.P[0];X.swell(id,p.s);}}if(A.shown)A.swell([i]);}
 if(!quiet)Music.play(k);A.kick();X.kick();}
const hh=()=>$('#bar').offsetHeight;
[ab,xb].forEach(p=>p.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){const k=b.dataset.t;choose(chosen===k&&!b.classList.contains('cb-tie')?null:k);}}));

// ----- photographs lie on the threads: they lean to the hand, the threads give with them, and a press follows their interests -----
photos.forEach(o=>{const {f,im}=o;let g=null,moved=false;
 const lean=(x,y,r)=>{o.hx=x;o.hy=y;o.hr=r;o.still=false;A.kick();};
 im.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType!=='mouse'||e.button||calm())return;g={x:e.clientX,y:e.clientY};im.setPointerCapture(e.pointerId);});
 im.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||calm())return;if(!g){const r=im.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;lean(x*12,y*9,x*.9);return;}
  const dx=e.clientX-g.x,dy=e.clientY-g.y,l=Math.hypot(dx,dy)||1;if(!moved&&l<6)return;moved=true;o.held=true;f.classList.add('drag');const m=58*(1-Math.exp(-l/90));lean(dx/l*m,dy/l*m,dx/l*m*.025);});
 f.addEventListener('pointerleave',()=>{if(!g)lean(0,0,0);});
 const end=()=>{if(!g)return;g=null;o.held=false;f.classList.remove('drag');lean(0,0,0);if(moved){o.on.forEach((t,i)=>setTimeout(()=>A.pluck(t,5,(o.box.l+o.box.r)/2,o.box.b),i*90));Music.bow(o.on[0],.4);}};
 im.addEventListener('pointerup',end);im.addEventListener('pointercancel',end);
 im.addEventListener('click',()=>{if(moved){moved=false;return;}if(group===o){choose(null);return;}const ks=o.on.map(i=>KEYS[i]);
  if(ks.length===1){choose(ks[0]);group=o;light(ks);return;}
  choose(null,true);group=o;light(ks);A.swell(o.on);Music.play(null);ks.forEach((k,i)=>setTimeout(()=>{if(group===o)Music.play(k);},i*420));});}); // several interests come in one after another, in the same harmony
// the photograph at the top of Experience: pull it and its five lines follow
function hang(f,S,tap){const im=$('.cb-im',f),inn=$('.cb-in',f),ties=f.dataset.tie.split(' ').map(k=>KEYS.indexOf(k));let g=null,moved=false,id=0;f._f=true;f._s=S;f._o={x:0,y:0};
 const put=()=>{f.style.transform=f._o.x||f._o.y?`translate(${f._o.x.toFixed(1)}px,${f._o.y.toFixed(1)}px)`:'';S.rebuild();S.kick();};
 const swing=()=>{let vx=0,vy=0;const step=()=>{const o=f._o;vx=(vx-o.x*.09)*.86;vy=(vy-o.y*.09)*.86;o.x+=vx;o.y+=vy;if(Math.abs(o.x)+Math.abs(o.y)+Math.abs(vx)+Math.abs(vy)<.3){o.x=o.y=0;put();return;}put();id=requestAnimationFrame(step);};step();};
 im.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType!=='mouse'||e.button||calm())return;cancelAnimationFrame(id);g={x:e.clientX,y:e.clientY};im.setPointerCapture(e.pointerId);});
 im.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||calm())return;if(!g){const r=f.getBoundingClientRect();inn.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*9+'deg');inn.style.setProperty('--rx',(.5-(e.clientY-r.top)/inn.offsetHeight)*6+'deg');return;}
  const dx=e.clientX-g.x,dy=e.clientY-g.y,l=Math.hypot(dx,dy)||1;if(!moved&&l<6)return;moved=true;f.classList.add('drag');inn.style.setProperty('--ry','0deg');inn.style.setProperty('--rx','0deg');const m=170*(1-Math.exp(-l/170));f._o={x:dx/l*m,y:dy/l*m};put();});
 f.addEventListener('pointerleave',()=>{if(!g){inn.style.setProperty('--ry','0deg');inn.style.setProperty('--rx','0deg');}});
 const end=()=>{if(!g)return;g=null;f.classList.remove('drag');if(moved){ties.forEach((t,i)=>setTimeout(()=>S.pluck(t,12),i*70));Music.bow(ties[0],.4);swing();}};
 im.addEventListener('pointerup',end);im.addEventListener('pointercancel',end);
 im.addEventListener('click',()=>{if(moved){moved=false;return;}tap(ties);});}

// ----- experience: the five strings over time, then beside every role -----
const M0=-3,M1=53.5,TOP=78,staff=$('.cx-staff',xb),knots=$$('.cx-k',xb),list=$('.cx-rows',xb),lead=$('.cb-ph',xb),said=$('.cx-now',xb),line=$('.cx-line',xb); // months count from January 2023
const row=id=>$('#r-'+id,xb),knot=id=>knots.find(k=>k.dataset.r===id);
// a date is the stretch over which a role comes in or goes out: most of a month if the month is known, the whole year if only the year is
const today=new Date(),edge=(s,end)=>{const [y,m]=s==='now'?[today.getFullYear(),today.getMonth()+1]:s.split('-').map(Number),n=(y-2023)*12+(m||1)-1;return m?end?[n+.69,n+1.4]:[n,n+.71]:[n,n+12];};
knots.forEach(k=>{const d=k.dataset;k._in=edge(d.from);k._out=edge(d.to,1);k._yr=!d.from.includes('-');k._at=k._in[0]+(k._yr?6:0);});
knots.forEach(k=>{const to=knot(k.dataset.into);if(to)k._out=to._in;}); // one goes out exactly as the other comes in, so the lines run on level
knots.sort((a,b)=>a._at-b._at);
let sg=46,xOf=()=>0;
function lay(W){const m=W<=760,pad=parseFloat(getComputedStyle(line).paddingLeft)+line.getBoundingClientRect().left;sg=m?34:46;xOf=v=>pad+(v-M0)/(M1-M0)*(W-2*pad);let px=-99;
 knots.forEach(k=>{const x=Math.max(xOf(Math.max(k._at,M0+(m?0:.3))),px+(m?11.5:22)),is=$$('i',k).map(i=>+i.dataset.i),a=Math.min(...is),b=Math.max(...is),d=m?10:14;px=k._x=x;
  k.style.cssText=`left:${x}px;top:${TOP+a*sg-d/2-5}px;height:${(b-a)*sg+d+10}px`;$$('i',k).forEach(i=>{i.style.top=(+i.dataset.i-a)*sg+5+'px';});});
 $$('.cx-yr span',xb).forEach(y=>{y.style.left=xOf(+y.dataset.y)+'px';});
 // one arc joins the three Pace Esports roles, and one below the lines leads from FireFly into Lux
 const p=['content','president','grad'].map(knot),y=k=>parseFloat(k.style.top)-4,arc=(a,b)=>`M${a._x} ${y(a)}C${a._x+(b._x-a._x)*.2} ${TOP-46},${b._x-(b._x-a._x)*.2} ${TOP-46},${b._x} ${y(b)}`;
 const low=TOP+4*sg,foot=k=>parseFloat(k.style.top)+parseFloat(k.style.height)+4,name=k=>row(k.dataset.r).dataset.short.replace(' Esports',''),
  under=knots.filter(k=>knot(k.dataset.into)).map(a=>{const b=knot(a.dataset.into),w=(b._x-a._x)*.2;return `<path d="M${a._x} ${foot(a)}C${a._x+w} ${low+46},${b._x-w} ${low+46},${b._x} ${foot(b)}"/><text x="${(a._x+b._x)/2}" y="${low+50}" text-anchor="middle">${name(a)} into ${name(b)}</text>`;}).join(''),
  // where only the year is known, a hairline over that year goes with the mark
  years=knots.filter(k=>k._yr&&k._in[0]>=M0).map(k=>$$('i',k).map(i=>`<rect x="${xOf(k._in[0])}" y="${TOP+i.dataset.i*sg-1}" width="${xOf(k._in[1])-xOf(k._in[0])}" height="2" opacity=".8" fill="url(#cx-yf)"/>`).join('')).join('');
 $('svg',staff).innerHTML=`<linearGradient id="cx-yf"><stop stop-color="#F3F5F4" stop-opacity="0"/><stop offset=".3" stop-color="#F3F5F4"/><stop offset=".7" stop-color="#F3F5F4"/><stop offset="1" stop-color="#F3F5F4" stop-opacity="0"/></linearGradient>${years}<path d="${arc(p[0],p[1])}${arc(p[1],p[2])}"/><text x="${(p[0]._x+p[1]._x)/2}" y="${TOP-52}" text-anchor="middle">Pace Esports</text>${under}`;}
const ramp=(v,[a,b])=>clamp((v-a)/(b-a),0,1),load=(k,v)=>knots.reduce((n,b)=>b.dataset.tie.split(' ').includes(k)?n+Math.min(ramp(v,b._in),1-ramp(v,b._out)):n,0);
const X=Strings(exp,xb,W=>{lay(W);const m=W<=760,F=still(lead),T=X.box(staff),R=X.box(list),out=[],cs=getComputedStyle(list),left=R.l+parseFloat(cs.paddingLeft),g=parseFloat(cs.getPropertyValue('--g')),o=parseFloat(cs.getPropertyValue('--o'));
 KEYS.forEach((k,i)=>{const y=F.b-F.h*.08-(4-i)*(m?16:F.h*.065);out.push({i,id:'e'+i,pts:[{x:-20,y,h:1},{x:F.l+F.w*.5,y,h:1}]});
  const pts=[];for(let j=0;j<=400;j++){const x=-10+(W+20)*j/400,v=M0+(x-xOf(M0))/(xOf(M1)-xOf(M0))*(M1-M0);pts.push({x,y:T.t+TOP+i*sg,w:1.5+load(k,v)*(m?2:3)});}out.push({i,id:'s'+i,pts});
  const x=left+i*g+o;out.push({i,id:'r'+i,pts:[{x,y:R.t-24},{x,y:(R.t+R.b)/2},{x,y:R.b}]});});return out;},'.op,.cb-ph,.cb-pick,.cx-staff');
hang(lead,X,ties=>ties.forEach((t,i)=>setTimeout(()=>{X.pluck(t,18);Music.note(t);},i*110)));
let at=null;
function show(k,sound){if(k===at)return;at=k;knots.forEach(x=>x.classList.toggle('on',x===k));const r=row(k.dataset.r),t=s=>$(s,r).textContent;
 said.innerHTML=`<h2>${t('.cx-who')}</h2><p>${k.dataset.org}. ${t('.cx-when')}.</p><a href="#experience-${k.dataset.r}">View experience</a>`;
 if(sound){const th=k.dataset.tie.split(' ').map(t=>KEYS.indexOf(t));th.forEach((i,n)=>setTimeout(()=>X.pluck(i,9,k._x,X.box(staff).t+TOP+i*sg),n*45));Music.note(th[0]);}}
show(knots.find(k=>k.dataset.r==='coinbase'));
const near=e=>{const x=e.clientX;show(knots.reduce((a,b)=>Math.abs(b._x-x)<Math.abs(a._x-x)?b:a),true);};
staff.addEventListener('pointermove',near);staff.addEventListener('pointerdown',near);
const read=id=>{const r=row(id),h=$('.cx-who',r);scrollTo({top:Math.max(0,r.getBoundingClientRect().top+scrollY-hh()-$('.cb-pick',xb).offsetHeight-22),behavior:calm()?'auto':'smooth'});h.focus({preventScroll:true});};
knots.forEach(k=>{k.addEventListener('focus',()=>show(k,true));k.addEventListener('click',e=>{if(!e.detail)read(k.dataset.r);});}); // from the keyboard a knot opens its role
said.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();read(at.dataset.r);}});
const arrive=()=>{const m=location.hash.match(/^#experience-(\w+)$/);if(m&&row(m[1]))setTimeout(()=>{if(!exp.hidden)read(m[1]);},140);};addEventListener('hashchange',arrive);

// ----- open and close with the page -----
function visit(){const a=A.visit(),x=X.visit();if(!a&&!x)return;hear();if(view.hidden&&exp.hidden)Music.hush();
 if(A.shown)setTimeout(()=>$$('.cb-ph img',ab).forEach(i=>{i.loading='eager';}),1200);}
[view,exp].forEach(v=>new MutationObserver(visit).observe(v,{attributes:true,attributeFilter:['hidden']}));window.Staff={runs:()=>A.runs,sync:visit,color:COLOR};choose(null,true);visit();arrive();
}
