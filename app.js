/* Puzzles are generated from a seed, so each attempt differs and a reload restores the same one. */
let seed=1;
const rnd=n=>{seed=(seed*48271)%2147483647;return seed%n};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const svg=(body,vb="0 0 100 100")=>`<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const SHAPES=['<circle r="13"/>','<rect x="-12" y="-12" width="24" height="24"/>','<polygon points="0,-14 14,11 -14,11"/>','<polygon points="0,-15 13,0 0,15 -13,0"/>','<polygon points="-7,-13 7,-13 14,0 7,13 -7,13 -14,0"/>'];
function figure(c){
 const fill=c.f?"currentColor":"none", op=c.f===2?.3:1, xs=[[50],[33,67],[18,50,82]][c.n];
 return svg(xs.map(x=>`<g transform="translate(${x},50)" fill="${fill}" fill-opacity="${op}" stroke="currentColor" stroke-width="3">${SHAPES[c.s]}</g>`).join(""));
}
/* the first option passed in is always the correct one */
function item(type,data,opts,why){
 const order=shuffle(opts.map((_,i)=>i));
 return {type,data,why,opts:order.map(i=>opts[i]),a:order.indexOf(0)};
}
/* rules: k=constant, r=follows row, c=follows column, d/e=each value once per row and column */
function matrix(levels){
 const rules=shuffle([...levels]), maps=[shuffle([0,1,2,3,4]).slice(0,3),shuffle([0,1,2]),shuffle([0,1,2])];
 const at=(r,c)=>{const [s,f,n]=rules.map((u,i)=>maps[i][{k:0,r,c,d:(r+c)%3,e:(r+2*c)%3}[u]]);return {s,f,n}};
 const cells=[];for(let i=0;i<8;i++)cells.push(figure(at(i/3|0,i%3)));
 const ans=at(2,2), seen=new Map([[figure(ans),1]]);
 while(seen.size<6){const d={...ans};for(let t=0,m=1+rnd(2);t<m;t++){const a="sfn"[rnd(3)];d[a]=a==="s"?maps[0][rnd(3)]:rnd(3)}seen.set(figure(d),1)}
 return item("m",cells,[...seen.keys()]);
}
const SEG=["M15 15H85","M85 15V85","M15 85H85","M15 15V85","M15 50H85","M50 15V85","M15 15L85 85","M85 15L15 85"];
const lines=m=>svg(SEG.map((d,i)=>m>>i&1?`<path d="${d}" stroke="currentColor" stroke-width="6" stroke-linecap="round" fill="none"/>`:"").join(""));
const bits=n=>n.toString(2).replace(/0/g,"").length;
function lineMatrix(op){
 const f={or:(a,b)=>a|b,xor:(a,b)=>a^b,and:(a,b)=>a&b}[op], rows=[];
 while(rows.length<3){const a=1+rnd(255),b=1+rnd(255),c=f(a,b);
  if(a!==b&&bits(a)>=2&&bits(a)<=5&&bits(b)>=2&&bits(b)<=5&&bits(c)>=2&&bits(a&b)>=1&&c!==a&&c!==b)rows.push([a,b,c])}
 const [a,b,ans]=rows[2], set=new Set([ans]);
 for(const x of [a|b,a^b,a&b]) if(x)set.add(x);
 while(set.size<6){const x=ans^(1<<rnd(8));if(x)set.add(x)}
 return item("m",rows.flat().slice(0,8).map(lines),[...set].slice(0,6).map(lines));
}
function numbers(type,data,ans,traps,why){
 const set=new Set([ans,...traps.filter(x=>x>0)]);
 while(set.size<6){const x=ans+rnd(11)-5;if(x>0)set.add(x)}
 return item(type,data,[...set].slice(0,6).map(String),why);
}
const seq=(n,first,next)=>{const a=[...first];while(a.length<n)a.push(next(a,a.length));return a};
function series(level){
 const s=2+rnd(7), d=2+rnd(5);
 const make=(n,first,next,why,trap)=>{const a=seq(n+1,first,next),ans=a.pop();return numbers("s",a,ans,[trap(a,ans),ans+1],why)};
 return [
  ()=>make(4,[s],a=>a.at(-1)+d,`+${d}`,(a,x)=>x+d),
  ()=>make(4,[s],a=>a.at(-1)*2,"×2",(a,x)=>a.at(-1)+a.at(-2)),
  ()=>make(5,[s*s],(a,i)=>(s+i)**2,"n²",(a,x)=>x-2),
  ()=>make(5,[s,s+d],a=>a.at(-1)+a.at(-2),"a + b = c",(a,x)=>x-d),
  ()=>make(6,[s+d],(a,i)=>i%2?a.at(-1)*2:a.at(-1)-d+1,`×2, −${d-1}`,(a,x)=>a.at(-1)*2),
  ()=>make(5,[1+rnd(3)],(a,i)=>a.at(-1)*(i+1),"×2, ×3, ×4 …",(a,x)=>a.at(-1)*a.length),
  ()=>make(6,[s,s+d],a=>a.at(-1)+a.at(-2),"a + b = c",(a,x)=>x+d),
  ()=>make(5,[s],a=>a.at(-1)*2+1,"×2 + 1",(a,x)=>x-1)
 ][level]();
}
const sym=i=>`<span class="s${i}">${["▲","●","■"][i]}</span>`;
function equation(level){
 const order=shuffle([0,1,2]), [A,B,C]=order.map(sym);
 const a=6+rnd(7), b=2+rnd(4), c=7+rnd(6);
 const [rows,ask,ans,why]=[
  ()=>[[`${A} + ${A} = ${2*a}`,`${A} + ${B} = ${a+b}`],B,b,`${A} = ${a}`],
  ()=>[[`${A} + ${A} = ${2*a}`,`${A} + ${B} = ${a+b}`,`${B} + ${C} = ${b+c}`],C,c,`${A} = ${a}, ${B} = ${b}`],
  ()=>[[`${A} × ${A} = ${a*a}`,`${A} + ${B} + ${B} = ${a+2*b}`],B,b,`${A} = ${a}`],
  ()=>[[`${A} + ${B} = ${a+b}`,`${A} − ${B} = ${a-b}`],A,a,`${A} + ${A} = ${2*a}`],
  ()=>[[`${A} + ${B} = ${a+b}`,`${B} + ${C} = ${b+c}`,`${A} + ${C} = ${a+c}`],`${A} + ${B} + ${C}`,a+b+c,`(${a+b} + ${b+c} + ${a+c}) ÷ 2`],
  ()=>[[`${A} + ${A} + ${A} = ${3*a}`,`${A} − ${B} = ${a-b}`],`${B} × ${B} − ${A}`,b*b-a,`${A} = ${a}, ${B} = ${b}`]
 ][level]();
 /* last level needs a positive result */
 if(ans<=0)return equation(level);
 return numbers("e",[...rows,`${ask} = ?`],ans,[ans+b,ans-b],why);
}
const norm=p=>{const x=Math.min(...p.map(c=>c[0])),y=Math.min(...p.map(c=>c[1]));return p.map(c=>[c[0]-x,c[1]-y]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
const turn=(p,t)=>{for(let i=0;i<t;i++)p=p.map(([x,y])=>[-y,x]);return norm(p)};
const key=p=>JSON.stringify(norm(p));
const poly=p=>{p=norm(p);const w=Math.max(...p.map(c=>c[0]))+1,h=Math.max(...p.map(c=>c[1]))+1,m=Math.max(w,h,4);
 return svg(p.map(([x,y])=>`<rect x="${x+(m-w)/2}" y="${y+(m-h)/2}" width="1" height="1" fill="currentColor" stroke="var(--card)" stroke-width=".08"/>`).join(""),`0 0 ${m} ${m}`)};
/* chiral shapes, easiest first (cells as x,y digit pairs) */
const BANK=["00 01 02 12","00 10 11 21","10 20 01 11 12","00 01 02 12 13","00 10 01 11 02","00 01 02 03 11","00 10 01 02 03 12","00 10 11 12 22 23","00 10 20 21 31 01","00 01 11 12 13 23","00 10 11 21 22 32","10 11 12 13 00 22"].map(s=>s.split(" ").map(c=>[+c[0],+c[1]]));
function rotation(shape){
 const used=new Set([0,1,2,3].map(t=>key(turn(shape,t)))), mirror=shape.map(([x,y])=>[-x,y]);
 const picks=[turn(shape,1+rnd(3))];
 const add=p=>{if(!used.has(key(p))){used.add(key(p));picks.push(norm(p))}};
 shuffle([0,1,2,3]).slice(0,3).forEach(t=>add(turn(mirror,t)));
 while(picks.length<6){ /* near miss: move one square, keeping the shape connected */
  const i=rnd(shape.length), rest=shape.filter((_,j)=>j!==i), [bx,by]=rest[rnd(rest.length)], [dx,dy]=[[1,0],[-1,0],[0,1],[0,-1]][rnd(4)], n=[bx+dx,by+dy];
  if(rest.some(c=>c[0]===n[0]&&c[1]===n[1]))continue;
  const p=[...rest,n], done=[p[0]];
  for(let k=0;k<done.length;k++)for(const c of p)if(!done.includes(c)&&Math.abs(c[0]-done[k][0])+Math.abs(c[1]-done[k][1])===1)done.push(c);
  if(done.length===p.length)add(turn(p,rnd(4)));
 }
 return item("r",poly(shape),picks.map(poly));
}
function build(s){
 seed=s;for(let i=0;i<8;i++)rnd(2);
 const shapes=[0,2,4,6,8,10].map(i=>BANK[i+rnd(2)]);
 const m=l=>()=>matrix(l), n=l=>()=>series(l), e=l=>()=>equation(l), r=i=>()=>rotation(shapes[i]);
 return [
  m("rkc"),n(0),r(0),e(0),m("crk"),n(1),m("dkc"),r(1),n(2),e(1),
  m("rdc"),()=>lineMatrix("or"),n(3),r(2),e(2),m("der"),n(4),m("edd"),r(3),e(3),
  ()=>lineMatrix("xor"),n(5),m("dde"),r(4),n(6),e(4),()=>lineMatrix("and"),r(5),n(7),e(5)
 ].map(f=>f());
}
/* assumed linear scale, not normed on a population */
const scoreOf=raw=>Math.round(Math.min(135,Math.max(70,100+(raw-16)*2.6)));

if(typeof document!=="undefined"){
const MINUTES=25, COUNT=30, BRAND="Nabih";
const app=document.getElementById("app"), sel=document.getElementById("lang");
const BASE=document.body.dataset.base||"", RTL=["ar","fa","ur","he","ckb"];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const fresh=()=>({screen:"home",i:0,seed:1+Math.floor(Math.random()*2147483000),ans:Array(COUNT).fill(null),end:0});
let S=fresh(), Q=[], T={}, lang="en";
try{const old=JSON.parse(store.get("nabih-state"));if(old&&old.ans.length===COUNT){S=old;if(S.screen!=="home")Q=build(S.seed)}}catch{}
const save=()=>store.set("nabih-state",JSON.stringify(S));
const num=n=>n.toLocaleString(lang,{useGrouping:false});
const clock=()=>{const s=Math.max(0,Math.ceil((S.end-Date.now())/1000));return `${String(s/60|0).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`};
const raw=t=>Q.filter((q,i)=>(!t||q.type===t)&&S.ans[i]===q.a).length;
const puzzle=q=>q.type==="m"?`<div class="grid">${q.data.map(c=>`<div class="cell">${c}</div>`).join("")}<div class="cell">?</div></div>`
 :q.type==="s"?`<div class="series">${q.data.map(n=>`<b>${n}</b>`).join("")}<b>?</b></div>`
 :q.type==="e"?`<div class="eq">${q.data.map(r=>`<div>${r}</div>`).join("")}</div>`
 :`<div class="target">${q.data}</div>`;
const kinds=()=>[["▦",T.cm],["123",T.cs],["⟳",T.cr],["▲=?",T.ce]];
const demo=`<div class="grid">${[0,1,2,3,4,5,6,7].map(i=>`<div class="cell">${figure({s:[0,1,2][i/3|0],f:0,n:i%3})}</div>`).join("")}<div class="cell">?</div></div>`;

function render(animate){
 if(S.screen==="home"){
  app.innerHTML=`<section class="hero"><h1>${T.title}</h1><p>${T.lead}</p>${demo}<button class="primary" data-act="start">${T.start}</button>
  <p class="facts">${T.facts}</p></section>
  <div class="kinds">${kinds().map(([i,n])=>`<div><b>${i}</b>${n}</div>`).join("")}</div>
  <p class="muted">${T.note}<br>${T.privacy}</p>`;
 }else if(S.screen==="test"){
  const q=Q[S.i], last=S.i===COUNT-1;
  app.innerHTML=`<div class="top"><span dir="ltr">${num(S.i+1)} / ${num(COUNT)}</span><span id="clock" dir="ltr">${clock()}</span></div>
  <div class="dots">${Q.map((_,i)=>`<button data-go="${i}" aria-label="${i+1}" class="${S.ans[i]!==null?"done":""}" ${i===S.i?'aria-current="step"':""}></button>`).join("")}</div>
  <div class="${animate?"enter":""}"><p style="margin-top:16px;font-weight:500">${{m:T.qm,s:T.qs,r:T.qr,e:T.qe}[q.type]}</p>
  <div class="card">${puzzle(q)}</div>
  <div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-pick="${i}" aria-pressed="${S.ans[S.i]===i}" aria-label="${i+1}">${o}</button>`).join("")}</div></div>
  <div class="nav"><button class="plain" data-act="prev" ${S.i?"":"disabled"}>${T.prev}</button>
  <button class="primary" data-act="${last?"finish":"next"}">${last?T.finish:T.next}</button></div>`;
 }else{
  const r=raw(), iq=scoreOf(r), band=iq<85?T.b1:iq<100?T.b2:iq<115?T.b3:T.b4;
  app.innerHTML=`<div class="card center"><div>${T.result}</div><div class="ring" style="--p:${(iq-70)/65*100}"><span>${iq}</span></div>
  <div class="muted">${T.range}: <span dir="ltr">${Math.max(70,iq-8)}–${iq+8}</span></div><p style="margin:12px 0 0">${band}</p></div>
  <div class="actions"><button class="primary" data-act="share">${T.share}</button><button class="plain" data-act="image">${T.save}</button></div>
  <div class="card"><div class="row"><div><b>${T.correct}</b><b dir="ltr">${num(r)} / ${num(COUNT)}</b></div></div>
  ${[["m",T.cm],["s",T.cs],["r",T.cr],["e",T.ce]].map(([t,n])=>{const all=Q.filter(q=>q.type===t).length;return `<div class="row"><div><span>${n}</span><span dir="ltr">${num(raw(t))} / ${num(all)}</span></div><div class="bar"><i style="width:${raw(t)/all*100}%"></i></div></div>`}).join("")}</div>
  <details class="card"><summary>${T.review}</summary>${Q.map((q,i)=>{const mine=S.ans[i],ok=mine===q.a;return `<div class="card"><div dir="ltr"><b>${i+1}</b> ${ok?"✅":"❌"}</div>${puzzle(q)}
  <div class="pair"><div>${T.yours}<div class="opt ${ok?"good":"bad"}">${mine===null?`<small>${T.none}</small>`:q.opts[mine]}</div></div><div>${T.answer}<div class="opt good">${q.opts[q.a]}</div></div></div>
  ${q.why?`<p class="why">${q.why}</p>`:""}</div>`}).join("")}</details>
  <p class="muted">${T.note}</p><div class="actions"><button class="plain" data-act="again">${T.again}</button></div>`;
 }
}
const url=()=>new URL(BASE+lang+"/",location.href).href;
async function share(btn){
 const text=`${T.result}: ${scoreOf(raw())}\n${T.title}`;
 if(navigator.share){try{await navigator.share({title:BRAND,text,url:url()})}catch{}return}
 try{await navigator.clipboard.writeText(text+"\n"+url());btn.textContent=T.copied}catch{}
}
function saveImage(){
 const c=document.createElement("canvas");c.width=c.height=1080;const g=c.getContext("2d");
 g.fillStyle="#151b33";g.fillRect(0,0,1080,1080);g.textAlign="center";g.direction=RTL.includes(lang)?"rtl":"ltr";
 const text=(t,y,size,color,weight=500)=>{g.fillStyle=color;g.font=`${weight} ${size}px ${getComputedStyle(document.body).fontFamily}`;g.fillText(t,540,y,960)};
 text(BRAND,150,64,"#ffc933",800);text(T.result,300,52,"#f4f5ff");
 g.direction="ltr";text(String(scoreOf(raw())),650,320,"#ffffff",800);
 text(`${raw()} / ${COUNT}`,770,52,"#c3c9e8");
 g.direction=RTL.includes(lang)?"rtl":"ltr";text(T.title,900,46,"#f4f5ff",700);
 g.direction="ltr";text(url().replace(/^https?:\/\//,""),990,32,"#9aa3d0");
 c.toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="nabih-iq.png";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)});
}
app.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.pick!==undefined){S.ans[S.i]=+b.dataset.pick;save();
  app.querySelectorAll(".opts .opt").forEach(o=>o.setAttribute("aria-pressed",o===b));
  app.querySelector(`[data-go="${S.i}"]`).classList.add("done");return}
 const a=b.dataset.act;
 if(a==="share")return share(b);
 if(a==="image")return saveImage();
 if(a==="start"){S=fresh();S.screen="test";S.end=Date.now()+MINUTES*60000;Q=build(S.seed)}
 else if(a==="next")S.i++;else if(a==="prev")S.i--;
 else if(a==="finish")S.screen="result";else if(a==="again")S=fresh();
 else if(b.dataset.go!==undefined)S.i=+b.dataset.go;else return;
 save();render(true);scrollTo(0,0);
});
setInterval(()=>{
 if(S.screen!=="test")return;
 if(Date.now()>=S.end){S.screen="result";save();render();return}
 const c=document.getElementById("clock");if(c)c.textContent=clock();
},500);

/* language: each language has its own page; the root page picks one from the browser */
const codes=Object.keys(I18N);
const fixed=document.body.dataset.lang;
const guess=(navigator.languages||[navigator.language||"en"]).map(l=>l.toLowerCase().split("-")[0]).map(l=>({fil:"tl",iw:"he",in:"id",no:"nb",nn:"nb",ku:"ckb"})[l]||l).find(l=>I18N[l]);
lang=fixed||[store.get("nabih-lang"),guess,"en"].find(l=>I18N[l]);
T={...I18N[lang]};T.facts=T.facts.replace("{q}",num(COUNT)).replace("{m}",num(MINUTES));
document.documentElement.lang=lang;document.documentElement.dir=RTL.includes(lang)?"rtl":"ltr";document.title=`${T.title} | ${BRAND}`;
for(const c of codes)sel.add(new Option(I18N[c].name,c));
sel.value=lang;
sel.addEventListener("change",()=>{store.set("nabih-lang",sel.value);location.href=BASE+sel.value+"/"});
render();
}
