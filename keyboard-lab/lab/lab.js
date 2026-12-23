/*LAB*//* Keyboard laboratory. Any look with any sound.
   site.js keeps every behaviour (navigation, bird key, Press Start, focus, sound switch).
   Here the voices of the keys are replaced, in two separate layers: the switch, and the melody. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)');
const LOOKS=[['mx','Moonstone × Porcelain','Cream, navy and muted teal with a pearl depth. The colour moves under the surface, not on top of it.'],
 ['mo','Mother of Pearl','Shell-coloured bands and a thin blue-green film that changes with the curve of each key.'],
 ['wj','White Jade','Polished ivory and jade with soft, uneven clouding, so no two keys match exactly.'],
 ['sp','Smoky Pearl','A slim dark metal case, smoked translucent keys and white name keys that hold the light.'],
 ['fj','Frosted Jelly','Milky translucent blocks. The light is spread through the key, and it gives a little when you press.'],
 ['mp','Mochi Porcelain','Porcelain’s colours in a soft satin skin with a gentle squash.'],
 ['mm','Milk Mochi','The softest one: milky white, pillowy, almost no shine.'],
 ['nm','Moon Mochi','Cloudy white name keys in smoky midnight blue, with a faint pearl sheen.'],
 ['wa','Warabi Mochi','Clear-edged, cloudy-centred jelly with a few trapped bubbles, like warabi mochi.'],
 ['tm','Matcha Mochi','Creamy ivory with muted jade and teal.'],
 ['','Current',''],['a','Midnight Jelly',''],['b','Moonstone',''],['c','Liquid Glass',''],['d','Porcelain','']];
const SOUNDS=[['creamy','Creamy','Smooth and rounded. The stop is soft and there’s no edge to it.'],
 ['thock','Deep thock','Low and heavy, with the case doing most of the talking.'],
 ['marbly','Marbly','Round and bright, like glass marbles touching. The most lively.'],
 ['poppy','Soft poppy','Very short. A quick pop, then nothing.'],
 ['muted','Muted creamy ASMR','Quiet top end, a felted stop and a little of the slide.'],
 ['jelly','Jelly thock','A slow, cushioned landing with a second soft touch after it.'],
 ['porcelain','Porcelain','A firm low knock with a small ceramic ring on top.'],
 ['gravastar','GravaStar-inspired','Creamy with a little clack, and a hollower space bar.'],
 ['old','Earlier sounds','The synthesized sounds from the last round, one for each look.']];
const HOW=[['blend','Blend'],['rec','Recorded'],['model','Modelled']];
const VOICES=[['keys','Soft piano'],['low','Low strings'],['high','High and glassy'],['duet','Piano and strings']];
const SOFT=['mp','mm','wa','nm','tm'],GEN3=LOOKS.slice(0,10).map(l=>l[0]);
const saved=(()=>{try{return JSON.parse(localStorage.getItem('jd-lab3')||'{}');}catch(_){return{};}})();
const S=Object.assign({sound:'creamy',how:'blend',keys:80,mel:55,melody:true,voice:'keys',a:'creamy',b:'thock'},saved);
const keep=()=>{try{localStorage.setItem('jd-lab3',JSON.stringify(S));}catch(_){}};
let v=root.dataset.kb||'';

/* ----- layer one: the switch ----- */
const base=new URL('lab/',document.baseURI).href,sheets={};let IDX=null,mech=null,out=null,type=null;
const meta=Promise.all(['clips','typing'].map(n=>fetch(base+'snd/'+n+'.json').then(r=>r.json()))).then(([c,t])=>{
 const at={};let k=0;c.order.forEach(([s,u,n])=>{at[s+u]=[k,n];k+=n;});IDX={at,pos:c.pos};type=t;}).catch(()=>say('The sounds couldn’t load. Check your connection and reload.'));
