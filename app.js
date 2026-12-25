/* Tiếng Trung 300 từ. Không cần máy chủ: tiến độ nằm trong trình duyệt của máy đang dùng. */
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const view=$('#view'), pop=$('#pop'), sheet=$('#sheet'), au=$('#au');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const L=DATA.L, W=[], BY={};
L.forEach((l,li)=>l.w.forEach((w,i)=>{Object.assign(w,{L:li+1,i,n:W.length});W.push(w);BY[w.h]=w}));
const BLOCKS=W.length/5, REVIEW_MAX=15, GAP=[0,1,2,4,8,16,32,64], KEEP=4; // KEEP: từ mức này coi là đã nhớ

/* ---------- lưu tiến độ ---------- */
const KEY='tt300.v1';
const fresh=()=>({v:1,c:{},days:{},set:{n:1,py:1,wr:1},p0:0,ses:null});
let S=fresh(), canSave=true;
const clean=o=>{ // chỉ nhận dữ liệu đúng khuôn
  const r=fresh(); if(!o||typeof o!=='object'||o.v!==1||!o.c) return null;
  for(const h in o.c) if(BY[h]&&Array.isArray(o.c[h])){const [b,d,s,x]=o.c[h].map(Number);
    if([b,d].every(Number.isFinite)) r.c[h]=[Math.max(1,Math.min(7,b|0)),d|0,s|0,x|0]}
  for(const d in o.days||{}) if(/^\d+$/.test(d)) r.days[d]=o.days[d]|0;
  const s=o.set||{}; r.set={n:[0,1,2].includes(s.n)?s.n:1,py:s.py?1:0,wr:s.wr===0?0:1}; r.p0=o.p0?1:0;
  const q=o.ses; if(q&&Array.isArray(q.q)&&q.q.length&&q.q.every(x=>x&&typeof x.t==='string'&&(!x.w||BY[x.w])&&(!x.l||L[x.l-1]))) r.ses={...q,i:Math.max(0,q.i|0),right:q.right|0,asked:q.asked|0,news:(Array.isArray(q.news)?q.news:[]).filter(h=>BY[h])};
  return r};
try{S=clean(JSON.parse(localStorage.getItem(KEY)))||fresh()}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){canSave=false}};
// Một ngày học kéo dài đến 3 giờ sáng hôm sau
const today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4-3*36e5)/864e5)};
const lv=h=>S.c[h]?S.c[h][0]:0;
const cls=h=>lv(h)>=KEEP?'b':lv(h)?'a':'';
const due=()=>W.filter(w=>S.c[w.h]&&S.c[w.h][1]<=today()).sort((a,b)=>S.c[a.h][1]-S.c[b.h][1]||a.n-b.n);
const nextBlock=(from=0)=>{for(let b=from;b<BLOCKS;b++){const x=W.slice(b*5,b*5+5).filter(w=>!S.c[w.h]);if(x.length)return{b,x}}return null};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];

/* ---------- âm thanh ---------- */
const packs={}, urls={};
const load=k=>packs[k]||(packs[k]=fetch('audio/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{
  for(const id in o){const b=atob(o[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    urls[id]=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}))}
}).catch(()=>{delete packs[k];throw 0}));
const pack=id=>id[0]==='p'?'p':'l'+id.slice(1).split('-')[0];
// iPhone chỉ cho phát tiếng khi lần phát đầu tiên nằm ngay trong cú chạm, mà tiếng thật còn đang tải: phát trước một mẩu im lặng để mở khóa
const moKhoa=()=>{if(!au.src){au.src='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';const p=au.play();p&&p.catch(()=>{})}removeEventListener('click',moKhoa,true)};addEventListener('click',moKhoa,true);
let turn=0, onBtn=null;
const quiet=()=>{turn++;au.pause();onBtn&&onBtn.classList.remove('on');onBtn=null};
const play=(id,rate=1,btn)=>new Promise(res=>{
  quiet();const me=turn;
  const go=()=>{if(me!==turn)return res(false);
    au.src=urls[id];au.playbackRate=rate;au.preservesPitch=au.webkitPreservesPitch=true;
    if(btn){btn.classList.add('on');onBtn=btn}
    const end=ok=>{au.onended=au.onerror=null;if(btn)btn.classList.remove('on');res(ok&&me===turn)};
    au.onended=()=>end(true);au.onerror=()=>end(false);
    const p=au.play();p&&p.catch(()=>end(false));
    au.playbackRate=rate};
  urls[id]?go():load(pack(id)).then(go,()=>{tell('Chưa tải được âm thanh. Kiểm tra mạng rồi thử lại.');res(false)})});
const wid=w=>'w'+w.L+'-'+w.i, sid=w=>'s'+w.L+'-'+w.i;
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.5v-15L8 9H4zm11.5-.8v7.6a4.5 4.5 0 000-7.6zm0-4v2.2a6.5 6.5 0 010 11.2v2.2a8.6 8.6 0 000-15.6z"/></svg>';
const say=(id,sm,label='Nghe')=>`<button class="say ${sm?'sm':''}" data-say="${id}" aria-label="${label}">${ICON}</button>`;

/* ---------- mảnh giao diện ---------- */
const PU='，。？！、';
const sen=(s,hl)=>`<div class="sen ${S.set.py?'':'nopy'}" lang="zh-Hans">`+s.map(([h,p])=>p?
  `<button class="tk ${h===hl?'hl':''}" data-tk="${h}" data-p="${esc(p)}"><i lang="vi">${esc(p)}</i><span class="zh">${h}</span></button>`:
  `<span class="pu zh">${h}</span>`).join('')+'</div>';
