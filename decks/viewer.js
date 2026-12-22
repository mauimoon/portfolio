// Presentation viewer.
// <div class="dv" data-decks="mlb-presentation mlb-leave-behind"></div>
// Each deck is a folder of slide images: decks/<id>/01.webp ..., thumbs.webp (8 per row), text.json (slide text, for screen readers).
// n: slides. dl: a PDF, only where it may be shared.
(()=>{
const DECKS=/*DECKS*/{
 'mlb-presentation':{n:45,tab:"Presentation",t:"Path to Play: campaign presentation",p:"mlb-campaign",cap:"By the five of us at XL Agency. Storyboard images are AI-generated, and figures such as the 70:1 ROAS are class projections."},
 'mlb-leave-behind':{n:42,tab:"Leave-behind report",t:"Path to Play: leave-behind report",p:"mlb-campaign",cap:"The full written plan. By the same five."},
 'spectrum-oils':{n:40,tab:"Presentation",t:"Spectrum Oils: Barbados market entry",p:"spectrum-oils",cap:"By the four of us at Morii Media."},
 'marcos':{n:41,tab:"Presentation",t:"Marco’s Pizza: paid social strategy",p:"marcos",cap:"By our team of six."},
 'hm-research':{n:24,tab:"Presentation",t:"H&M: sustainability perception study",p:"hm-research",cap:"By our team of four."},
 'second-servings':{n:67,tab:"Presentation",t:"Second Servings: investor pitch",p:"second-servings",cap:"By our team of five. The board of directors is hypothetical, storyboards are AI-generated, and all revenue and expense figures are class projections."},
 'brooklyn-habit':{n:20,tab:"Presentation",t:"Brooklyn Habit: marketing plan",p:"brooklyn-habit",cap:"By our team of six. Financials are estimates and projections.",dl:"brooklyn-habit/brooklyn-habit-marketing-plan.pdf"},
 'thravos':{n:29,tab:"Presentation",t:"Thravos: Front Yard presentation",p:"thravos",cap:"Presented by all six MBA project managers for MBA-806, December 2026."},
 'marrow':{n:26,tab:"Presentation",t:"Marrow: brand strategy",p:"marrow",dl:"marrow/marrow-brand-strategy.pdf"},
 'pace-gbm-6':{n:47,tab:"Spring 2: elections",t:"Pace Esports, spring meeting 2: Eboard elections",p:"pace-esports",cap:"March 2025. The spring meeting where members elected the next executive board."},
 'pace-gbm-5':{n:56,tab:"Spring 1: Minecraft",t:"Pace Esports, spring meeting 1: Minecraft Mental Health Initiative",p:"pace-esports",cap:"February 6, 2025. The first spring meeting, built around the Minecraft edition of the Mental Health Initiative."},
 'pace-gbm-4':{n:22,tab:"Fall 4",t:"Pace Esports, fall meeting 4",p:"pace-esports",cap:"November 2024. The last general body meeting of fall 2024."},
 'pace-gbm-3':{n:25,tab:"Fall 3",t:"Pace Esports, fall meeting 3",p:"pace-esports",cap:"October 2024. A fall 2024 general body meeting."},
 'pace-gbm-2':{n:25,tab:"Fall 2: Pokémon",t:"Pace Esports, fall meeting 2: Pokémon Mental Health Initiative",p:"pace-esports",cap:"October 3, 2024. The meeting deck for the Pokémon edition of the Mental Health Initiative."},
 'pace-gbm-1':{n:25,tab:"Fall 1",t:"Pace Esports, fall meeting 1",p:"pace-esports",cap:"September 2024. The first general body meeting of fall 2024."},
 'dove':{n:20,t:"Analyzing Dove’s World Cup Sponsorship",p:"dove-world-cup",tab:"Presentation",cap:"By our team of four. Figures come from the published sources credited on each slide."},
 'camp-1':{n:62,t:"VALORANT All Stars Training Camp: Day 1, aiming",p:"valorant-camp",tab:"Monday: aiming"},
 'camp-2':{n:32,t:"VALORANT All Stars Training Camp: Day 2, movement",p:"valorant-camp",tab:"Tuesday: movement"},
 'camp-3':{n:36,t:"VALORANT All Stars Training Camp: Day 3, roles",p:"valorant-camp",tab:"Wednesday: roles"},
 'camp-4':{n:57,t:"VALORANT All Stars Training Camp: Day 4, in-game leading",p:"valorant-camp",tab:"Thursday: in-game leading"},
 'camp-5':{n:43,t:"VALORANT All Stars Training Camp: Day 5, fun",p:"valorant-camp",tab:"Friday: fun"}}/*END*/;
const BASE=new URL('./',document.currentScript.src);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const I=(d)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const PREV=I('<path d="M15 5l-7 7 7 7"/>'),NEXT=I('<path d="M9 5l7 7-7 7"/>'),
 FULL=I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),EXIT=I('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
 OPEN=I('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'),DOWN=I('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>');
const pad=n=>String(n).padStart(2,'0');
const viewers=[];

function mount(root){
 const ids=root.dataset.decks.split(/\s+/).filter(id=>DECKS[id]);if(!ids.length)return;
 const solo=root.hasAttribute('data-solo');
 let id=ids[0],at=1,live=false,want=0,texts={};
 const pos={}; // each deck remembers its slide
 root.setAttribute('role','region');root.setAttribute('aria-roledescription','presentation');
 root.innerHTML=
  (ids.length>1?'<div class="dv-tabs" role="tablist" aria-label="Presentations">'+ids.map(d=>'<button type="button" class="dv-tab" role="tab" data-d="'+d+'">'+DECKS[d].tab+'</button>').join('')+'</div>':'')+
  '<div class="dv-stage"><img alt="" decoding="async"><img alt="" decoding="async" hidden>'+
   '<button type="button" class="dv-side p" tabindex="-1" aria-hidden="true">'+PREV+'</button><button type="button" class="dv-side n" tabindex="-1" aria-hidden="true">'+NEXT+'</button></div>'+
  '<div class="dv-bar"><button type="button" class="dv-i dv-p" aria-label="Previous slide">'+PREV+'</button><div class="dv-n" aria-hidden="true"></div>'+
   '<button type="button" class="dv-i dv-x" aria-label="Next slide">'+NEXT+'</button><div class="dv-sp"></div>'+
   '<a class="dv-i dv-a dv-dl" download hidden>'+DOWN+'<span>Download PDF</span></a>'+
   (solo?'':'<a class="dv-i dv-a dv-op" target="_blank" rel="noopener">'+OPEN+'<span>Open separately</span></a>')+
   '<button type="button" class="dv-i dv-f">'+FULL+'<span>Fullscreen</span></button></div>'+
  '<div class="dv-film" role="group" aria-label="All slides"></div><p class="dv-cap"></p><div class="dv-sr" aria-live="polite"></div>';
 const q=s=>root.querySelector(s),stage=q('.dv-stage'),film=q('.dv-film'),say=q('.dv-sr'),full=q('.dv-f'),tabs=[...root.querySelectorAll('.dv-tab')];
 let [front,back]=stage.querySelectorAll('img');
 const url=(n,d=id)=>new URL(d+'/'+pad(n)+'.webp',BASE).href;

 function describe(img,n){const t=texts[id]&&texts[id][n-1];img.alt='Slide '+n+' of '+DECKS[id].n+(t?': '+t:'');}
 function draw(announce){ // swap only once the new slide has decoded, so the stage never flashes empty
  const n=at,job=++want;back.src=url(n);
  back.decode().catch(()=>{}).then(()=>{if(job!==want)return;
   back.hidden=false;front.hidden=true;front.alt='';[front,back]=[back,front];describe(front,n);
   for(const k of [n+1,n-1])if(k>0&&k<=DECKS[id].n)new Image().src=url(k);});
  if(announce)say.textContent='Slide '+n+' of '+DECKS[id].n;}
 function centre(t,smooth){film.scrollTo({left:t.offsetLeft-(film.clientWidth-t.offsetWidth)/2,behavior:smooth&&!reduce.matches?'smooth':'auto'});}
 function go(n,opt={}){const N=DECKS[id].n;n=Math.max(1,Math.min(N,n));const same=n===at&&!opt.force;at=n;pos[id]=n;if(same)return;
  q('.dv-n').innerHTML='<b>'+n+'</b> / '+N;
  q('.dv-p').setAttribute('aria-disabled',q('.dv-side.p').disabled=n===1);q('.dv-x').setAttribute('aria-disabled',q('.dv-side.n').disabled=n===N);
  [...film.children].forEach((t,i)=>{const on=i+1===n;t.setAttribute('aria-current',on);t.tabIndex=on?0:-1;if(on)centre(t,!opt.force);});
  const op=q('.dv-op');if(op)op.href=new URL('index.html?d='+id+'&s='+n,BASE).href;
  if(live)draw(!opt.force);}
 function load(d){id=d;const D=DECKS[d];
  root.setAttribute('aria-label',D.t);
  tabs.forEach(t=>{const on=t.dataset.d===d;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;});
  film.innerHTML='';const rows=Math.ceil(D.n/8);
  for(let i=0;i<D.n;i++){const t=document.createElement('button');t.type='button';t.className='dv-t';t.setAttribute('aria-label','Slide '+(i+1));
   t.style.backgroundSize='800% '+rows*100+'%';t.style.backgroundPosition=(i%8)/7*100+'% '+(rows>1?Math.floor(i/8)/(rows-1)*100:0)+'%';film.append(t);}
  const dl=q('.dv-dl');dl.hidden=!D.dl;if(D.dl)dl.href=new URL(D.dl,BASE).href;
  q('.dv-cap').textContent=D.cap||'';
  if(live)fetchDeck();go(pos[d]||1,{force:true});}
 function fetchDeck(){const d=id,u='url("'+new URL(d+'/thumbs.webp',BASE).href+'")';[...film.children].forEach(t=>t.style.backgroundImage=u);
  if(!texts[d])fetch(new URL(d+'/text.json',BASE)).then(r=>r.ok?r.json():0).then(j=>{if(j){texts[d]=j;if(d===id&&front.src)describe(front,at);}}).catch(()=>{});}
 function wake(){if(live)return;live=true;fetchDeck();draw(false);}

 // ---- fullscreen ----
 const isMax=()=>root.classList.contains('max');
 function mark(on){if(on===isMax())return;root.classList.toggle('max',on);document.documentElement.classList.toggle('dv-lock',on);
  full.innerHTML=(on?EXIT:FULL)+'<span>'+(on?'Exit fullscreen':'Fullscreen')+'</span>';
  requestAnimationFrame(()=>{const t=film.children[at-1];if(t)centre(t);});if(on)full.focus({preventScroll:true});}
 function top(on){ // no fullscreen API: lift the viewer into the top layer instead
  if(on){if(root.showPopover){root.setAttribute('popover','manual');root.showPopover();}mark(true);}
  else{if(root.hasAttribute('popover')){root.hidePopover();root.removeAttribute('popover');}mark(false);full.focus({preventScroll:true});}}
 function toggle(){if(document.fullscreenElement===root)return document.exitFullscreen();if(isMax())return top(false);
  if(!root.requestFullscreen)return top(true);root.requestFullscreen().catch(()=>top(true));}
 document.addEventListener('fullscreenchange',()=>{if(!root.hasAttribute('popover'))mark(document.fullscreenElement===root);});
 addEventListener('hashchange',()=>{if(document.fullscreenElement===root)document.exitFullscreen();else if(isMax())top(false);});
 full.addEventListener('click',toggle);

 // ---- input ----
 q('.dv-p').addEventListener('click',()=>go(at-1));q('.dv-x').addEventListener('click',()=>go(at+1));
 q('.dv-side.p').addEventListener('click',()=>go(at-1));q('.dv-side.n').addEventListener('click',()=>go(at+1));
 film.addEventListener('click',e=>{const t=e.target.closest('.dv-t');if(t)go([...film.children].indexOf(t)+1);});
 tabs.forEach((t,i)=>{t.addEventListener('click',()=>load(t.dataset.d));
  t.addEventListener('keydown',e=>{const m={ArrowRight:1,ArrowLeft:-1}[e.key];if(!m)return;e.preventDefault();e.stopPropagation();
   const k=tabs[(i+m+tabs.length)%tabs.length];load(k.dataset.d);k.focus();k.scrollIntoView({block:'nearest',inline:'nearest'});});});
 function key(e){if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key,m={ArrowRight:at+1,ArrowLeft:at-1,Home:1,End:DECKS[id].n}[k]||(isMax()&&{PageDown:at+1,PageUp:at-1}[k]);
  if(m!==undefined&&m!==false){e.preventDefault();const inFilm=film.contains(document.activeElement);go(m);if(inFilm)film.children[at-1].focus({preventScroll:true});}
  else if(k==='f'||k==='F'){e.preventDefault();toggle();}
  else if(k==='Escape'&&root.hasAttribute('popover')){e.preventDefault();top(false);}
  else if(k==='Tab'&&root.hasAttribute('popover')){ // keep focus inside while it covers the page
   const f=[...root.querySelectorAll('button:not([disabled]):not([tabindex="-1"]),a[href]')].filter(x=>x.offsetParent!==null||x===full),a=document.activeElement;
   if(e.shiftKey&&a===f[0]){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus();}}}
 root.addEventListener('keydown',key);
 document.addEventListener('keydown',e=>{if(!root.contains(e.target)&&(solo||isMax()))key(e);});
 let sx=null,sy=0;
 stage.addEventListener('touchstart',e=>{if(e.touches.length>1){sx=null;return;}sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
 stage.addEventListener('touchend',e=>{if(sx===null||(visualViewport&&visualViewport.scale>1.05))return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>1.5*Math.abs(dy))go(at+(dx<0?1:-1));},{passive:true});

 // nothing is downloaded until the viewer is about to be seen
 new IntersectionObserver((es,io)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();wake();}},{rootMargin:'500px 0px'}).observe(root);
 new ResizeObserver(()=>{const t=film.children[at-1];if(t&&film.clientWidth)centre(t);}).observe(film);
 load(id);
 viewers.push({root,ids,open(d,n){pos[d]=n;if(d!==id)load(d);else go(n);}});
}
document.querySelectorAll('.dv[data-decks]').forEach(mount);

// Links in the text can point at one slide: <a data-slide="marcos:27">
document.addEventListener('click',e=>{const a=e.target.closest('[data-slide]');if(!a)return;const [d,n]=a.dataset.slide.split(':');
 const v=viewers.find(v=>v.ids.includes(d));if(!v)return;e.preventDefault();v.open(d,+n);
 v.root.scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});v.root.querySelector('.dv-x').focus({preventScroll:true});});
window.DeckViewer={DECKS,mount};
})();