const name=(s=S.sound,h=S.how)=>s+'-'+h;
async function load(id){if(id.startsWith('old')||!ac)return;if(!sheets[id])sheets[id]=meta.then(()=>fetch(base+'snd/'+id+'.wav')).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>sheets[id].buf=b).catch(()=>{delete sheets[id];say('That sound couldn’t load. Try it again.');});return sheets[id];}
const sizeOf=k=>{const c=k&&k.dataset.code||'';return c==='Space'?'space':c.startsWith('Shift')?'shift':c==='Backspace'?'back':k&&k===enter?'enter':'key';};
const nth=new Map(),lastClip={};keys.forEach((k,i)=>nth.set(k,(i*37%100)/100));
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.155;
let live=new Set();
// each key has its own fixed pitch; each press differs from the last by a hair
function strike(k,up,g,when,src){if(!soundOn||!ac||!mech)return null;const sh=sheets[src||name()],buf=sh&&sh.buf;if(!buf||!IDX)return null;
 const tag=sizeOf(k)+(up?1:0),[a,n]=IDX.at[tag];let j=Math.floor(Math.random()*n);if(j===lastClip[tag])j=(j+1)%n;lastClip[tag]=j;
 const [o,d]=IDX.pos[src||name()][a+j],s=ac.createBufferSource(),q=ac.createGain();s.buffer=buf;s.playbackRate.value=(.978+(nth.get(k)||.5)*.044)*(1+gauss()*.004);q.gain.value=g*(1+gauss()*.025);
 let n2=s.connect(q);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=k?panOf(k)*.7:0;n2=n2.connect(p);}n2.connect(mech);s.start(when||ac.currentTime+.006,o,d);live.add(s);s.onended=()=>live.delete(s);return s;}
const oldPlay=play;
play=function(kind,gain,pan,delay,soft){if(S.sound==='old')return oldPlay(kind,gain,pan,delay,soft);const big=kind.startsWith('stab');strike(big?enter:null,kind.endsWith('Up'),Math.min(1,gain*1.1),ac&&ac.currentTime+Math.min(delay||0,.02));};
const note=(k,g,d)=>{if(k.note&&S.melody)hum(k.note,g,panOf(k),d);};
sDown=(k,g)=>{S.sound==='old'?oldPlay(big(k)?'stab':'press',g||.85,panOf(k),.045,false):strike(k,false,(g||.85)/.85);note(k,.62,.012);};
sUp=(k,g)=>{S.sound==='old'?oldPlay(big(k)?'stabUp':'pressUp',g||.38,panOf(k),.07,false):strike(k,true,Math.min(1,(g||.38)/.36));};
// resting the cursor on a key only takes up the first part of its travel, so it's a much quieter touch
sHover=k=>{S.sound==='old'?oldPlay(big(k)?'stab':'press',.34,panOf(k),.065,true):strike(k,true,.34);note(k,.24,.03);};
sHoverUp=k=>{S.sound==='old'?oldPlay(big(k)?'stabUp':'pressUp',.18,panOf(k),.06,true):strike(k,true,.2);};

