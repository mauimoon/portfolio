// Shared behaviour for the Work page explorations: covers, filtering, hover previews, exploration toolbar.
(function(){
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const q=new URLSearchParams(location.search);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)');

// body typeface switch (exploration only)
const body=q.get('body')||localStorage.getItem('x-body')||'switzer';
document.documentElement.dataset.body=body;
$$('[data-setbody]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.setbody===body);b.addEventListener('click',()=>{localStorage.setItem('x-body',b.dataset.setbody);document.documentElement.dataset.body=b.dataset.setbody;$$('[data-setbody]').forEach(x=>x.setAttribute('aria-pressed',x===b));});});

// covers live once in <template>s; clone them where needed with unique gradient ids
let uid=0;
function cover(id){const t=document.getElementById('cv-'+id);if(!t)return null;const n=++uid;
 const html=t.innerHTML.replace(/id="([^"]+)"/g,'id="$1-'+n+'"').replace(/url\(#([^)]+)\)/g,'url(#$1-'+n+')').replace(/href="#([^"]+)"/g,'href="#$1-'+n+'"');
 const d=document.createElement('div');d.innerHTML=html;return d.firstElementChild;}
window.cover=cover;
$$('[data-cover]').forEach(el=>{const c=cover(el.dataset.cover);if(c)el.appendChild(c);});

// filtering
const CATS=window.CATS||[],LINES=window.CATLINE||{};
function apply(d,first){
 $$('[data-c]').forEach(el=>{el.hidden=!(d==='all'||el.dataset.c.split(' ').includes(d));});
 $$('[data-group]').forEach(g=>{const any=$$('[data-c]',g).some(x=>!x.hidden);g.hidden=!any;});
 const n=$$('[data-proj][data-c]').filter(x=>!x.hidden).length;
 $$('[data-count]').forEach(x=>x.textContent=n);
 const st=$('#status');if(st&&!first)st.textContent=(d==='all'?'All work':CATS.find(c=>c.d===d).name)+', '+n+' project'+(n===1?'':'s')+'. '+(LINES[d]||'');
 if(st&&first)st.textContent=LINES[d]||'';
 document.dispatchEvent(new CustomEvent('filtered',{detail:d}));}
const fEl=$('#filter');
if(fEl&&window.KeyCarousel){const mat=q.get('k')||localStorage.getItem('x-mat')||'smoke';
 const car=KeyCarousel(fEl,{items:CATS,value:'all',mat,onChange:apply});
 $$('[data-setmat]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.setmat===mat);b.addEventListener('click',()=>{localStorage.setItem('x-mat',b.dataset.setmat);car.setMat(b.dataset.setmat);$$('[data-setmat]').forEach(x=>x.setAttribute('aria-pressed',x===b));});});}

// floating hover preview for index rows: follows the pointer, pins beside a row on keyboard focus
const pv=$('#pv');
if(pv){let tx=0,ty=0,x=0,y=0,raf=0,curId=null;
 const set=id=>{if(id===curId)return;curId=id;pv.replaceChildren();const c=cover(id);if(c)pv.appendChild(c);};
 const step=()=>{x+=(tx-x)*.22;y+=(ty-y)*.22;pv.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
  if(Math.abs(tx-x)+Math.abs(ty-y)>.5)raf=requestAnimationFrame(step);else raf=0;};
 const move=(nx,ny,jump)=>{tx=nx;ty=ny;if(jump||reduce){x=tx;y=ty;pv.style.transform='translate3d('+x+'px,'+y+'px,0)';return;}if(!raf)raf=requestAnimationFrame(step);};
 $$('[data-pv]').forEach(a=>{
  a.addEventListener('pointerenter',e=>{if(!fine.matches)return;set(a.dataset.pv);const show=!pv.classList.contains('on');pv.classList.add('on');move(e.clientX+28,e.clientY-90,show);});
  a.addEventListener('pointermove',e=>{if(fine.matches)move(e.clientX+28,e.clientY-90);});
  a.addEventListener('pointerleave',()=>pv.classList.remove('on'));
  a.addEventListener('focus',()=>{if(!fine.matches)return;set(a.dataset.pv);const r=a.getBoundingClientRect();pv.classList.add('on');move(Math.min(innerWidth-pv.offsetWidth-24,r.right-pv.offsetWidth-120),r.top-60,true);});
  a.addEventListener('blur',()=>pv.classList.remove('on'));});
 addEventListener('scroll',()=>pv.classList.remove('on'),{passive:true});}

// sideways strips: mouse users can drag them; touch and trackpads scroll natively
$$('.strip').forEach(s=>{let d=null;
 s.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;d={x:e.clientX,l:s.scrollLeft,m:false};});
 addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x;if(Math.abs(dx)>5){d.m=true;s.classList.add('dragging');}if(d.m)s.scrollLeft=d.l-dx;});
 addEventListener('pointerup',()=>{if(d&&d.m){s.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();},{capture:true,once:true});}d=null;s.classList.remove('dragging');});});

// "show all" for archives
$$('[data-showall]').forEach(b=>b.addEventListener('click',()=>{const t=document.getElementById(b.dataset.showall);t.classList.add('all');b.remove();}));
})();