let popT;const tell=(html,ms=3200)=>{pop.innerHTML=html;pop.hidden=false;clearTimeout(popT);popT=setTimeout(()=>pop.hidden=true,ms)};
const color=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
let strokes;const strokeData=()=>strokes||(strokes=fetch('strokes.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{strokes=null;throw 0}));
const writers=(box,word,{size,hero,auto=true}={})=>{ // vẽ chữ theo nét, chạm vào để xem lại thứ tự nét
  const cs=[...word];size=size||Math.min(170,Math.floor((Math.min(innerWidth,640)-48-6*cs.length)/cs.length));
  box.innerHTML=cs.map(c=>`<div class="tz" role="img" aria-label="Chữ ${c}" style="width:${size+4}px;height:${size+4}px"></div>`).join('');
  const fallback=()=>$$('.tz',box).forEach((d,i)=>{d.innerHTML=`<span class="zh" style="font-size:${size*.8}px;line-height:${size}px;display:block;text-align:center">${cs[i]}</span>`});
  if(!window.HanziWriter){fallback();return}
  const ws=[];
  strokeData().then(d=>{
    if(!box.isConnected)return;
    $$('.tz',box).forEach((el,i)=>ws.push(HanziWriter.create(el,cs[i],{width:size,height:size,padding:size*.06,
      strokeColor:hero?'#ffffff':color('--stroke'),outlineColor:hero?'rgba(255,255,255,.22)':color('--soft'),strokeAnimationSpeed:1.6,delayBetweenStrokes:90,
      charDataLoader:(c,ok)=>ok(d[c])})));
    const run=async()=>{for(const w of ws)await w.hideCharacter({duration:0});for(const w of ws){if(!box.isConnected)return;await w.animateCharacter()}};
    if(auto&&!calm)run();box.onclick=run}).catch(fallback)};
const wordCard=(w,big=true)=>`<div class="big"><div class="tzs" data-wr="${w.h}"></div>
  <div class="py">${esc(w.p)}</div><div class="mean">${esc(w.m)}</div>${w.hv?`<div class="hv">Hán Việt: ${esc(w.hv)}</div>`:''}
  <div style="display:flex;gap:12px">${say(wid(w))}<button class="say sm" data-say="${wid(w)}" data-slow="1" aria-label="Nghe chậm" style="font-size:15px;font-weight:800">chậm</button></div></div>
  <div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center">${say(sid(w),1,'Nghe câu ví dụ')}<div>${sen(w.s,w.h)}<div class="mut">${esc(w.v)}</div></div></div>`;
const paint=(r=view)=>$$('[data-wr]',r).forEach(b=>writers(b,b.dataset.wr));
const openSheet=w=>{const c=S.c[w.h];
  sheet.innerHTML=`<div class="in">${wordCard(w)}<p class="mut">Bài ${w.L}. ${c?(c[1]<=today()?'Đến lượt ôn hôm nay.':`Ôn lại sau ${c[1]-today()} ngày.`):'Chưa học.'}</p><button class="btn line" data-a="close">Đóng</button></div>`;
  sheet.hidden=false;paint(sheet);$('.btn',sheet).focus();play(wid(w))};
const closeSheet=()=>{sheet.hidden=true;sheet.innerHTML='';quiet()};

/* ---------- soạn một buổi học ---------- */
const SAME=[['汉语','中文'],['这儿','这里','这边'],['那儿','那里','那边'],['哪儿','哪里'],['元','块'],['号','日','天'],['星期天','星期日'],['他们','她们','它们'],['睡','睡觉'],['看书','读书'],
 ['学','学习'],['二','两'],['很','非常','真','太'],['饭','米饭'],['点','小时'],['分','分钟'],['会','能','可以'],['一些','一点儿','些','有些'],['有的','有些'],['早','早上','上午'],['晚','晚上'],
 ['下雨','雨'],['说','说话'],['读','读书','看'],['看','看见'],['听','听见'],['病','生病'],['商店','店'],['字','汉字'],['电话','打电话'],['外','外边'],['见','看见'],['个','口'],['请问','问'],['吧','吗','呢'],
 ['怎么','怎么样'],['小学生','学生','中学生','大学生'],['想','要'],['做','做饭'],['不','没有','不要'],['没事','没关系','不客气'],['国','中国'],['人','家人'],['认识','知道','会'],['孩子','小朋友'],['在','正在'],['女','女士'],['回','来','去','到'],['多','很'],['好','好吃','好看','好听','好玩儿']];
const clash=(a,b)=>a.h===b.h||a.m===b.m||a.p.toLowerCase()===b.p.toLowerCase()||SAME.some(g=>g.includes(a.h)&&g.includes(b.h));
const others=w=>{const near=W.filter(x=>Math.abs(x.L-w.L)<=(w.L<3?3:2)||S.c[x.h]);const r=[];
  for(const x of shuffle(near)){if(!clash(x,w)&&!r.some(y=>clash(x,y)))r.push(x);if(r.length===3)break}return r};
const canOrder=w=>{const t=w.s.filter(x=>x[1]);return t.length>=3&&t.length<=8&&!w.s.some(([h,p])=>'，、'.includes(h)&&!p)&&!NOORDER.has(w.h)};
const NOORDER=new Set(['和','起床','晚饭','午饭','早饭','半','上班','上课','上学','小学生','前','后','有些','汉语','茶','热','冷','零','下课','一','三','四','五','六','七','八','九','十','两','桌子']);
const canTone=w=>w.tv.length===3&&!/[一不]/.test(w.h);
const canWrite=w=>S.set.wr&&w.h.length<=2;
const kindFor=(w,b)=>{const k=b<=1?['h2m','a2h']:b===2?['a2h','m2h',canTone(w)?'tone':'h2m']:b===3?['m2h',canOrder(w)?'order':'a2h',canTone(w)?'tone':'m2h']:['flash','flashr',canOrder(w)?'order':'flash'];return pick(k)};
const newSteps=x=>{ // giới thiệu xen kẽ với hỏi lại, rồi một vòng khó hơn
  const q=[];x.forEach((w,i)=>{q.push({t:'intro',w:w.h});if(i)q.push({t:'q',k:'h2m',w:x[i-1].h})});
  q.push({t:'q',k:'h2m',w:x[x.length-1].h});
  shuffle(x).forEach((w,i)=>q.push({t:'q',k:i%2?'m2h':'a2h',w:w.h}));
  const o=shuffle(x.filter(canOrder)).slice(0,2),n=shuffle(x.filter(canTone)).slice(0,1),r=shuffle(x.filter(canWrite)).slice(0,2);
  return q.concat(n.map(w=>({t:'q',k:'tone',w:w.h})),r.map(w=>({t:'q',k:'write',w:w.h})),o.map(w=>({t:'q',k:'order',w:w.h})))};
const HEAVY=30; // tồn quá số này thì buổi đó chỉ ôn, chưa thêm từ mới
const build=blocks=>{const all=due(),heavy=all.length>HEAVY;if(heavy)blocks=0;
  let q=all.slice(0,blocks?REVIEW_MAX:REVIEW_MAX+5).map(w=>({t:'q',k:kindFor(w,lv(w.h)),w:w.h,rv:1}));const news=[];let from=0;
  for(let i=0;i<blocks;i++){const n=nextBlock(from);if(!n)break;from=n.b+1;news.push(...n.x.map(w=>w.h));
    q=q.concat(newSteps(n.x),[n.b%2?{t:'dial',l:(n.b>>1)+1}:{t:'gram',l:(n.b>>1)+1}])}
  return{q,i:0,news,right:0,asked:0,day:today()}};
const minutes=s=>Math.max(2,Math.round(s.q.reduce((a,x)=>a+(x.t==='intro'?24:x.t==='gram'?45:x.t==='dial'?60:x.k==='write'?22:x.k==='order'?18:10),0)/60));
const packsFor=s=>[...new Set(s.q.map(x=>'l'+(x.l||BY[x.w].L)))];

/* ---------- chấm và lên lịch ôn ---------- */
const grade=(w,g)=>{ // g: 0 quên, 1 lơ mơ, 2 nhớ
  const c=S.c[w.h]||(S.c[w.h]=[1,today()+1,0,0]);c[2]++;
  if(g===2)c[0]=Math.min(7,c[0]+1);else if(g===0){c[0]=Math.max(1,c[0]-2);c[3]++}
  c[1]=today()+(g===2?GAP[c[0]]:1)};
const learn=(h,known)=>{if(!S.c[h])S.c[h]=known?[KEEP,today()+GAP[KEEP],1,0]:[1,today()+1,1,0]};

/* ---------- màn hình buổi học ---------- */
let cur=null, warm=null;
const start=async s=>{S.ses=s;save();view.className='full';$('#tabs').hidden=true;
  view.innerHTML='<p class="boot" id="ld">Đang tải âm thanh…</p>';
  const p=packsFor(s);let n=0;
  const slow=new Promise(r=>setTimeout(r,12000));
  await Promise.race([slow,Promise.all(p.map(k=>load(k).catch(()=>{}).then(()=>{const e=$('#ld');if(e)e.textContent=`Đang tải âm thanh ${++n}/${p.length}`})))]);
  step()};
const frame=(body,foot='')=>{const s=S.ses;
  view.innerHTML=`<div class="ses"><header><button class="x" data-a="quit" aria-label="Thoát, lần sau học tiếp">×</button><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${s.q.length}" aria-valuenow="${s.i}"><i style="width:${s.i/s.q.length*100}%"></i></div></header><div class="body">${body}</div><footer id="ft">${foot}</footer></div>`;
  paint()};
const NEXT='<button class="btn" data-a="next">Tiếp</button>';
const step=()=>{quiet();pop.hidden=true;const s=S.ses;if(!s)return route();if(s.i>=s.q.length)return finish();
  const x=s.q[s.i],w=x.w&&BY[x.w];cur={x,w,locked:false};save();
  if(x.t==='intro'){frame(`<p class="ask">Từ mới</p>${wordCard(w)}`,`${NEXT}<button class="txt" data-a="known">Mình biết từ này rồi</button>`);play(wid(w));return}
  if(x.t==='gram'){const g=L[x.l-1].g;frame(`<p class="mut">Ngữ pháp bài ${x.l}</p><h2>${esc(g.t)}</h2>${g.x.map(p=>`<p>${esc(p)}</p>`).join('')}<div class="dl">${L[x.l-1].w.filter(w=>S.c[w.h]).slice(0,3).map(w=>`<div class="ln B">${say(sid(w),1)}<div>${sen(w.s)}<div class="mut">${esc(w.v)}</div></div></div>`).join('')}</div>`,NEXT);return}
  if(x.t==='dial'){frame(`<p class="ask">Hội thoại bài ${x.l}. Nghe trước, rồi mở nghĩa để kiểm tra.</p>${dialog(x.l,true)}`,NEXT);return}
  quiz(x,w)};
const dialog=(l,hide)=>`<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn line" style="flex:1" data-dall="${l}">Nghe cả đoạn</button><button class="btn line" style="flex:1" data-a="vi">${hide?'Hiện nghĩa':'Ẩn nghĩa'}</button></div>
  <div class="dl ${hide?'novi':''}">${L[l-1].d.map((d,j)=>`<div class="ln ${d.r}" data-ln="${j}">${say(`d${l}-${j}`,1,'Nghe câu này')}<div>${sen(d.s)}<div class="vi">${esc(d.v)}</div></div></div>`).join('')}</div>`;
const Z=h=>`<span class="zh" lang="zh-Hans">${h}</span>`;
const quiz=(x,w)=>{const k=x.k;
  const opts=(list,f,two)=>`<div class="opts ${two?'two':''}">${list.map((o,i)=>`<button class="opt" data-o="${i}">${f(o)}</button>`).join('')}</div>`;
  if(k==='h2m'||k==='a2h'||k==='m2h'){const list=shuffle([w,...others(w)]);cur.right=list.indexOf(w);
    if(k==='h2m')frame(`<p class="ask">Từ này nghĩa là gì?</p><div class="q">${Z(w.h)}</div>${opts(list,o=>esc(o.m))}`);
    if(k==='a2h'){frame(`<p class="ask">Nghe rồi chọn chữ</p><div class="q">${say(wid(w))}</div>${opts(list,o=>Z(o.h),1)}`);play(wid(w))}
    if(k==='m2h')frame(`<p class="ask">Chọn chữ có nghĩa này</p><div class="q"><span class="vi">${esc(w.m)}</span></div>${opts(list,o=>Z(o.h),1)}`)}
  if(k==='tone'){const list=shuffle([w.p,...w.tv]);cur.right=list.indexOf(w.p);
    frame(`<p class="ask">Nghe và chọn đúng thanh điệu</p><div class="q"><div>${Z(w.h)}<div style="margin-top:10px">${say(wid(w))}</div></div></div>${opts(list,o=>`<b>${esc(o)}</b>`,1)}`);play(wid(w))}
  if(k==='order'){const t=w.s.filter(a=>a[1]);cur.ans=t.map(a=>a[0]);cur.tiles=shuffle(t);
    if(cur.tiles.map(a=>a[0]).join()===cur.ans.join())cur.tiles.push(cur.tiles.shift());cur.put=[];
    frame(`<p class="ask">Xếp thành câu</p><p style="font-size:22px">${esc(w.v)}</p><div class="slot" id="slot"></div><div class="tiles" id="tiles"></div>`,'<button class="btn" data-a="check" disabled>Kiểm tra</button>');drawTiles()}
  if(k==='flash'||k==='flashr'){const r=k==='flashr';
    frame(`<p class="ask">${r?'Tự nói từ này bằng tiếng Trung, rồi mở đáp án':'Tự nhớ cách đọc và nghĩa, rồi mở đáp án'}</p><div class="q">${r?`<span class="vi">${esc(w.m)}</span>`:Z(w.h)}</div><div id="ans"></div>`,'<button class="btn" data-a="show">Hiện đáp án</button>')}
  if(k==='write'){frame(`<p class="ask">Viết chữ bằng ngón tay, đúng thứ tự nét</p><div class="big"><div class="py">${esc(w.p)}</div><div class="mean">${esc(w.m)}</div><div id="wq"></div><p class="mut" id="wn">Sai 2 lần app sẽ hiện nét gợi ý.</p></div>`,'<button class="txt" data-a="skip">Bỏ qua lần này</button>');play(wid(w));writeQuiz([...w.h],0,0)}};
const writeQuiz=(cs,i,miss)=>{const box=$('#wq'),me=cur;if(!box)return;
  if(i>=cs.length)return result(true,miss?`Có ${miss} nét chưa đúng, lần sau sẽ quen tay hơn.`:'Đúng hết các nét.');
  const size=Math.min(270,innerWidth-60,innerHeight-400>180?innerHeight-400:200);
  box.innerHTML=`<div class="tz" style="width:${size+4}px;height:${size+4}px"></div>`;
  strokeData().then(d=>{if(cur!==me||!box.isConnected)return;
    const w=HanziWriter.create($('.tz',box),cs[i],{width:size,height:size,padding:size*.06,showCharacter:false,showOutline:true,strokeColor:color('--stroke'),outlineColor:color('--soft'),drawingColor:color('--seal'),highlightColor:color('--seal'),drawingWidth:14,charDataLoader:(c,ok)=>ok(d[c])});
    me.writer=w;w.quiz({showHintAfterMisses:2,leniency:1.25,onComplete:r=>setTimeout(()=>cur===me&&writeQuiz(cs,i+1,miss+r.totalMistakes),500)})}).catch(()=>{$('#wn').textContent='Chưa tải được dữ liệu nét chữ. Bấm bỏ qua để học tiếp.'})};
const drawTiles=()=>{$('#slot').innerHTML=cur.put.map((t,i)=>`<button class="tile zh" lang="zh-Hans" data-un="${i}">${cur.tiles[t][0]}</button>`).join('');
  $('#tiles').innerHTML=cur.tiles.map((t,i)=>`<button class="tile zh ${cur.put.includes(i)?'used':''}" lang="zh-Hans" data-tile="${i}" ${cur.put.includes(i)?'disabled':''}>${t[0]}</button>`).join('');
  const b=$('[data-a=check]');if(b)b.disabled=cur.put.length!==cur.tiles.length};
const TIME=new Set(['今天','明天','昨天','早上','上午','中午','下午','晚上','现在','星期天','去年','今年','明年','白天']);
const PRON=new Set(['我','你','他','她','我们','你们','他们','她们','您']);
const norm=a=>{a=[...a];if(PRON.has(a[0])){let n=1;while(TIME.has(a[n]))n++;if(n>1)a=[...a.slice(1,n),a[0],...a.slice(n)]}return a.join('|')};
const result=(ok,extra='')=>{if(cur.locked)return;cur.locked=true;const {x,w}=cur,s=S.ses;
  if(x.k!=='write'){s.asked++;if(ok)s.right++;
    if(x.rv&&!x.again)grade(w,ok?2:0);
    if(!ok&&(x.again||0)<2)s.q.splice(Math.min(s.q.length,s.i+4),0,{...x,k:x.k==='order'||x.k==='tone'?x.k:pick(['h2m','a2h']),again:(x.again||0)+1})}
  const f=$('#ft');f.className=ok?'ok':'no';
  const line=x.k==='order'?`${w.s.map(a=>a[0]).join('')}`:`${w.h}`;
  f.innerHTML=`<div class="fb"><b>${ok?'Đúng':'Chưa đúng'}</b> ${extra?esc(extra):''}<div>${Z(line)} ${x.k==='order'?'':`<b style="color:inherit">${esc(w.p)}</b> ${esc(w.m)}`}</div></div>${NEXT}`;
  s.i++;save();$('.btn',f).focus({preventScroll:true});
  if(x.k!=='a2h'&&x.k!=='tone'&&x.k!=='write'||!ok)play(x.k==='order'?sid(w):wid(w))};
const finish=()=>{const s=S.ses;S.ses=null;if(!s.drill)S.days[today()]=(S.days[today()]||0)+1;save();
  const kept=W.filter(w=>lv(w.h)>=KEEP).length,tom=W.filter(w=>S.c[w.h]&&S.c[w.h][1]<=today()+1).length,more=nextBlock();
  view.className='full';$('#tabs').hidden=true;
  view.innerHTML=`<section class="done">${s.news.length?`<div class="zh" lang="zh-Hans">${s.news.join('　')}</div>`:''}<h1>Xong rồi, cất máy thôi</h1>
   <p>${s.news.length?`Thêm ${s.news.length} từ mới. `:''}${s.asked?`Đúng ${s.right}/${s.asked} câu. `:''}Tổng cộng bạn đã học ${Object.keys(S.c).length}/300 từ${kept?`, nhớ chắc ${kept} từ`:''}.</p>
   <p>${tom?`Mai có ${tom} từ cần ôn.`:''}</p><button class="btn seal" data-a="home">Xong</button>${more?'<button class="btn line" data-a="more">Học thêm 5 từ</button>':''}</section>`;scrollTo(0,0)};

/* ---------- các trang ---------- */
const PG={};
PG['hom-nay']=()=>{const d=due().length,doneToday=S.days[today()],nb=nextBlock(),s=S.ses,n=Object.keys(S.c).length,kept=W.filter(w=>lv(w.h)>=KEEP).length;
  const plan=s||build(doneToday?0:S.set.n), news=plan.news, rv=Math.min(d,news.length?REVIEW_MAX:REVIEW_MAX+5);
  const hero=s?BY[(s.q.slice(s.i).find(x=>x.w)||s.q.find(x=>x.w)||{w:'好'}).w]:news.length?BY[news[0]]:nb?nb.x[0]:BY['好'];
  const nothing=!s&&!plan.q.length;
  const title=s?'Học tiếp buổi đang dở':doneToday&&(!rv||nothing)?'Hôm nay xong rồi':nothing?'Hôm nay không có gì phải ôn':doneToday?'Còn vài từ cần ôn':'Buổi hôm nay';
  const parts=[];if(!s){if(rv)parts.push(`ôn ${rv} từ`);if(news.length)parts.push(`học ${news.length} từ mới`)}
  const sub=s?`Còn ${s.q.length-s.i} bước nữa.`:parts.length?`${parts.join(', ')}, khoảng ${minutes(plan)} phút.${d>HEAVY?` Đang tồn ${d} từ cũ nên hôm nay chưa thêm từ mới.`:''}`:nb?'Cất máy đi, mai học tiếp. Muốn học thêm thì vẫn được.':'Bạn đã học hết 300 từ.';
  view.innerHTML=`<section class="hero"><div class="pad"><div class="top"><span>${n?`Đã học ${n}/300 từ`:'300 từ HSK 1'}</span><span>${Object.keys(S.days).length?`${Object.keys(S.days).length} ngày đã học`:'Bắt đầu từ số 0'}</span></div>
   <div class="mid"><div class="tzs" id="hw"></div><div><h1>${title}</h1><p>${sub.charAt(0).toUpperCase()+sub.slice(1)}</p></div></div>
   ${s?'<button class="btn seal" data-a="resume">Học tiếp</button>':nothing?(nb?'<button class="btn line" data-a="more">Học thêm 5 từ</button>':''):'<button class="btn seal" data-a="go">Bắt đầu</button>'}
   ${!S.p0&&n<10?'<a class="txt" href="#bai-0" style="text-align:center">Chưa biết pinyin và thanh điệu? Xem bài 0 trước, 5 phút</a>':''}</div></section>
   <section class="sec pad"><div class="nums"><div><b>${n}</b>đã học</div><div><b>${kept}</b>nhớ chắc</div><div><b>${d}</b>chờ ôn</div></div></section>
   ${news.length?`<section class="sec pad"><h2>Từ mới trong buổi này</h2><div class="five">${news.map(h=>row(BY[h])).join('')}</div></section>`:''}
   <section class="sec pad"><h2>Bảng 300 từ</h2><p class="mut">Ô nhạt là đang học, ô đậm là đã nhớ chắc.</p><div class="wall zh" lang="zh-Hans" role="img" aria-label="Đã học ${n} trên 300 từ">${W.map(w=>`<span class="${cls(w.h)}">${w.h[0]}</span>`).join('')}</div></section>
   ${canSave?'':'<p class="pad" style="color:var(--no)">Trình duyệt này đang chặn lưu tiến độ. Hãy mở app ngoài chế độ ẩn danh.</p>'}`;
  const cs=[...hero.h].length;writers($('#hw'),hero.h,{hero:1,size:Math.min(innerHeight*.27,230,(Math.min(innerWidth,700)-60)/cs)})};
const row=w=>`<button class="row" data-w="${w.h}"><span class="zh" lang="zh-Hans">${w.h}</span><span>${esc(w.p)}<small>${esc(w.m)}</small></span><span class="lv ${cls(w.h)}" title="${['Chưa học','Đang học','Nhớ chắc'][cls(w.h)==='b'?2:cls(w.h)?1:0]}"></span></button>`;
PG['bai-hoc']=()=>{view.innerHTML=`<div class="pad"><div class="head"><h1>Bài học</h1></div>
  <button class="les" data-go="#bai-0"><b>0</b><div><h3>Pinyin và 4 thanh điệu</h3><div class="mut">Nên xem trước bài 1, khoảng 5 phút</div></div></button>
  ${L.map((l,i)=>{const n=l.w.filter(w=>S.c[w.h]).length;return`<button class="les" data-go="#bai-${i+1}"><b>${i+1}</b><div><h3>${esc(l.t)}</h3><div class="strip zh" lang="zh-Hans">${l.w.map(w=>`<span class="${S.c[w.h]?'b':''}">${w.h}</span>`).join('')}</div></div>${n?`<div class="bar"><i style="width:${n*10}%"></i></div>`:''}</button>`}).join('')}</div>`};
const lesson=n=>{const l=L[n-1];load('l'+n).catch(()=>{});
  view.innerHTML=`<div class="pad"><div class="head"><button class="back" data-go="#bai-hoc" aria-label="Về danh sách bài">‹</button><h1>${esc(l.t)}</h1></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0"><button class="btn" data-drill="${n}">Luyện bài này</button><button class="btn line" data-lall="${n}">Nghe cả bài</button></div>
  <div class="five">${l.w.map(row).join('')}</div>
  <section class="note"><h2>${esc(l.g.t)}</h2>${l.g.x.map(p=>`<p>${esc(p)}</p>`).join('')}</section>
  <section class="note" style="display:grid;gap:12px"><h2>Hội thoại</h2>${dialog(n,false)}</section>
  ${n<30?`<p style="padding:20px 0"><a class="txt" href="#bai-${n+1}">Bài ${n+1}: ${esc(L[n].t)}</a></p>`:''}</div>`};
/* bài 0 */
const TN=[['mā','ma1','Thanh 1','Cao và giữ ngang, kéo dài. Giống "ma" nhưng cao giọng hơn.','M8 16 L92 16'],['má','ma2','Thanh 2','Đi lên, như hỏi lại "hả?". Gần giống dấu sắc.','M8 48 L92 14'],['mǎ','ma3','Thanh 3','Xuống thấp rồi nhích lên. Gần giống dấu hỏi.','M8 38 Q40 74 56 62 T92 30'],['mà','ma4','Thanh 4','Rơi từ cao xuống, nhanh và dứt khoát, như ra lệnh. Không kéo dài như dấu huyền.','M8 12 L92 62']];
const SND=[['zh, ch, sh, r','Cong đầu lưỡi lên. zh gần "tr", ch cũng "tr" nhưng bật hơi mạnh, sh gần "s" nặng, r cong lưỡi và không rung. Chữ i đi sau đọc như "ư".',['zhi1','chi1','shi1','ri4']],
 ['z, c, s','Lưỡi thẳng, chạm sau răng. z gần "ch" nhẹ đầu lưỡi, c giống z nhưng bật hơi mạnh, s gần "x". Chữ i đi sau cũng đọc như "ư".',['zi1','ci1','si1']],
 ['j, q, x','Mặt lưỡi áp lên vòm miệng, miệng cười. j gần "ch", q là j bật hơi mạnh, x gần "x". Chữ i đi sau đọc là "i" bình thường.',['ji1','qi1','xi1']],
 ['b/p, d/t, g/k','Cặp nào cũng vậy: chữ đầu không bật hơi, chữ sau bật hơi. b đọc như "p" trong "pin", d như "t", g như "c", t như "th".',['ba1','pa1','da1','ta1','ga1','ka1']],
 ['ü','Chu môi như "u" nhưng đọc "i", gần giống "uy". Sau j, q, x, y thì viết là u mà vẫn đọc ü.',['nü3','lü4','yu2','ju1','qu4','xu1']]];
const mark=s=>{const b=s.slice(0,-1),t=+s.slice(-1),m={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};const v=[...b].find(c=>'aeo'.includes(c))||[...b].reverse().find(c=>m[c]);return b.replace(v,m[v][t-1])};
const pid=s=>'p-'+s.replace('ü','v');
const POOL=W.filter(w=>w.h.length===1&&/[āáǎàēéěèīíǐìōóǒòūúǔùǚ]/.test(w.p)&&!'一不'.includes(w.h));
const toneOf=p=>{for(const c of p.normalize('NFD')){const i='\u0304\u0301\u030c\u0300'.indexOf(c);if(i>=0)return i}return 4};
let tq=null;
const bai0=()=>{load('p').catch(()=>{});
  view.innerHTML=`<div class="pad"><div class="head"><button class="back" data-go="#bai-hoc" aria-label="Về danh sách bài">‹</button><h1>Pinyin và 4 thanh điệu</h1></div>
  <p>Pinyin là cách ghi âm đọc bằng chữ cái. Mỗi tiếng có một thanh điệu, đọc sai thanh là thành từ khác. Chạm từng ô để nghe, rồi bắt chước thành tiếng.</p>
  <div class="tones" style="margin-top:14px">${TN.map(t=>`<button class="tone" data-say="p-${t[1]}"><svg viewBox="0 0 100 76" aria-hidden="true"><path d="${t[4]}"/></svg><b>${t[0]}</b><span>${t[2]}</span></button>`).join('')}</div>
  ${TN.map(t=>`<p style="margin-top:10px"><b>${t[2]}.</b> ${esc(t[3])}</p>`).join('')}
  <p style="margin-top:10px"><b>Thanh nhẹ.</b> Không có dấu, đọc ngắn và nhẹ, như tiếng thứ hai của "māma".</p>
  <section class="note"><h2>Nghe đoán thanh</h2><div id="tq"></div></section>
  <section class="note"><h2>Âm dễ nhầm với tiếng Việt</h2>${SND.map(s=>`<p style="margin-top:16px"><b style="font-size:22px">${s[0]}</b><br>${esc(s[1])}</p><div class="sy">${s[2].map(x=>`<button data-say="${pid(x)}">${mark(x)}</button>`).join('')}</div>`).join('')}</section>
  <section class="note"><h2>Ba chỗ thanh điệu tự đổi</h2><p>Hai thanh 3 đi liền nhau thì tiếng trước đọc thành thanh 2: nǐ hǎo đọc là ní hǎo.</p><p>不 (bù) đứng trước thanh 4 thì đọc bú: bú shì.</p><p>一 (yī) đứng trước thanh 4 đọc yí, trước thanh khác đọc yì. Khi đếm số vẫn là yī. App đã ghi 不 và 一 theo đúng cách đọc trong câu.</p></section>
  <div style="padding:24px 0"><button class="btn seal" data-a="p0">Xong bài 0</button></div></div>`;askTone(true)};
const askTone=first=>{const w=pick(POOL);tq={w,a:toneOf(w.p),done:false,right:first?0:tq.right,n:first?0:tq.n};
  $('#tq').innerHTML=`<div style="display:flex;align-items:center;gap:14px;margin:10px 0">${say(wid(w))}<span id="tqm">Bấm loa, nghe rồi chọn thanh.</span></div><div class="opts" style="grid-template-columns:repeat(4,1fr)">${[1,2,3,4].map((n,i)=>`<button class="opt" style="text-align:center;font-weight:800" data-tn="${i}">${n}</button>`).join('')}</div>`;
  if(!first)play(wid(w))};
/* tra từ */
const bare=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
const IDX=W.map(w=>[w,w.h,bare(w.p).replace(/[ ']/g,''),bare(w.m),bare(w.hv)]);
let qs='';
PG['tra-tu']=()=>{view.innerHTML=`<div class="pad"><div class="head"><h1>Tra từ</h1></div><input id="find" type="search" placeholder="Gõ chữ Hán, pinyin hoặc tiếng Việt" autocomplete="off" aria-label="Tìm từ"><div class="five" id="res"></div></div>`;
  const f=$('#find');f.value=qs;const run=()=>{qs=f.value;const q=bare(qs.trim()),qq=q.replace(/[ ']/g,'');
    const r=!q?W:IDX.filter(x=>x[1].includes(qs.trim())||x[2].startsWith(qq)||x[3].includes(q)||x[4].includes(q)).map(x=>x[0]);
    $('#res').innerHTML=r.length?r.slice(0,q?60:300).map(row).join(''):'<p class="mut" style="padding:20px 0">Không có từ này trong 300 từ HSK 1. Thử gõ ngắn hơn.</p>'};
  f.oninput=run;run()};
/* cài đặt */
const alone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const PACKS=['p',...L.map((_,i)=>'l'+(i+1))], CACHE='tt300-audio-1';
const canOff=window.top===window&&'serviceWorker'in navigator&&'caches'in window&&/^https?:$/.test(location.protocol);
let off={n:0,busy:false,err:false}, installEv=null;
const offText=()=>off.n>=PACKS.length?'Đã tải đủ. App chạy được khi không có mạng.':off.err?`Mới tải ${off.n}/${PACKS.length} phần. Cần có mạng để tải nốt.`:`Đang tải ${off.n}/${PACKS.length} phần, giữ mạng thêm chút nữa.`;
const fetchAll=async()=>{if(!canOff||off.busy)return;off.busy=true;off.err=false;
  try{await navigator.serviceWorker.ready;const c=await caches.open(CACHE);off.n=0;
    for(const k of PACKS){const u='audio/'+k+'.json';if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r)}off.n++;const e=$('#off');if(e)e.textContent=offText()}
  }catch(e){off.err=true;const x=$('#off');if(x)x.textContent=offText()}off.busy=false};
const seg=(k,o)=>`<div class="seg">${o.map(([v,t])=>`<button data-set="${k}" data-v="${v}" aria-pressed="${S.set[k]===v}">${t}</button>`).join('')}</div>`;
PG['cai-dat']=()=>{view.innerHTML=`<div class="pad"><div class="head"><h1>Cài đặt</h1></div>
  <div class="set"><h2>Mỗi buổi học thêm</h2>${seg('n',[[0,'Chỉ ôn'],[1,'5 từ'],[2,'10 từ']])}<p class="mut">5 từ mất khoảng 10 phút. Lỡ vài ngày cũng không sao: mỗi buổi chỉ ôn tối đa ${REVIEW_MAX+5} từ, tồn nhiều quá thì app tạm dừng thêm từ mới.</p></div>
  <div class="set"><h2>Pinyin trên câu ví dụ</h2>${seg('py',[[1,'Luôn hiện'],[0,'Chạm mới hiện']])}</div>
  <div class="set"><h2>Tập viết trong buổi học</h2>${seg('wr',[[1,'Có'],[0,'Không']])}</div>
  ${canOff?`<div class="set"><h2>Dùng khi mất mạng</h2><p id="off">${offText()}</p>${alone()?'':`<p>Nên cài app ra màn hình chính để mở nhanh và giữ tiến độ:</p>${installEv?'<button class="btn" data-a="install">Cài lên máy</button>':''}<ol class="steps"><li><b>iPhone:</b> mở bằng Safari, bấm nút Chia sẻ, chọn "Thêm vào MH chính".</li><li><b>Android:</b> mở bằng Chrome, bấm nút ba chấm, chọn "Thêm vào màn hình chính" hoặc "Cài đặt ứng dụng".</li></ol>`}</div>`
   :`<div class="set"><h2>Dùng khi mất mạng</h2><p>Bản đang mở là bản chạy thử, cần có mạng.</p></div>`}
  <div class="set"><h2>Chuyển tiến độ sang máy khác</h2><p class="mut">Tiến độ chỉ nằm trên máy này. Chép mã dưới đây rồi dán vào app ở máy kia.</p><button class="btn line" data-a="copy">Chép mã tiến độ</button><textarea id="code" aria-label="Mã tiến độ" placeholder="Dán mã tiến độ vào đây"></textarea><button class="btn line" data-a="paste">Nạp mã đã dán</button></div>
  <div class="set"><h2>Học lại từ đầu</h2><button class="btn line" data-a="wipe">Xóa tiến độ</button></div>
  <div class="set"><h2>Nguồn</h2><p class="mut">Danh sách từ: HSK 3.0 cấp 1 (bản 300 từ). Giọng đọc từ: Audio-cmn của Yue Tan, Chen Wang, Nicolas Vion và Hugo Lopez, giấy phép CC BY-SA 4.0, đã cắt và nén lại. Câu, hội thoại và một số từ dùng giọng máy Kokoro. Nét chữ: Hanzi Writer và Make Me a Hanzi (Arphic Public License). Phông chữ: Alegreya Sans.</p></div></div>`};

/* ---------- điều hướng ---------- */
const route=()=>{quiet();cur=null;closeSheet();const h=location.hash.slice(1)||'hom-nay';view.className='';$('#tabs').hidden=false;
  const m=h.match(/^bai-(\d+)$/),t=m?'bai-hoc':PG[h]?h:'hom-nay';
  $$('#tabs a').forEach(a=>a.dataset.t===t?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(m&&m[1]==='0')bai0();else if(m&&L[m[1]-1])lesson(+m[1]);else PG[t]();
  scrollTo(0,0)};
const go=h=>{if(location.hash===h)route();else location.hash=h};
const sequence=async(ids,mark)=>{for(let i=0;i<ids.length;i++){mark&&mark(i);const ok=await play(ids[i],1);if(!ok)break;const me=turn;await new Promise(r=>setTimeout(r,450));if(me!==turn)break}mark&&mark(-1)};
const encode=()=>btoa(unescape(encodeURIComponent(JSON.stringify({...S,ses:null})))), decode=t=>clean(JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s/g,''))))));
const ACT={
  go:()=>start(build(S.days[today()]?0:S.set.n)), resume:()=>start(S.ses),
  more:()=>{const s=build(1);const n=nextBlock();if(!s.news.length&&n){s.news=n.x.map(w=>w.h);s.q=newSteps(n.x).concat([n.b%2?{t:'dial',l:(n.b>>1)+1}:{t:'gram',l:(n.b>>1)+1}])}s.q=s.q.filter(x=>!x.rv);start(s)},
  next:()=>{const s=S.ses;if(!cur||!s)return;const x=cur.x;if(x.t==='intro'){learn(x.w);s.i++}else if(x.t!=='q')s.i++;else if(!cur.locked)return;step()},
  known:()=>{const s=S.ses,h=cur.x.w;learn(h,true);s.news=s.news.filter(x=>x!==h);s.q=s.q.filter((x,i)=>i<s.i||x.w!==h);step()},
  quit:()=>{save();go('#hom-nay')}, home:()=>go('#hom-nay'), close:closeSheet,
  vi:b=>{const d=b.parentNode.nextElementSibling;b.textContent=d.classList.toggle('novi')?'Hiện nghĩa':'Ẩn nghĩa'},
  check:()=>{const a=cur.put.map(i=>cur.tiles[i][0]);result(norm(a)===norm(cur.ans))},
  show:()=>{const w=cur.w;$('#ans').innerHTML=wordCard(w);paint($('#ans'));$('.q').hidden=true;$('#ft').innerHTML='<div class="g3"><button class="btn line" data-g="0">Quên</button><button class="btn line" data-g="1">Lơ mơ</button><button class="btn" data-g="2">Nhớ</button></div>';play(wid(w))},
  skip:()=>{if(cur.locked)return;S.ses.i++;step()},
  p0:()=>{S.p0=1;save();go('#hom-nay')},
  install:async()=>{if(installEv){installEv.prompt();await installEv.userChoice.catch(()=>{});installEv=null;route()}},
  copy:async()=>{const t=encode();$('#code').value=t;try{await navigator.clipboard.writeText(t);tell('Đã chép mã tiến độ')}catch(e){$('#code').select();tell('Mã nằm trong ô bên dưới, bạn chép tay nhé')}},
  paste:b=>{let n=null;try{n=decode($('#code').value)}catch(e){}if(!n)return tell('Mã không đúng. Hãy chép lại toàn bộ mã.');
    if(Object.keys(S.c).length&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Bấm lần nữa để thay tiến độ trên máy này';return}
    S=n;save();tell('Đã nạp tiến độ');go('#hom-nay')},
  wipe:b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Bấm lần nữa để xóa hết';return}S=fresh();save();tell('Đã xóa');go('#hom-nay')}};
document.addEventListener('click',e=>{
  if(e.target===sheet)return closeSheet();
  const b=e.target.closest('button,a');if(!b||b.disabled)return;const d=b.dataset;
  if(d.say)return void play(d.say,d.slow?.7:1,b);
  if(d.tk){const w=BY[d.tk],n=DATA.N[d.tk];return tell(`${Z(d.tk)} <b>${esc(d.p)}</b><br>${esc(w?w.m:n?n[1]:'')}`)}
  if(d.go)return go(d.go);
  if(d.w)return openSheet(BY[d.w]);
  if(d.o!=null&&cur&&!cur.locked){const i=+d.o,ok=i===cur.right;$$('.opt',view).forEach((o,j)=>{if(j===cur.right)o.classList.add('ok')});if(!ok)b.classList.add('no');return result(ok)}
  if(d.tile!=null&&cur&&!cur.locked){cur.put.push(+d.tile);return drawTiles()}
  if(d.un!=null&&cur&&!cur.locked){cur.put.splice(+d.un,1);return drawTiles()}
  if(d.g!=null&&cur&&!cur.locked){cur.locked=true;const g=+d.g,s=S.ses,x=cur.x;s.asked++;if(g===2)s.right++;if(x.rv&&!x.again)grade(cur.w,g);
    if(!g&&(x.again||0)<2)s.q.splice(Math.min(s.q.length,s.i+4),0,{...x,again:(x.again||0)+1});s.i++;return step()}
  if(d.tn!=null&&tq){if(tq.done)return;tq.done=true;tq.n++;const ok=+d.tn===tq.a;if(ok)tq.right++;$$('[data-tn]').forEach((o,i)=>{if(i===tq.a)o.classList.add('ok')});if(!ok)b.classList.add('no');
    $('#tqm').innerHTML=`${ok?'Đúng':'Chưa đúng'}: ${Z(tq.w.h)} <b>${esc(tq.w.p)}</b>, ${esc(tq.w.m)}. Đúng ${tq.right}/${tq.n}.`;const n=document.createElement('button');n.className='btn line';n.style.marginTop='10px';n.textContent='Câu tiếp';n.dataset.a='tone';$('#tq').append(n);return void play(wid(tq.w))}
  if(d.dall){const l=d.dall,box=b.parentNode.nextElementSibling,ln=$$('.ln',box);return void sequence(L[l-1].d.map((_,j)=>`d${l}-${j}`),i=>ln.forEach((x,j)=>x.classList.toggle('now',i===j)))}
  if(d.lall){const n=+d.lall,rows=$$('.row',view);return void sequence(L[n-1].w.flatMap(w=>[wid(w),sid(w)]),i=>rows.forEach((r,j)=>{const on=i>=0&&j===i>>1;r.style.background=on?'var(--soft)':'';if(on&&i%2===0)r.scrollIntoView({block:'nearest'})}))}
  if(d.drill){const ws=L[d.drill-1].w;return void start({q:shuffle(ws).map((w,i)=>({t:'q',k:pick(['h2m','a2h','m2h',canOrder(w)?'order':'a2h',canTone(w)?'tone':'m2h']),w:w.h})),i:0,news:[],right:0,asked:0,day:today(),drill:1})}
  if(d.set){S.set[d.set]=+d.v;save();return $$(`[data-set=${d.set}]`).forEach(x=>x.setAttribute('aria-pressed',x===b))}
  if(d.a==='tone')return askTone();
  if(d.a&&ACT[d.a])ACT[d.a](b)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)return closeSheet();if(/INPUT|TEXTAREA/.test(e.target.tagName)||!sheet.hidden||!cur)return;
  if(/^[1-4]$/.test(e.key)){const o=$$('.opt,[data-g]',view)[e.key-1];o&&o.click()}
  if(e.key==='Enter'&&!e.target.closest('button,a')){const n=$('#ft .btn');n&&n.click()}});
addEventListener('hashchange',route);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEv=e;if(location.hash==='#cai-dat')route()});
let dayOpen=today();document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();else if(today()!==dayOpen){dayOpen=today();if(!cur)route()}});
route();
if(canOff){navigator.serviceWorker.register('sw.js').then(fetchAll).catch(()=>{off.err=true});addEventListener('online',fetchAll);navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}
}