/* earlier synthesized voices, kept for comparison */
function thock(kind,seed,m){
 const sr=ac.sampleRate,r=rng(seed),up=kind.endsWith('Up'),lg=kind.startsWith('stab'),n=Math.floor(sr*(m==='b'?.42:m==='c'?.34:.24)),b=ac.createBuffer(1,n,sr),d=b.getChannelData(0);
 const j=1+(r()-.5)*.1,q=lg?.78:1,T=6.28318;let ph=0,ph2=0,lp=0,lp2=0;
 for(let i=0;i<n;i++){const t=i/sr,nz=r()*2-1,on=Math.min(1,t/.0012);let x=0;
  if(m==='a'){ // gel: a body that sags in pitch, with a soft wet edge
   const f=(up?210:92+88*Math.exp(-t/.028))*j*q;ph+=T*f/sr;x=(up?.3:1)*on*Math.sin(ph)*Math.exp(-t/(up?.03:lg?.085:.062));
   const g=(up?520:240+260*Math.exp(-t/.016))*j;ph2+=T*g/sr;x+=(up?.3:.34)*on*Math.sin(ph2)*(1+.35*Math.sin(T*31*t))*Math.exp(-t/.034);
   lp+=(nz-lp)*.10;x+=.9*lp*Math.exp(-t/(up?.007:.013));}
  else if(m==='b'){ // stone: hardly any click, a rounded low note and a faint ring
   x=(up?.25:.9)*on*Math.sin(T*158*j*q*t)*Math.exp(-t/.07);
   x+=(up?.16:.2)*Math.min(1,t/.004)*(Math.sin(T*511*j*t)*Math.exp(-t/.11)+.45*Math.sin(T*1187*j*t)*Math.exp(-t/.075)+.2*Math.sin(T*1931*j*t)*Math.exp(-t/.05));
   lp+=(nz-lp)*.16;x+=.4*lp*Math.exp(-t/.004);}
  else if(m==='c'){ // glass: the mechanical thock first, then a droplet and thin partials
   x=(up?.2:.8)*on*Math.sin(T*182*j*q*t)*Math.exp(-t/.034)+(up?.3:.42)*Math.sin(T*790*j*t)*Math.exp(-t/.013);
   const s=t-.010;if(s>0){const f=(620+760*(1-Math.exp(-s/.022)))*j*(up?1.25:1);ph+=T*f/sr;x+=(up?.16:.26)*Math.min(1,s/.004)*Math.sin(ph)*Math.exp(-s/.036);}
   x+=(up?.05:.075)*Math.min(1,t/.002)*(Math.sin(T*2210*j*t)*Math.exp(-t/.1)+.5*Math.sin(T*3472*j*t)*Math.exp(-t/.06));
   lp+=(nz-lp)*.4;x+=.32*lp*Math.exp(-t/.0014);}
  else{ // porcelain on a cushion: low, round and quickly damped
   x=(up?.25:1)*on*Math.sin(T*112*j*q*t)*Math.exp(-t/(lg?.07:.05))+(up?.32:.42)*on*Math.sin(T*286*j*t)*Math.exp(-t/.022)+(up?.2:.2)*Math.sin(T*640*j*t)*Math.exp(-t/.011);
   lp+=(nz-lp)*.22;x+=.6*lp*Math.exp(-t/.0032);}
  d[i]=x;}
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(d[i]));const fd=Math.floor(sr*.012);for(let i=0;i<n;i++)d[i]=d[i]/(pk||1)*(i>n-fd?(n-i)/fd:1);
 return b;}

const banks={};
function useBank(){if(!ac||!bank)return;if(!banks[''])banks['']=bank;const m='abcd'.includes(v)&&v?v:'';
 if(m&&!banks[m]){let s=40+m.charCodeAt(0);const mk=(k,c)=>Array.from({length:c},()=>thock(k,s+=101,m));banks[m]={press:mk('press',7),pressUp:mk('pressUp',5),stab:mk('stab',3),stabUp:mk('stabUp',3)};}bank=banks[m];}

/* ----- layer two: the melody. Same thirteen notes, four ways of playing them ----- */
let hall=null;
function room(){if(hall)return hall;const sr=ac.sampleRate,n=Math.floor(sr*1.3),b=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c),r=rng(91+c);let l=0;for(let i=0;i<n;i++){l+=((r()*2-1)-l)*.3;d[i]=l*Math.pow(1-i/n,3.4);}}
 const cv=ac.createConvolver();cv.buffer=b;hall=ac.createGain();const w=ac.createGain();w.gain.value=.42;hall.connect(cv).connect(w).connect(tone);return hall;}
