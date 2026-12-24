// Experience as sheet music, turned so that it reads down the page: one five-line staff, a measure for each year, a note
// for each role. The kind of note says how long the role lasted. Everything is built from the roles already on the page
// (#r-... and the dates on .cx-k), so words, dates and links stay in one place.
{
// Outlines from Bravura, Steinberg's music font (SIL Open Font License 1.1). 250 units are one staff space; y runs down.
const GLYPH={"gClef":"M376 -415C374 -427 376 -428 382 -434C398 -449 419 -470 438 -491C522 -583 572 -702 572 -815C572 -902 548 -988 507 -1048C492 -1070 466 -1098 455 -1098C441 -1098 410 -1072 390 -1050C316 -968 292 -843 292 -739C292 -681 299 -616 306 -575C308 -563 309 -561 297 -551C233 -498 164 -437 112 -373C43 -287 0 -194 0 -87C0 87 119 252 364 252C387 252 413 250 433 246C444 244 446 243 448 255C460 322 475 409 475 456C475 604 375 622 316 622C262 622 236 606 236 593C236 586 245 583 268 576C299 567 335 540 335 482C335 427 300 380 239 380C172 380 132 433 132 495C132 560 171 658 322 658C389 658 519 628 519 458C519 401 501 306 490 244C488 232 489 233 503 227C604 187 671 102 671 -11C671 -139 577 -252 430 -252C404 -252 404 -252 401 -270ZM470 -943C503 -943 530 -916 530 -861C530 -792 497 -728 419 -650C403 -634 379 -611 356 -591C349 -585 345 -586 343 -599C339 -625 337 -659 337 -691C337 -847 409 -943 470 -943ZM361 -262C364 -243 364 -244 346 -238C258 -208 201 -129 201 -44C201 46 248 110 316 133C324 136 336 139 343 139C351 139 355 134 355 128C355 121 347 118 340 115C298 97 268 54 268 8C268 -49 307 -92 368 -109C384 -113 386 -112 388 -101L438 197C440 208 439 208 424 211C408 214 388 216 368 216C193 216 80 119 80 -20C80 -79 90 -158 173 -252C233 -319 279 -356 326 -394C336 -402 338 -401 340 -390ZM430 -103C428 -115 429 -118 441 -117C522 -110 589 -42 589 46C589 109 551 160 495 188C483 194 481 194 479 182Z","whole":"M216 -125C83 -125 0 -70 0 -2C0 65 57 125 206 125C370 125 422 68 422 -2C422 -73 309 -125 216 -125ZM111 -63C122 -98 159 -103 190 -103C259 -103 314 -29 314 31C314 38 313 44 312 50C307 75 293 92 268 98C258 101 247 102 237 102C228 102 220 101 211 98C194 93 178 84 164 72C156 65 149 58 143 50C123 27 108 -7 108 -39C108 -47 109 -55 111 -63Z","half":"M97 125C262 125 295 -9 295 -42C295 -93 254 -125 196 -125C47 -125 0 -10 0 42C0 95 42 125 97 125ZM173 46C128 76 97 87 75 87C54 87 42 76 35 64C32 58 29 51 29 44C29 22 51 -5 120 -45C170 -74 201 -84 221 -84C240 -84 251 -75 258 -63C261 -57 264 -51 264 -44C264 -24 243 0 173 46Z","black":"M97 125C186 125 295 43 295 -42C295 -93 255 -125 198 -125C88 -125 0 -44 0 42C0 94 43 125 97 125Z","f8u":"M238 790C238 790 264 695 264 617C264 492 212 374 149 274C98 195 56 109 40 13C37 -3 29 -9 19 -9C8 -9 0 -6 0 6V245C66 257 161 393 197 478C212 512 221 569 221 628C221 673 214 720 197 765C195 771 194 776 194 780C194 796 204 805 210 809C211 810 213 810 215 810C222 810 234 804 238 790Z","f8d":"M240 -760C254 -718 261 -668 261 -623C261 -564 236 -480 221 -446C184 -362 134 -281 0 -236V-1C0 9 8 14 16 14C25 14 38 8 40 -8C57 -103 131 -190 182 -269C245 -368 306 -487 306 -612C306 -690 286 -761 278 -793C275 -804 269 -808 262 -808C250 -808 237 -796 237 -777C237 -772 238 -766 240 -760Z","f16u":"M272 796C276 791 279 734 279 686V664C279 622 268 581 250 544C250 541 249 539 249 535C249 533 249 531 250 528C253 522 275 462 275 401C275 388 274 377 272 365C262 297 236 269 164 191C110 133 54 117 37 11C35 0 23 -2 17 -2C11 -2 0 1 0 8V396H5C67 398 138 400 207 540C230 588 239 637 239 689C239 718 236 748 231 778C230 782 230 784 230 787C230 801 237 809 244 811C247 812 249 813 252 813C259 813 266 809 272 796ZM209 459C193 434 176 414 155 390C108 336 62 312 41 230C40 229 40 228 40 227C40 223 46 217 54 217H62C123 217 177 273 210 322C228 348 237 379 237 411C237 418 237 424 236 431C234 439 234 449 229 457C228 460 221 463 216 463C213 463 211 462 209 459Z","f16d":"M240 -786C246 -754 249 -720 249 -687C249 -634 240 -581 217 -533C148 -393 67 -390 5 -388H0V-1C0 4 7 9 17 9C24 9 35 7 37 -4C61 -158 258 -201 282 -358C284 -369 285 -381 285 -394C285 -455 263 -515 260 -521C259 -523 259 -525 259 -528C259 -532 260 -534 260 -537C282 -583 291 -637 291 -691C291 -725 287 -759 281 -790C276 -813 269 -812 257 -812C245 -811 237 -803 240 -786ZM226 -456C231 -456 238 -453 239 -449C244 -442 244 -432 246 -424C247 -417 247 -410 247 -404C247 -371 238 -341 220 -315C187 -266 123 -210 62 -210H54C46 -210 40 -215 40 -220C40 -221 40 -222 41 -223C62 -305 118 -328 165 -383C186 -406 203 -426 219 -452C221 -455 223 -456 226 -456Z","dot":"M100 0C100 -28 78 -50 50 -50C22 -50 0 -28 0 0C0 28 22 50 50 50C78 50 100 28 100 0Z"};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],exp=$('#experience'),SP=250;

