// test3.mjs PORT look,look,... : behaviour on desktop and phone
import {createRequire} from 'module';const {chromium}=createRequire('/home/user/tools/x.js')('playwright');
const [,,port,vs]=process.argv;const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let bad=0,n=0;
const ok=(v,t,c,x='')=>{n++;if(!c){bad++;console.log('FAIL',v,t,x);}};
await Promise.all(vs.split(',').map(async id=>{for(const ph of[false,true]){const v=(id==='x'?'':id),tag=(id)+(ph?' phone':' desk');
 const c=await b.newContext(ph?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1440,height:900}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('response',r=>r.status()>399&&errs.push(r.status()+r.url()));
 await p.goto(`http://localhost:${port}/?kb=${v}`);await p.waitForTimeout(2600);const L=f=>p.evaluate(f);
 ok(tag,'look applied',await L(()=>document.documentElement.dataset.kb||'')===v);
 ok(tag,'headline',(await L(()=>document.querySelector('.lede .st').textContent))==='The more I learn, the more ambitious I become about what I can create.');
 ok(tag,'no sideways scroll',await L(()=>document.documentElement.scrollWidth<=innerWidth));
 const vis=await L(()=>{const m=document.body.classList.contains('m');let bad=[];const R=innerWidth>=1000?innerWidth-348:innerWidth;document.querySelectorAll('.k').forEach(k=>{if(m&&!k.classList.contains('mob'))return;const r=k.getBoundingClientRect();if(!r.width||r.left<0||r.right>R+1||r.bottom>innerHeight)bad.push(k.dataset.key||k.dataset.code||k.dataset.ch);});return bad;});ok(tag,'keys on screen',!vis.length,vis.join());
 // pressing one key
 const z=p.locator('.k-n[data-ch=Z]'),bx=await z.boundingBox();
 if(!ph){await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);await p.mouse.down();await p.waitForTimeout(200);ok(tag,'pointer press',await L(()=>document.querySelector('.k-n[data-ch=Z]').classList.contains('down')));await p.mouse.up();ok(tag,'release',!await L(()=>document.querySelector('.k.down')));await p.mouse.move(500,60);
  await p.keyboard.down('q');ok(tag,'typed Q',await L(()=>document.querySelector('.k.down')?.dataset.key==='q'));await p.keyboard.up('q');
  await p.keyboard.down('t');ok(tag,'typed T uses the key in that place',await L(()=>{const d=[...document.querySelectorAll('.k.down')];return d.length===1&&d[0].dataset.ch==='Z';}),await L(()=>[...document.querySelectorAll('.k.down')].map(d=>d.dataset.ch||d.dataset.key).join()));await p.keyboard.up('t');
  await p.keyboard.down('Shift');ok(tag,'shift',await L(()=>/Shift/.test(document.querySelector('.k.down')?.dataset.code||'')));await p.keyboard.up('Shift');ok(tag,'all up',!await L(()=>document.querySelector('.k.down')));}
 // sound from every profile and approach
 if(ph)await p.evaluate(()=>document.querySelector('.lab-open').click());
 await p.click('#snd');await p.waitForTimeout(500);
 const S=await p.evaluate(async()=>{const L=window.__lab,out=[];const an=L.ac.createAnalyser();an.fftSize=2048;L.mech.connect(an);const d=new Float32Array(2048);for(const h of['blend','rec','model'])for(const s of['creamy','thock','marbly','poppy','muted','jelly','porcelain','gravastar']){L.S.how=h;await L.setSoundId(s);let pk=0;for(const code of['KeyS','Space']){const n=L.strike(L.keyFor(code),false,1);if(!n)out.push(s+h+' silent');for(let i=0;i<7;i++){await new Promise(r=>setTimeout(r,14));an.getFloatTimeDomainData(d);for(const x of d)pk=Math.max(pk,Math.abs(x));}}if(pk<.05||pk>1.2)out.push(s+h+pk.toFixed(2));}L.S.how='blend';return out;});ok(tag,'24 sounds play',!S.length,S.join());
 if(['mx','mp','x','c'].includes(id)){
  // the name: 13 keys in order, notes only when the melody is on
  const nm=await p.evaluate(async()=>{const L=window.__lab,seq=[];const o=new MutationObserver(m=>m.forEach(x=>{if(x.target.classList.contains('down')&&!/\bdown\b/.test(x.oldValue||''))seq.push([x.target.dataset.ch,performance.now()]);}));o.observe(document.querySelector('#plate'),{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});L.playName();await new Promise(r=>setTimeout(r,3700));o.disconnect();return seq;});
  ok(tag,'name order',nm.map(x=>x[0]).join('')==='JAZELLEDAYECK',nm.map(x=>x[0]).join(''));const g=nm.slice(1).map((x,i)=>x[1]-nm[i][1]);ok(tag,'pause between names',nm.length===13&&g[6]>300&&Math.max(...g.filter((_,i)=>i!==6))<270,g.map(Math.round).join());
  await p.evaluate(()=>{window.__d=window.__lab.demo('fast');});await p.waitForTimeout(1500);ok(tag,'demo running',await L(()=>window.__lab.run?.id==='fast'));await p.evaluate(()=>window.__lab.stop());ok(tag,'demo stops clean',await L(()=>!window.__lab.run&&!document.querySelector('.k.down')));
 }
 await p.evaluate(()=>{document.querySelector('.lab [data-do=hide]').click();});await p.waitForTimeout(200);ok(tag,'panel hides',await L(()=>getComputedStyle(document.querySelector('.lab')).display==='none'));
 if(ph)await p.locator('#enter').tap();else await p.click('#enter');await p.waitForTimeout(2600);ok(tag,'Press Start opens Work',await L(()=>location.hash==='#work'&&!document.getElementById('work').hidden));ok(tag,'lab stays on the homepage',await L(()=>getComputedStyle(document.querySelector('.lab-open')).display==='none'));
 ok(tag,'dial shows',await L(()=>document.querySelectorAll('.kc').length>4));
 ok(tag,'no errors',!errs.length,errs.slice(0,3).join(' | '));await c.close();}}));
console.log(`${n-bad}/${n} passed`);await b.close();process.exit(bad?1:0);