// the two quiet voices under each letter: F minor, through C major, resolving to F major on the last key
const UNDER=[[174.61,261.63],[174.61,261.63],[207.65,311.13],[207.65,261.63],[174.61,207.65],[138.59,174.61],[116.54,174.61],[130.81,196],[164.81,196],[130.81,196],[116.54,174.61],[130.81,164.81],[174.61,220]];
const PIANO={p:[[1,.62,-2],[1,.34,3],[2,.20,1],[3,.085,3],[4,.035,5],[.5,.16,0]],a:.010,s:.42,r:1.7,lp:5,u:.17,w:.22,g:1,o:1};
const BOW={p:[[1,.5,-5],[1,.5,5],[2,.26,-4],[3,.15,4],[4,.09,-3],[5,.05,2]],a:.085,s:.82,r:1.25,lp:4.2,u:.20,w:.34,g:.62,o:1,vib:1};
const VOX={keys:[PIANO],low:[{...BOW,o:.5,g:.70,u:.34,lp:5.5}],high:[{p:[[1,.7,0],[2.0,.22,2],[3.01,.10,0],[4.2,.03,0]],a:.012,s:.34,r:2.0,lp:7,u:.36,w:.5,g:.5,o:2}],duet:[{...PIANO,g:.82},{...BOW,g:.34,o:.5,u:0,a:.12}]};
hum=function(nt,gain,pan,delay){const f0=+nt;if(!soundOn||!ac||!tone||!S.melody)return;const t=ac.currentTime+(delay||0);
 VOX[S.voice].forEach(X=>{const f=f0*X.o,mix=ac.createGain(),lp=ac.createBiquadFilter(),send=ac.createGain();send.gain.value=X.w;lp.type='lowpass';lp.Q.value=.2;lp.frequency.setValueAtTime(f*X.lp,t);lp.frequency.exponentialRampToValueAtTime(f*2,t+X.r*.7);
  const sing=(f,g,parts,a)=>{const e=ac.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.setTargetAtTime(g*X.s,t+a,.14);e.gain.setTargetAtTime(0,t+a+.2,X.r/4.2);e.connect(mix);let vg=null;const end=t+X.r+.7;
   if(X.vib){const lf=ac.createOscillator();vg=ac.createGain();lf.frequency.value=5.1;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(7,t+.5);lf.connect(vg);lf.start(t);lf.stop(end);}
   parts.forEach(([m,l,c])=>{const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f*m;o.detune.value=c;if(vg)vg.connect(o.detune);q.gain.value=l;o.connect(q).connect(e);o.start(t);o.stop(end);});};
  sing(f,gain*X.g,X.p,X.a);if(X.u)(UNDER[nt.i]||[]).forEach((h,i)=>sing(h,gain*X.u*(i?1:1.2),[[1,.9,i?3:-3],[2,.12,0]],X.a+.05));
  let n=mix.connect(lp);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan||0;n=n.connect(p);}n.connect(tone);n.connect(send).connect(room());});};
nameKeys.forEach((k,i)=>{k.note=Object.assign(new Number(TUNE[i]),{i});});

const curve=x=>Math.pow(x/100,1.6);
function levels(){if(!ac)return;const t=ac.currentTime;if(mech)mech.gain.setTargetAtTime(curve(S.keys)*2.3,t,.015);if(bus)bus.gain.setTargetAtTime(curve(S.keys)*.72,t,.015);if(tone)tone.gain.setTargetAtTime(S.melody?curve(S.mel)*.36:0,t,.02);}
const wake=initAudio;initAudio=function(){const ok=wake();if(ok){if(!mech){mech=ac.createGain();const c=ac.createDynamicsCompressor();c.threshold.value=-4;c.knee.value=4;c.ratio.value=12;c.attack.value=.001;c.release.value=.06;out=c;mech.connect(c).connect(ac.destination);}useBank();levels();load(name());}return ok;};
const ready=async()=>{if(!soundOn){soundOn=true;setSound(true);}await load(name());};

/* ----- the board ----- */
keys.forEach(k=>{const c=$c(k),x=parseFloat(k.style.getPropertyValue('--x'));for(const n of['lh','l0']){const s=document.createElement('span');s.className=n;c.prepend(s);}if(k.classList.contains('w1'))k.classList.add(x<5.2?'at-l':x>9.8?'at-r':'at-c');});
function $c(k){return k.querySelector('.cap');}
$$('.k').forEach(k=>{if(k.matches('.k-n,.k-a,.k-m.w1')){const c=$c(k);for(let i=0;i<4;i++){const s=document.createElement('span');s.className='rp';s.style.backgroundPosition=`calc(var(--r${i+1}x)*var(--u)*-1) calc(var(--r${i+1}y)*var(--u)*-1)`;c.prepend(s);}}});
function ripple(k){const L=[...k.querySelectorAll('.rp')].reverse(),D=[0,95,200,330],W=[190,235,290,420];L.forEach((s,i)=>{s.getAnimations().forEach(a=>a.cancel());s.animate([{opacity:0},{opacity:1,offset:.42},{opacity:0}],{duration:W[i],delay:D[i],easing:'ease-in-out'});});}
const boxOf=k=>{const g=n=>parseFloat(k.style.getPropertyValue('--'+(body.classList.contains('m')?'m':'')+n));return{x:g('x')+g('w')/2,y:g('y')+g('h')/2,w:g('w'),h:g('h')};};
// a soft key swells into the gap, so the ones beside it are nudged and lean back
function nudge(k){const a=boxOf(k),m0=body.classList.contains('m'),u=parseFloat(root.style.getPropertyValue('--u'))*.017;keys.forEach(o=>{if(o===k||m0&&!o.classList.contains('mob'))return;const b=boxOf(o),dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>(a.w+b.w)/2+.1||Math.abs(dy)>(a.h+b.h)/2+.1)return;
 const m=Math.hypot(dx,dy)||1;o.querySelector('.jk').animate([{transform:'none'},{transform:`translate(${(dx/m*u).toFixed(2)}px,${(dy/m*u*.7).toFixed(2)}px)`,offset:.26},{transform:'none'}],{duration:340,easing:'cubic-bezier(.3,.7,.3,1)'});});}
