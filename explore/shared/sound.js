// Key sound, lifted unchanged from the live site's synthesized linear switch (index.html).
// Off until the visitor turns it on. Exposes window.KeySound.
(function(){
const PRE=2/4;
let ac=null,bus=null,soundOn=false,bank=null,recent=[],voices=0;const last={};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function synth(kind,seed){const sr=ac.sampleRate,r=rng(seed),up=kind.endsWith('Up'),stab=kind.startsWith('stab');
 const n=Math.floor(sr*(stab?.17:.12)),buf=ac.createBuffer(1,n,sr),d=buf.getChannelData(0);
 const fPlate=(up?1300:820)*(stab?.82:1)*(1+(r()-.5)*.16),fCase=(stab?140:190)*(1+(r()-.5)*.18),fSpring=4200+r()*900;
 const tPlate=(up?.008:.016)*(1+(r()-.5)*.35),tCase=(stab?.05:.034)*(1+(r()-.5)*.35);
 const aClick=up?.22:.62,aPlate=up?.42:.66,aCase=up?.14:(stab?.95:.72),aSpring=(up?.012:.018)*(.5+r()*.8);
 let hp=0,prev=0;
 for(let i=0;i<n;i++){const t=i/sr,nz=r()*2-1;hp=.86*(hp+nz-prev);prev=nz;
  let v=aClick*hp*Math.exp(-t/.0011);
  v+=aPlate*Math.sin(6.2832*fPlate*t)*Math.exp(-t/tPlate);
  v+=aCase*Math.min(1,t/.0007)*Math.sin(6.2832*fCase*t*(1-.07*Math.min(1,t/.03)))*Math.exp(-t/tCase);
  v+=aSpring*Math.sin(6.2832*fSpring*t)*Math.exp(-t/.05);
  d[i]=v;}
 if(stab&&!up){const off=Math.floor(sr*(.006+r()*.004));for(let i=off;i<n;i++){const t=(i-off)/sr;d[i]+=.24*(r()*2-1)*Math.exp(-t/.0016)+.16*Math.sin(6.2832*fPlate*1.32*t)*Math.exp(-t/.009);}}
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(d[i]));const fade=Math.floor(sr*.004);for(let i=0;i<n;i++){d[i]/=pk||1;if(i>n-fade)d[i]*=(n-i)/fade;}
 return buf;}
function initAudio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  if(!bank){let s=7;const mk=(k,c)=>Array.from({length:c},()=>synth(k,s+=101));bank={press:mk('press',8),pressUp:mk('pressUp',6),stab:mk('stab',4),stabUp:mk('stabUp',3)};
   const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4400;lp.Q.value=.5;
   const comp=ac.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=8;comp.ratio.value=6;comp.attack.value=.002;comp.release.value=.09;
   bus=ac.createGain();bus.gain.value=.5;bus.connect(lp).connect(comp).connect(ac.destination);}
  if(ac.state==='suspended')ac.resume();return true;}catch(e){return false;}}
function play(kind,gain,pan,delay,soft){if(!soundOn||!ac||!bank)return;const now=ac.currentTime;
 recent=recent.filter(x=>now-x<.12);
 if(soft&&(voices>=4||recent.length>=5))return;
 const density=recent.length;recent.push(now);
 const list=bank[kind];let i=Math.floor(Math.random()*list.length);if(i===last[kind])i=(i+1)%list.length;last[kind]=i;
 const src=ac.createBufferSource();src.buffer=list[i];src.playbackRate.value=.97+Math.random()*.06;
 const g=ac.createGain();g.gain.value=gain*(.9+Math.random()*.2)/Math.sqrt(1+density*.75);
 let node=src.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan||0;node=node.connect(p);}node.connect(bus);
 voices++;src.onended=()=>{voices--;};src.start(now+(delay||0));}

function setSound(on){soundOn=on&&initAudio();document.querySelectorAll('[data-snd]').forEach(b=>{b.setAttribute('aria-pressed',soundOn);const t=b.querySelector('.t');if(t)t.textContent=soundOn?'Sound on':'Sound off';});
 if(soundOn){play('press',.6,0,.02,false);play('pressUp',.3,0,.11,false);}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-snd]');if(b)setSound(!soundOn);});
window.KeySound={play,setSound,get on(){return soundOn;}};
})();