// ----- how long a role lasted, in months. Dates are written 2024-09, 2026 (month not known) or now -----
const today=new Date(),NOW=today.getFullYear()*12+today.getMonth()+today.getDate()/31;
const month=(s,end)=>{if(s==='now')return NOW;const [y,m]=s.split('-').map(Number);return y*12+(m?m-1+(end?.75:.25):6);};
const KIND=[[24,'whole','Two years or more'],[12,'half','One to two years'],[3,'quarter','Three months to a year'],[1,'eighth','One to three months'],[0,'sixteenth','Under a month']];
const kind=m=>KIND.find(k=>m>=k[0])||KIND[4];

// ----- one note, by the rules of engraving: stems are an octave long, up on the right below the middle line,
// down on the left from the middle line; flags always sit to the right of the stem -----
// pos counts lines and spaces up from the bottom line: 1 is the first space (F), 4 is the middle line (B)
function note(type,pos,held){const y=-pos*SP/2,up=pos<4,w=type==='whole'?422:295,head={whole:'whole',half:'half'}[type]||'black',tip=up?-875:875,f={eighth:'f8',sixteenth:'f16'}[type];
 let h=`<path d="${GLYPH[head]}"/>`;
 if(type!=='whole')h+=up?`<path d="M265 -42V${tip}H295V-42Z"/>`:`<path d="M0 42V${tip}H30V42Z"/>`;
 if(f)h+=`<path d="${GLYPH[f+(up?'u':'d')]}" transform="translate(${up?265:0} ${tip})"/>`;
 // still going: a tie that is left open, the way a score writes "let it ring"
 if(held){const s=up?1:-1,a=w+(f?0:30),b=a+1000,q=s*150;h+=`<path d="M${a} ${q}C${a+250} ${q+s*190} ${b-250} ${q+s*190} ${b} ${q}C${b-250} ${q+s*145} ${a+250} ${q+s*145} ${a} ${q}Z"/>`;}
 return`<g class="nt" transform="translate(0 ${y})"><g class="hop">${h}</g></g>`;}