new MutationObserver(L=>L.forEach(m=>{const d=m.target.classList.contains('down');if(!d||/\bdown\b/.test(m.oldValue||'')||still.matches)return;if(v==='c')ripple(m.target);if(SOFT.includes(v))nudge(m.target);})).observe(plate,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});

// letters the board spends on your name still press the key in the same physical place
const ROWS=[['1234567890-=',1],['QWERTYUIOP',1.5],['ASDFGHJKL;\'',1.75],['ZXCVBNM,./',2.25]],PUN={Period:'.',Comma:',',Quote:"'",Semicolon:';',Slash:'/',Minus:'-',Equal:'='};
function place(code){const c=PUN[code]||code.slice(-1);for(let r=0;r<4;r++){const i=ROWS[r][0].indexOf(c);if(i>=0)return[ROWS[r][1]+i+.5,r+.5,c];}return null;}
function keyFor(code){const m=body.classList.contains('m');if(byCode[code]&&(!m||byCode[code].classList.contains('mob')))return byCode[code];if(code==='Enter')return enter;
 const p=place(code)||[code==='Backspace'?13:.5,code==='Backspace'?.5:3.5,''],same=(byCh[p[2]]||[]);let best=null,bd=1e9;
 for(const k of same.length?same:keys){if(!k.matches('.k-a,.k-n')||m&&!k.classList.contains('mob'))continue;const b=boxOf(k),d=Math.hypot(b.x-p[0]*(m?7/12.5:1),b.y-p[1]*(m?.75:1));if(d<bd){bd=d;best=k;}}
 return byKey[p[2].toLowerCase()]&&!m?byKey[p[2].toLowerCase()]:best;}
const heldKeys={};
addEventListener('keydown',e=>{if(mode!=='arrival'||e.metaKey||e.ctrlKey||e.altKey||e.repeat||!free())return;if(e.code==='Space')e.preventDefault();if(e.key==='Enter'||targets(e).length||!place(e.code||''))return;const k=keyFor(e.code);if(!k)return;heldKeys[e.code]=k;k.classList.add('down');S.sound==='old'?oldPlay('press',.8,panOf(k),.045,false):strike(k,false,.94);});
addEventListener('keyup',e=>{const k=heldKeys[e.code];if(!k)return;delete heldKeys[e.code];k.classList.remove('down');sUp(k,.34);});

/* ----- demonstrations: sound is scheduled ahead on the audio clock, the keys follow it ----- */
let run=null;
function stop(){if(!run)return;clearInterval(run.t);run.v.forEach(clearTimeout);live.forEach(s=>{try{s.stop();}catch(_){}});live.clear();keys.forEach(k=>k.classList.remove('down'));const r=run;run=null;paint();if(r.done)r.done();}
async function demo(id,opt={}){stop();if(mode!=='arrival')return;await ready();await meta;if(!type)return;const D=type[id],Q=[];D.e.forEach(([d,u,c,g])=>{const k=keyFor(c);if(k){Q.push([d,k,0,g]);Q.push([u,k,1,g]);}});Q.sort((a,b)=>a[0]-b[0]);
 const t0=ac.currentTime+.12;let i=0;const me=run={id,v:[],ab:opt.ab};paint();
 const tick=()=>{if(run!==me)return;const now=ac.currentTime;while(i<Q.length&&t0+Q[i][0]<now+.16){const [d,k,up,g]=Q[i++],w=Math.max(now,t0+d);
   if(S.sound==='old')me.v.push(setTimeout(()=>oldPlay((big(k)?'stab':'press')+(up?'Up':''),up?.34:.8*g,panOf(k),0,false),(w-now)*1000));else strike(k,!!up,g*(opt.g||1),w-.004);
   me.v.push(setTimeout(()=>k.classList.toggle('down',!up),Math.max(0,(w-now)*1000-18)));}
  if(now>t0+D.d){if(opt.loop){i=0;clearInterval(me.t);run=null;demo(id,opt);}else stop();}};
 me.t=setInterval(tick,40);tick();return new Promise(r=>{me.done=r;});}
async function playName(){stop();if(mode!=='arrival')return;await ready();
 // seven letters as one phrase, a small breath, then six that settle on the last key
 const at=[0,178,352,520,692,868,1050, 1420,1592,1756,1930,2112,2330],me=run={id:'name',v:[]};paint();
 nameKeys.forEach((k,i)=>{me.v.push(setTimeout(()=>{k.classList.add('down');sDown(k,.74);},at[i]));me.v.push(setTimeout(()=>{k.classList.remove('down');sUp(k,.26);},at[i]+(i===6||i===12?230:150)));});
 me.v.push(setTimeout(stop,at[12]+700));}

/* ----- panel ----- */
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstElementChild;};
const look=([id,l],i)=>`<label class="pick look"><input type="radio" name="kb" value="${id}"${id===v?' checked':''}><span><i style="--i:${i}"></i>${l}</span></label>`;
const opts=(L,s)=>L.map(([a,b])=>`<option value="${a}"${a===s?' selected':''}>${b}</option>`).join('');
const seg=(n,L,s)=>`<div class="seg">${L.map(([a,b])=>`<label class="pick"><input type="radio" name="${n}" value="${a}"${a===s?' checked':''}><span>${b}</span></label>`).join('')}</div>`;
const pan=el(`<aside class="lab" aria-label="Keyboard laboratory"><div class="hd"><h2>Keyboard lab</h2><button type="button" data-do="hide">Hide</button></div>
<section class="listen"><h3>Listen</h3><div class="g"><button type="button" data-demo="slow">Slow typing</button><button type="button" data-demo="natural">Natural typing</button><button type="button" data-demo="fast">Fast typing</button><button type="button" data-demo="name">Play my name</button><button type="button" class="wide" data-demo="asmr">Keyboard ASMR, 55 seconds, no music</button></div><p id="lab-say" role="status">Or click the keys and type on your own keyboard.</p></section>
<fieldset class="tabs"><legend class="sr">Show</legend>${seg('tab',[['look','Looks'],['sound','Sounds']],S.tab||'look')}</fieldset>
<div data-tab="sound"><section><h3>Key sound</h3><fieldset><legend class="sr">Key sound</legend><div class="g">${SOUNDS.map(([a,b])=>`<label class="pick"><input type="radio" name="snd" value="${a}"${a===S.sound?' checked':''}><span>${b}</span></label>`).join('')}</div></fieldset><p id="lab-snd"></p>
<fieldset id="lab-how"><legend>Made from</legend>${seg('how',HOW,S.how)}</fieldset></section>
<section><h3>Compare two sounds</h3><div class="ab"><label><span class="sr">Sound A</span><select data-ab="a">${opts(SOUNDS.slice(0,8),S.a)}</select></label><label><span class="sr">Sound B</span><select data-ab="b">${opts(SOUNDS.slice(0,8),S.b)}</select></label><button type="button" data-hear="a">Hear A</button><button type="button" data-hear="b">Hear B</button></div><p>The typing keeps going while you switch between A and B.</p></section>
<section><h3>Levels</h3><div class="row"><label for="lv-k">Keys</label><input type="range" id="lv-k" min="0" max="100" value="${S.keys}"><output for="lv-k"></output></div><div class="row"><label for="lv-m">Melody</label><input type="range" id="lv-m" min="0" max="100" value="${S.mel}"><output for="lv-m"></output></div>
<div class="g"><button type="button" data-do="melody"></button><label><span class="sr">Melody played by</span><select id="lab-voice">${opts(VOICES,S.voice)}</select></label></div></section><section><h3>Listen with headphones</h3><div class="g"><button type="button" class="wide" data-do="save"></button></div></section>
</div><div data-tab="look"><section><fieldset><legend>Pearl, stone and jelly</legend><div class="g looks">${LOOKS.slice(0,5).map(look).join('')}</div></fieldset><button type="button" class="wide up" data-do="close">See the new materials up close</button><fieldset><legend>Mochi</legend><div class="g looks">${LOOKS.slice(5,10).map((l,i)=>look(l,i+5)).join('')}</div></fieldset><fieldset><legend>Earlier keyboards</legend><div class="g looks">${LOOKS.slice(10).map((l,i)=>look(l,i+10)).join('')}</div></fieldset></section></div></aside>`);
const opener=el('<button type="button" class="lab-open">Open the keyboard lab</button>');document.body.append(pan,opener);
const q=s=>pan.querySelector(s);function say(t){const e=document.getElementById('lab-say');if(e)e.textContent=t;}
const label=id=>SOUNDS.find(s=>s[0]===id)[1];
function paint(){pan.querySelectorAll('[data-demo]').forEach(b=>{const on=!!run&&run.id===b.dataset.demo&&!run.ab;b.setAttribute('aria-pressed',on);if(!b.dataset.t)b.dataset.t=b.textContent;b.textContent=on?'Stop':b.dataset.t;});
 pan.querySelectorAll('[data-hear]').forEach(b=>{const x=b.dataset.hear,on=!!run&&run.ab===x;b.setAttribute('aria-pressed',on);b.textContent=on?'Stop '+x.toUpperCase():'Hear '+x.toUpperCase();});
 const s=SOUNDS.find(s=>s[0]===S.sound);q('#lab-snd').textContent=s[2];q('#lab-how').disabled=S.sound==='old';q('#lab-how').style.opacity=S.sound==='old'?.4:1;
 q('[data-do=melody]').textContent=S.melody?'Melody on':'Melody off';q('[data-do=melody]').setAttribute('aria-pressed',S.melody);
 q('#lv-k').nextElementSibling.textContent=S.keys;q('#lv-m').nextElementSibling.textContent=S.mel;
 const sv=q('[data-do=save]');sv.disabled=S.sound==='old';sv.textContent=S.sound==='old'?'No recording of the earlier sounds':'Download '+s[1]+' (MP3)';}