// ----- the roles, newest first -----
let prev=0;
const R=$$('.cx-k,.cx-u',exp).map(k=>{const r=$('#r-'+k.dataset.r),t=s=>$(s,r)?.textContent||'',a=$('.cx-ft a',r),im=$('img',r),from=k.dataset.from,to=k.dataset.to;
 // a role without confirmed dates gets no note, and follows the role written before it
 const a0=prev=from?month(from):prev-.01,b0=from?month(to,true):a0;
 const len=!from||from===to&&from.includes('-')?0:Math.min(b0,NOW)-a0;
 return{id:k.dataset.r,role:t('.cx-who'),org:k.dataset.org,when:t('.cx-when'),text:t('.cx-tx').replace(/\d{4}–\d\d\b/g,'<span class="nw">$&</span>'),href:a?.getAttribute('href'),link:a?.textContent,img:im?.outerHTML||'',a:a0,year:k.dataset.chapter||from.slice(0,4),dated:!!from,early:!!k.dataset.chapter,open:to==='now',live:to==='now'||b0>NOW+.3,kind:kind(len)};})
 .sort((x,y)=>y.a-x.a||y.live-x.live);
// the heights spell the melody of the name, read down the page
const TUNE=[1,3,5,7,5,3,4,2,5,7,6,4,1];R.forEach((r,i)=>{r.n=i%13;});

// a quarter turn, clef and all: what was left to right is now top to bottom, and higher notes sit further right
const mark=r=>`<svg aria-hidden="true"><g class="turn">${note(r.kind[1],TUNE[r.n],r.live)}</g></svg>`;
const entry=r=>{const s=r.dated?mark(r):'';return`<article class="rl${r.live?' live':''}" data-r="${r.id}" id="m-${r.id}">${r.href?`<a class="mz" href="${r.href}" tabindex="-1" aria-hidden="true">${s}</a>`:`<div class="mz">${s}</div>`}
<div class="hd"><h3 tabindex="-1">${r.role}</h3><p class="or">${r.org}</p>${r.when?`<p class="wh">${r.when}</p>`:''}</div>
<div class="bd"><p>${r.text}</p>${r.href?`<a href="${r.href}">${r.link}</a>`:''}</div>${r.img?`<figure>${r.img}</figure>`:''}</article>`;};
const MORE=`<details class="more"><summary>More from high school</summary><ul><li>Drum major</li><li>Color guard captain, coach and choreographer</li><li>VALORANT co-coach</li><li>Creative director and project manager, student video game</li></ul></details>`;
const years=[...new Set(R.map(r=>r.year))];
const small=(type,held)=>`<svg class="kn" viewBox="-150 -20 ${type==='whole'?300:1180} ${held?1420:type==='whole'?460:640}" aria-hidden="true"><g transform="rotate(90)">${note(type,0,held)}</g></svg>`;
const PRO='Creative strategy, brand and experiential marketing, live experiences, gaming, esports and analytics.';
$('#exp-h').insertAdjacentHTML('afterend',`<p class="mx-pro">${PRO}</p>`);
$('.cx-top .x',exp).insertAdjacentHTML('beforeend',`<div class="mx-now"><h2>Now</h2><ul>${R.filter(r=>r.live&&+r.year>today.getFullYear()-4).map(r=>`<li>${r.role}, <span>${r.org}</span></li>`).join('')}</ul></div>`);
$('#about-h').insertAdjacentHTML('afterend',`<p class="mx-pro">${PRO}</p>`);
$('.cx-top',exp).insertAdjacentHTML('afterend',`<div class="score wrap"><div class="notekey"><p>The longer the role, <br>the longer the note.</p><ul>${KIND.map(k=>`<li>${small(k[1])}<span>${k[2]}</span></li>`).join('')}<li class="live">${small('half',true)}<span>Still going</span></li></ul></div><div class="stave"><svg class="clef" aria-hidden="true"><path class="turn" d="${GLYPH.gClef}"/></svg>
${years.map((y,i)=>{const S=R.filter(r=>r.year===y);return`<section class="sys${i===years.length-1?' fin':''}${S[0].early?' early':''}" aria-labelledby="y-${i}"><h2 id="y-${i}">${S.length===1&&S[0].open&&!S[0].when.includes('–')?'Since ':''}${y}</h2>${S.map(entry).join('')}${S[0].early?MORE:''}</section>`;}).join('')}</div><p class="cb-credit">Music symbols from <a href="https://github.com/steinbergmedia/bravura" rel="noopener">Bravura</a> by Steinberg, SIL Open Font License.</p></div>`);

// ----- #experience-lux and the like go to one role -----
const go=()=>{const m=location.hash.match(/^#experience-(\w+)$/),b=m&&$('#m-'+m[1]);if(!b)return;setTimeout(()=>{scrollTo({top:b.getBoundingClientRect().top+scrollY-120,behavior:'auto'});$('h3',b).focus({preventScroll:true});},260);};
addEventListener('hashchange',go);go();
}