const tab=t=>{S.tab=t;keep();pan.querySelectorAll('[data-tab]').forEach(d=>d.hidden=d.dataset.tab!==t);};
function setSoundId(id){S.sound=id;const r=q(`input[name=snd][value=${id}]`);if(r)r.checked=true;keep();paint();return load(name());}
function choose(id){v=id;const g=GEN3.includes(id);if(id)root.dataset.kb=id;else delete root.dataset.kb;if(g)root.dataset.gen='3';else delete root.dataset.gen;if(SOFT.includes(id)||id==='fj')root.dataset.soft='';else delete root.dataset.soft;useBank();
 try{localStorage.setItem('jd-lab',id);}catch(_){}const u=new URL(location.href);id?u.searchParams.set('kb',id):u.searchParams.delete('kb');try{history.replaceState(history.state,'',u);}catch(_){}}
pan.addEventListener('change',e=>{const t=e.target;if(t.name==='tab')tab(t.value);if(t.name==='kb')choose(t.value);if(t.name==='snd')setSoundId(t.value).then(taste);if(t.name==='how'){S.how=t.value;keep();load(name()).then(taste);}
 if(t.dataset.ab){S[t.dataset.ab]=t.value;keep();if(run&&run.ab===t.dataset.ab)setSoundId(t.value);}if(t.id==='lab-voice'){S.voice=t.value;keep();if(!run)playName();}});
// choosing a sound with nothing playing answers with a few keys, so you hear it straight away
async function taste(){if(run||S.sound==='old'&&!soundOn)return;await ready();const L=['KeyS','KeyP','KeyK','Space'].map(keyFor).filter(Boolean),t=ac.currentTime+.03;[0,.15,.27,.46].forEach((d,i)=>{const k=L[i%L.length];if(S.sound==='old')return setTimeout(()=>oldPlay('press',.8,0,0,false),d*1000);strike(k,false,.9,t+d);strike(k,true,.9,t+d+.09);});}
pan.addEventListener('input',e=>{if(e.target.id==='lv-k'){S.keys=+e.target.value;}else if(e.target.id==='lv-m'){S.mel=+e.target.value;}else return;levels();keep();paint();});
pan.addEventListener('click',async e=>{const b=e.target.closest('button');if(b){const d=b.dataset;
  if(d.demo){if(run&&run.id===d.demo&&!run.ab)stop();else if(d.demo==='name')playName();else demo(d.demo);}
  if(d.hear){if(run&&run.ab===d.hear)stop();else{await ready();await setSoundId(S[d.hear]);if(run&&run.ab){run.ab=d.hear;paint();}else demo('natural',{ab:d.hear,loop:false}).then(()=>{});}}
  if(d.do==='melody'){S.melody=!S.melody;keep();levels();paint();}
  if(d.do==='hide'){body.classList.add('lab-off');fit();opener.focus({preventScroll:true});if(e.detail)opener.blur();}
  if(d.do==='close')dlg.showModal();
  if(d.do==='save')save(b);}
 if(e.detail>0||e.pointerType)setTimeout(()=>{const a=document.activeElement;if(pan.contains(a)&&a.tagName!=='SELECT')a.blur();},0);});
pan.addEventListener('change',e=>{if(e.target.tagName==='SELECT'||e.target.type==='range')setTimeout(()=>e.target.blur(),0);});
opener.addEventListener('click',()=>{body.classList.remove('lab-off');fit();});
async function save(b){const f=S.sound+'-keyboard-asmr.mp3',u=base+'audio/'+f;b.disabled=true;try{const blob=await(await fetch(u)).blob();const d=window.claude&&await window.claude.use('downloads');
  if(d)await d.save({filename:f,data:blob});else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}say(f+' is ready to save.');}catch(_){say('That download didn’t go through. The files are also attached in our conversation.');}b.disabled=false;}
const dlg=document.createElement('dialog');dlg.className='lab-x';dlg.setAttribute('aria-labelledby','lab-h');
dlg.innerHTML='<div class="hd"><h2 id="lab-h">Materials, up close</h2><button type="button">Back to the keyboard</button></div><ul>'+LOOKS.slice(0,10).map(([id,l,n])=>`<li><img loading="lazy" src="lab/close-${id}.webp" width="1400" height="760" alt="${l} keys up close, with some keys pressed"><h3>${l}</h3><p>${n}</p></li>`).join('')+'</ul>';
document.body.append(dlg);dlg.querySelector('button').addEventListener('click',()=>dlg.close());dlg.addEventListener('keydown',e=>e.stopPropagation());
// leave room for the panel: beside the board on a computer, under it on a phone
function fit(){const w=innerWidth,h=innerHeight,open=!body.classList.contains('lab-off'),wide=w>=1000,W=open&&wide?w-348:w,H=open&&!wide?h-Math.min(h*.46,420):h,m=w<760;
 const u=m?Math.min((W-24)/7.7,open?(H-96)/6.6:(h*.52)/6.25):Math.min((W-56)/16.8,(H*(open&&!wide?.5:.6))/5.95,104);
 root.style.setProperty('--u',Math.max(24,u).toFixed(2)+'px');root.style.setProperty('--by',(m?(open?74+(H-74)/2:h*.62):H*(open&&!wide?.68:.585))+'px');}
if(innerWidth<1000)body.classList.add('lab-off');addEventListener('resize',fit);addEventListener('hashchange',stop);if(!GEN3.includes(v)&&v===''&&!saved.sound&&!new URLSearchParams(location.search).has('kb')){v='mx';const r=q('input[name=kb][value=mx]');r.checked=true;}
choose(v);fit();tab(S.tab||'look');paint();
window.__lab={S,strike,demo,stop,playName,choose,setSoundId,load,get run(){return run;},get ac(){return ac;},get mech(){return mech;},get out(){return out;},get tone(){return tone;},keyFor};
})();
/*LAB*/