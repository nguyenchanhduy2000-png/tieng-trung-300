/* Vô Thanh Chi Ngoại, Quyển 1. Không cần máy chủ: tiến độ nằm trong trình duyệt của máy đang dùng. */
'use strict';
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const view=$('#view'), pop=$('#pop'), sheet=$('#sheet'), au=$('#au'), tabs=$('#tabs');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const CH=Q1.ch, DIC=Q1.dic, LAST=CH.length;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];

/* ---------- từ vựng ---------- */
const BY={}; // chữ -> {h,p,hv,m,n,i,f}
CH.forEach(c=>{c.W.forEach((w,i)=>BY[w.h]={...w,n:c.n,i,id:`w${c.n}-${i}`});c.F.forEach((f,i)=>BY[f.h]||(BY[f.h]={...f,n:c.n,i,f:1,id:f.a}))});
const CORE=Object.values(BY).filter(w=>!w.f), FILM=Object.values(BY).filter(w=>w.f);

/* ---------- lưu tiến độ ---------- */
const KEY='vtcn.v1';
const fresh=()=>({v:1,c:{},done:{},days:{},set:{sub:'auto',py:'on',gi:'',fs:1,th:'auto'},me:{},name:null,start:'2027-01-04',intro:0,dog:0,film:[],tick:{},ses:null});
let S=fresh(), canSave=true;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const clean=o=>{ // chỉ nhận dữ liệu đúng khuôn
  if(!o||o.v!==1||!o.c)return null;const r=fresh();
  for(const h in obj(o.c))if(BY[h]&&Array.isArray(o.c[h])){const [b,d,s,x]=o.c[h].map(Number);if(Number.isFinite(b)&&Number.isFinite(d))r.c[h]=[Math.max(1,Math.min(7,b|0)),d|0,s|0,x|0]}
  for(const n in obj(o.done))if(CH[n-1])r.done[n]=o.done[n]|0;
  for(const d in obj(o.days))if(/^\d+$/.test(d))r.days[d]=[o.days[d][0]|0,o.days[d][1]|0];
  const s=obj(o.set);r.set={sub:['auto','on','off'].includes(s.sub)?s.sub:'auto',py:['on','auto','off'].includes(s.py)?s.py:'on',gi:['f','m'].includes(s.gi)?s.gi:'',fs:[0,1,2].includes(s.fs)?s.fs:1,th:['auto','dark','light'].includes(s.th)?s.th:'auto'};
  for(const n in obj(o.me)){const m=o.me[n];if(CH[n-1]&&m&&Array.isArray(m.s)&&m.s.every(t=>Array.isArray(t)&&t.every(z=>typeof z==='string'))&&typeof m.v==='string')r.me[n]={s:m.s,v:m.v,a:Array.isArray(m.a)?m.a.filter(z=>typeof z==='string'):[]}}
  const nm=o.name;if(nm&&typeof nm.vi==='string'&&Array.isArray(nm.t)&&nm.t.every(t=>Array.isArray(t)&&t.length>1))r.name={vi:nm.vi.slice(0,60),t:nm.t.map(t=>[String(t[0]),String(t[1]),String(t[2]||'')])};
  if(/^\d{4}-\d\d-\d\d$/.test(o.start))r.start=o.start;r.intro=o.intro?1:0;r.dog=Math.max(0,o.dog|0);
  r.film=(Array.isArray(o.film)?o.film:[]).filter(x=>Array.isArray(x)).map(x=>[x[0]|0,x[1]|0]).slice(-60);
  for(const k in obj(o.tick))if(/^[a-z0-9-]{1,20}$/.test(k))r.tick[k]=o.tick[k]|0;
  const q=o.ses;if(q&&Array.isArray(q.st)&&q.st.length&&q.st.every(x=>x&&typeof x.t==='string'&&(!x.h||BY[x.h])&&(!x.n||CH[x.n-1])))r.ses={st:q.st,i:Math.max(0,q.i|0),b:q.b|0,n:q.n|0,bad:q.bad|0,day:q.day|0};
  return r};
try{S=clean(JSON.parse(localStorage.getItem(KEY)))||fresh()}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){canSave=false}};
// Một ngày học kéo dài đến 3 giờ sáng hôm sau
const dayOf=d=>Math.floor((d.getTime()-d.getTimezoneOffset()*6e4-3*36e5)/864e5);
const today=()=>dayOf(new Date());
const dateOf=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const campDay=()=>today()-dayOf(dateOf(S.start))+1; // 1..24 là đang bế quan
const vnDate=d=>`${d.getDate()}/${d.getMonth()+1}`;
const campDate=k=>{const d=dateOf(S.start);d.setDate(d.getDate()+k-1);return d};
const GAP=[0,1,2,4,8,16,32,64], RV_MAX=12;
const due=()=>Object.keys(S.c).filter(h=>S.c[h][1]<=today()).sort((a,b)=>S.c[a][1]-S.c[b][1]||BY[a].n-BY[b].n);
const nextCh=()=>{for(let n=1;n<=LAST;n++)if(!S.done[n])return n;return 0};
const doneN=()=>Object.keys(S.done).length;
const words=()=>CORE.filter(w=>S.c[w.h]).length;
const didToday=()=>(S.days[today()]||[0,0]);
const rank=n=>n<3?'Phàm nhân':n<19?`Luyện Khí tầng ${Math.floor((n-1)/2)}`:n<27?'Trúc Cơ '+['sơ kỳ','trung kỳ','hậu kỳ','viên mãn'][Math.floor((n-19)/2)]:'Kim Đan';
const kg=()=>(4+S.dog*.1).toFixed(1).replace('.',',');

/* ---------- âm thanh: mỗi chương một gói, gói của nhân vật chính có hai giọng ---------- */
const packs={}, urls={}, CLIP=Q1.pk;
const packOf=id=>{if(id[1]===':')return's'+id[2];const p=CLIP[id];return p==null?'':p[0]==='h'?p+(S.set.gi||'m'):p};
const keyOf=id=>{const p=CLIP[id];return p&&p[0]==='h'?id+(S.set.gi||'m'):id};
const load=k=>packs[k]||(packs[k]=fetch('audio2/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{
  for(const id in o){if(urls[id])continue;const b=atob(o[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);urls[id]=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}))}
}).catch(e=>{delete packs[k];throw e}));
let turn=0,onBtn=null,cut=null;
const quiet=()=>{turn++;const c=cut;cut=null;au.pause();c&&c();onBtn&&onBtn.classList.remove('on');onBtn=null};
const one=(id,rate,me)=>new Promise(res=>{let over=false;
  const end=ok=>{if(over)return;over=true;cut=null;au.onended=au.onerror=null;res(ok&&me===turn)};
  const go=()=>{const u=urls[keyOf(id)];if(me!==turn)return res(false);if(!u)return res(true);
    au.src=u;au.preservesPitch=au.webkitPreservesPitch=true;cut=()=>end(false);
    au.onended=()=>end(true);au.onerror=()=>end(false);const p=au.play();p&&p.catch(()=>end(false));au.playbackRate=rate};
  urls[keyOf(id)]?go():load(packOf(id)).then(go,()=>{tell('Chưa tải được âm thanh. Kiểm tra mạng rồi thử lại.');res(false)})});
const play=async(ids,rate=1,btn)=>{quiet();const me=turn;ids=[].concat(ids).filter(id=>CLIP[id]!=null||id&&id[1]===':');if(!ids.length)return false;
  if(btn){btn.classList.add('on');onBtn=btn}let ok=true;
  for(const id of ids){ok=await one(id,rate,me);if(!ok)break}
  if(btn&&me===turn){btn.classList.remove('on');onBtn=null}return ok};
const syl=p=>{ // 'Ruǎn' -> 's:ruan3'
  const m={ā:'a1',á:'a2',ǎ:'a3',à:'a4',ē:'e1',é:'e2',ě:'e3',è:'e4',ī:'i1',í:'i2',ǐ:'i3',ì:'i4',ō:'o1',ó:'o2',ǒ:'o3',ò:'o4',ū:'u1',ú:'u2',ǔ:'u3',ù:'u4',ǖ:'v1',ǘ:'v2',ǚ:'v3',ǜ:'v4',ü:'v'};
  let t='5',o='';for(const c of p.toLowerCase()){const x=m[c];if(x){o+=x[0];if(x[1])t=x[1]}else o+=c}return 's:'+o+t};
const nameIds=()=>S.name?S.name.t.map(t=>syl(t[1])):[];
const idsOf=x=>x.a?[].concat(x.a):x.s&&x.s.some(t=>t[0]==='{TEN}')?[Q1.x.jiao,...nameIds(),...(x.s.some(t=>t[0]==='散修')?[Q1.x.san]:[])]:[];
addEventListener('pagehide',quiet);document.addEventListener('visibilitychange',()=>document.hidden&&quiet());

/* ---------- mảnh giao diện ---------- */
const I={ // biểu tượng nét mảnh
  spk:'<path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
  home:'<path d="M3 19l5.5-9 3.5 5 3-4 6 8zM16.5 7.5a2 2 0 100-4 2 2 0 000 4z"/>',book:'<path d="M12 6c-2-1.6-5-2-8-1.6V18c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6V4.400c-3-.4-6 0-8 1.600zM12 6v13.600"/>',
  ear:'<path d="M7 10a5 5 0 1110 0c0 3.500-3.500 4.500-3.500 7.500a2.700 2.700 0 01-5 1.200M9.500 10a2.500 2.500 0 115 0c0 1.500-1.500 2-2 3"/>',pen:'<path d="M5 3.500h11.500V20.500H5zM8 7.500h5.500M8 11h5.500M8 14.500h3M19 8v9l-1 2-1-2V8z"/>',
  id:'<path d="M7 3.500h10l2.500 4v13h-15v-13zM12 3.500v3M9 12h6M9 15.500h6"/>',gear:'<path d="M12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',
  ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',mic:'<path d="M12 3.500a2.800 2.800 0 012.800 2.800v5a2.800 2.800 0 01-5.600 0v-5A2.800 2.800 0 0112 3.500zM6 11a6 6 0 0012 0M12 17v3.500"/>',go:'<path d="M9 5.500l6.500 6.500L9 18.500"/>',play:'<path d="M8 5.500v13l10.500-6.500z"/>'};
const ic=(k,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const NM={M:'Sư phụ',H:'Bạn',T:'Thanh Âm',Q:'Đa Đa',K:'Hàn Tam Đao',I:'Thiết Diện',C:'Cố Hàn',L:'Lục Bất Ngữ',G:'Người gác cổng',S:'Kẻ đeo mặt nạ',O:'Ông lão',V:'Thiên Môn',A:'Ba nghìn người'};
const who=(r,n)=>r==='M'?(n===1?'Giọng lạ':n===2?'Mạc Vấn':NM.M):r==='S'&&n===14?'Cánh cửa':NM[r]||'';
const ten=s=>esc(String(s).replace(/\{TEN\}/g,S.name?S.name.vi:'…'));
const say=(ids,label='Nghe',sm='sm')=>{ids=[].concat(ids).filter(Boolean);return ids.length?`<button class="say ${sm}" data-say="${esc(ids.join(' '))}" aria-label="${label}">${ic('spk')}</button>`:''};
const knownTok=(k,n)=>{const d=DIC[k];return !!(d&&d[3]&&d[3]<n)};
const toks=(s,n=99,o={})=>`<span class="zh" lang="zh-Hans">`+s.flatMap(t=>t[0]==='{TEN}'?(S.name?S.name.t.map(x=>[x[0],x[1],'@']):[['…','']]):[t]).map(([h,p,k])=>{
  if(!p)return `<i class="pu">${esc(h)}</i>`;const key=k||h,no=S.set.py==='off'||(S.set.py==='auto'&&knownTok(key,n))||o.nopy;
  const nw=o.hl===key||(o.hl===undefined&&DIC[key]&&DIC[key][3]===n);
  return `<button class="tk${nw?' nw':''}" data-tk="${esc(key)}" data-h="${esc(h)}" data-p="${esc(p)}"><i lang="vi">${no?'':esc(p)}</i><b>${esc(h)}</b></button>`}).join('').replace(/(<button class="tk(?:(?!<button).)*?<\/button>)((?:<i class="pu">[^<]*<\/i>)+)/g,'<span class="nb">$1$2</span>')+'</span>';
// Phụ đề tự biến mất khi mọi chữ trong câu đều đã học ở chương trước
const subOff=(x,n)=>S.set.sub==='off'||(S.set.sub==='auto'&&x.s.every(t=>!t[1]||t[0]==='{TEN}'||knownTok(t[2]||t[0],n)));
const vi=(x,n)=>subOff(x,n)?`<button class="vi hid" data-a="sub" data-v="${ten(x.v)}">Hiện nghĩa</button>`:`<span class="vi">${ten(x.v)}</span>`;
const line=(x,n,o={})=>`<div class="ln r-${x.r}${x.r==='H'?' me':''}${o.blur?' blur':''}">${x.r&&NM[x.r]?`<span class="who">${who(x.r,n)}</span>`:''}<div class="row">${toks(x.s,n,o)}${say(idsOf(x),'Nghe câu này')}</div>${o.novi?'':vi(x,n)}</div>`;
const beat=(x,n,o)=>typeof x==='string'?`<p class="nar">${ten(x)}</p>`:line(x,n,o);
let popT;const tell=(html,ms=3400)=>{pop.innerHTML=html;pop.hidden=false;clearTimeout(popT);popT=setTimeout(()=>pop.hidden=true,ms)};
let strokes;const strokeData=()=>strokes||(strokes=fetch('s1.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{strokes=null;throw 0}));
const cssv=n=>getComputedStyle(view.querySelector('.stage')||document.documentElement).getPropertyValue(n).trim();
const writers=(box,word)=>{const cs=[...word],size=Math.min(150,Math.floor((Math.min(innerWidth,560)-72-8*cs.length)/cs.length));
  box.innerHTML=cs.map(c=>`<div class="tz" role="img" aria-label="Chữ ${c}" style="width:${size}px;height:${size}px"><b class="fbz" lang="zh-Hans" style="font-size:${size*.78}px;line-height:${size}px">${c}</b></div>`).join('');
  if(!window.HanziWriter)return;const ws=[];
  strokeData().then(d=>{if(!box.isConnected||!cs.every(c=>d[c]))return;
    $$('.tz',box).forEach((el,i)=>{el.innerHTML='';ws.push(HanziWriter.create(el,cs[i],{width:size,height:size,padding:size*.07,strokeColor:cssv('--ink'),outlineColor:cssv('--faint'),strokeAnimationSpeed:1.7,delayBetweenStrokes:80,charDataLoader:(c,ok)=>ok(d[c])}))});
    const run=async()=>{for(const w of ws)await w.hideCharacter({duration:0});for(const w of ws){if(!box.isConnected)return;await w.animateCharacter()}};
    if(!calm)run();box.onclick=run}).catch(()=>{})};
const TONE=['','M4 7h22','M4 17L26 5','M4 9Q12 21 17 17T26 8','M4 4L26 18','M12 12h6'];
const toneNo=p=>+syl(p).slice(-1);
const toneSvg=t=>`<svg class="tn t${t}" viewBox="0 0 30 22" aria-label="thanh ${t===5?'nhẹ':t}" role="img"><path d="${TONE[t]}"/></svg>`;
const openTok=(h,p,k)=>{const d=k==='@'?null:DIC[k];tell(`<b lang="zh-Hans">${esc(h)}</b> <span>${esc(p)}</span>${d?`${d[1]?` <em>${esc(d[1])}</em>`:''}<br>${esc(d[2])}`:'<br>tên của bạn'}`)};
const openSheet=html=>{sheet.innerHTML=`<div class="in">${html}</div>`;sheet.hidden=false;const b=$('button,a,input',sheet);b&&b.focus({preventScroll:true})};
const closeSheet=()=>{sheet.hidden=true;sheet.innerHTML='';quiet()};
const vnRel=w=>w.vn?`<p class="rel"><span>Tiếng Việt có</span> ${esc(w.vn)}</p>`:'';
const wordCard=w=>`<div class="wc"><div class="tzs" data-wr="${w.h}"></div><div class="pyl"><span class="py">${esc(w.p)}</span>${say(w.id,'Nghe từ','')}</div>
  <div class="mean">${esc(w.m)}</div>${w.hv?`<div class="hv">Hán Việt <b>${esc(w.hv)}</b></div>`:''}${vnRel(w)}${w.note?`<p class="note">${esc(w.note)}</p>`:''}
  ${w.ex&&w.ex[0]?`<div class="ex">${line(w.ex[0],w.n,{hl:w.h})}</div>`:''}</div>`;
const paint=(r=view)=>$$('[data-wr]',r).forEach(b=>writers(b,b.dataset.wr));
const showWord=h=>{const w=BY[h],c=S.c[h];openSheet(`${wordCard(w)}<p class="mut">${w.f?'Từ phim':'Chữ'} của chương ${w.n}. ${c?(c[1]<=today()?'Đến lượt gọi lại hôm nay.':`Gặp lại sau ${c[1]-today()} ngày.`):'Chưa học.'}</p><button class="btn line" data-a="close">Đóng</button>`);paint(sheet);play(w.id)};

/* ---------- soạn một buổi ---------- */
const SAME=[['不','没有','别','不服','没事','没关系'],['要','想'],['叫','名字'],['说','话','声音','问','回答','叫','教'],['再','也','还是'],['命','活','死','救命'],['记得','记住','忘','知道','认识','懂','信'],['怎么','什么','为什么','谁','哪里','吗','多少'],
 ['多','多少','都','大','够'],['去','来','走','回','回来','出','进','上','下','起来','开','开始','从'],['跟','一起','大家','朋友','都'],['光','明','月亮'],['修炼','学','教','道'],['还','给','回','回来'],['道','路','走'],['门','开','出','进','外面','里面'],['故乡','家','里面'],
 ['谢谢','没事','对不起','没关系'],['现在','今天','每天'],['饿','吃'],['仙','金丹','灵气','逆天','突破'],['看','认识'],['这','那'],['上','下','大','小'],['好','对','真'],['师父','徒弟','弟弟']];
const sense=w=>w.m.toLowerCase().replace(/\(.*?\)/g,'').split(/[,;]/).map(s=>s.trim()).filter(Boolean);
const clash=(a,b)=>a.h===b.h||sense(a).some(x=>sense(b).includes(x))||SAME.some(g=>g.includes(a.h)&&g.includes(b.h));
const foils=(w,pool)=>{const r=[];for(const x of shuffle(pool||CORE.filter(x=>x.n<=Math.max(3,w.n+1)&&(Math.abs(x.n-w.n)<5||S.c[x.h]))))if(!clash(x,w)&&!r.some(y=>clash(x,y))){r.push(x);if(r.length>1)break}return r};
const LINES=[];CH.forEach(c=>[...c.A,...c.B,...c.Q.map(q=>q.s)].forEach(x=>{if(x&&x.s&&x.a&&!LINES.some(y=>y.a===x.a))LINES.push({...x,n:c.n})}));
const has=(x,h)=>x.s.some(t=>(t[2]||t[0])===h);
const heard=()=>LINES.filter(x=>S.done[x.n]);
const rvKind=(h,i)=>{const b=S.c[h][0],L=heard();return (b+i)%3===0&&L.length>8&&L.some(x=>has(x,h))?'l':(b+i)%3===1?(b<2?'a':'s'):(i%2?'r':'s')};
const build=n=>{const c=CH[n-1],st=due().slice(0,RV_MAX).map((h,i)=>({t:'rv',h,k:rvKind(h,i)}));
  if(c){const f=(t,o)=>({t,n,...o});
    st.push(f('sc',{p:'A'}),...c.W.map(w=>({t:'w',h:w.h})),...c.Q.map((q,k)=>f('q',{k})),...shuffle(c.W).map(w=>({t:'rc',h:w.h})),...c.F.map(w=>({t:'fw',h:w.h})),f('sp'),f('sc',{p:'B'}),f('lx'));
    if(c.ME)st.push(f('me'));st.push(f('pp'))}
  return{st,i:0,b:0,n:n||0,bad:0,day:today()}};
const COST={rv:8,w:25,q:19,rc:9,fw:8,sp:50,lx:40,me:14,pp:75};
const secs=x=>x.t==='sc'?CH[x.n-1][x.p].reduce((a,b)=>a+(typeof b==='string'?1+b.split(' ').length*.24:5),0):COST[x.t]||10;
const mins=st=>Math.max(1,Math.round(st.reduce((a,x)=>a+secs(x),0)/60));
const grade=(h,ok)=>{const c=S.c[h]||(S.c[h]=[1,today()+1,0,0]);c[2]++;if(ok)c[0]=Math.min(7,c[0]+1);else{c[0]=Math.max(1,c[0]-2);c[3]++}c[1]=today()+(ok?GAP[c[0]]:1)};
const slip=()=>{S.dog++;if(S.ses)S.ses.bad++};

/* ---------- khung buổi học ---------- */
let cur=null;const STEP={};
const ART=k=>`img/${k}.webp`;
const PART=x=>x.t==='rv'?0:['sp','lx','me','pp'].includes(x.t)||x.p==='B'?2:1;
const NEXT=(t='Tiếp')=>`<button class="btn" data-a="next">${t}</button>`;
// nút không được lồng trong nút: chữ bên trong lựa chọn đổi thành span
const flat=h=>h.replace(/<button class="tk/g,'<span class="tk').replace(/<\/b><\/button>/g,'</b></span>');
const opts=(list,c='')=>`<div class="opts ${c}">${list.map((o,i)=>`<button class="opt" data-o="${i}">${flat(o)}</button>`).join('')}</div>`;
const frame=(body,foot='',cls='')=>{const s=S.ses,P=[0,1,2].map(p=>{const a=s.st.map((x,i)=>PART(x)===p?i:-1).filter(i=>i>=0);return a.length?a.filter(i=>i<s.i).length/a.length:-1}),art=CH[(s.n||Math.max(1,doneN()))-1].bg;
  view.className='full';tabs.hidden=true;
  view.innerHTML=`<div class="ses stage ${cls}"><div class="art" style="background-image:url(${ART(art)})"></div><header><button class="x" data-a="quit" aria-label="Nghỉ ở đây, lần sau học tiếp">${ic('x')}</button><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${s.st.length}" aria-valuenow="${s.i}">${P.map(p=>p<0?'':`<i><b style="width:${p*100}%"></b></i>`).join('')}</div><span class="left">còn ${mins(s.st.slice(s.i))} phút</span></header><div class="body">${body}</div><footer id="ft">${foot}</footer></div>`;paint()};
const foot=(ok,html,btn=NEXT())=>{const f=$('#ft');if(!f)return;f.className=ok==null?'':ok?'ok':'no';f.innerHTML=(html?`<div class="fb">${html}</div>`:'')+btn;const b=$('.btn',f);b&&b.focus({preventScroll:true});const g=ok!=null&&$('.opt.good');g&&g.scrollIntoView({block:'nearest'})};
const start=s=>{S.ses=s;save();scrollTo(0,0);step()};
const step=()=>{quiet();stopRec();pop.hidden=true;const s=S.ses;if(!s)return route();if(s.i>=s.st.length)return finish();
  const x=s.st[s.i];cur={x,w:x.h&&BY[x.h],c:x.n&&CH[x.n-1]};save();STEP[x.t](x,cur)};
const next=()=>{const s=S.ses;if(!s||!cur||cur.gone)return;cur.gone=1;s.i++;s.b=0;save();step()};
const mark=(i,right)=>{$$('.opt').forEach((b,j)=>{b.disabled=true;if(j===right)b.classList.add('good');else if(j===i)b.classList.add('bad');else b.classList.add('dim')})};
const again=x=>{const s=S.ses;if(!x.again)s.st.splice(Math.min(s.st.length,Math.max(s.i+3,s.st.findLastIndex?s.st.findLastIndex(y=>y.t===x.t)+1:s.i+3)),0,{...x,again:1})};
const answerCard=w=>`<div class="ansc"><b lang="zh-Hans">${w.h}</b><span>${esc(w.p)}</span><em>${esc(w.m)}</em></div>`;

/* ---------- truyện: chạm để đi tiếp, tiếng trước, chữ sau ---------- */
STEP.sc=(x,me)=>{const c=me.c;me.L=c[x.p];me.k=0;
  frame(`${x.p==='A'?`<div class="ttl"><b lang="zh-Hans">${esc(c.zh)}</b><span>Chương ${c.n}. ${esc(c.vi)}</span></div>`:''}<div class="flow" id="flow" data-a="beat"></div>`,'<button class="btn" data-a="beat">Tiếp</button>','scene');
  const b=Math.min(S.ses.b,me.L.length-1);for(let i=0;i<b;i++)putBeat(me,true);putBeat(me)};
const putBeat=(me,old)=>{const flow=$('#flow'),x=me.L[me.k];if(!flow||me.k>=me.L.length)return;
  if(x==='@name'){if(!old)return askName(me);me.k++;return}
  const v=typeof x!=='string'&&idsOf(x).length>0;flow.insertAdjacentHTML('beforeend',beat(x,me.c.n,{blur:v&&!old}));me.k++;
  if(old)return;const el=flow.lastElementChild;S.ses.b=me.k-1;save();
  el.classList.add('in');requestAnimationFrame(()=>flow.scrollTo({top:flow.scrollHeight,behavior:calm?'auto':'smooth'}));
  if(v){me.hush=()=>{el.classList.remove('blur');me.hush=null;flow.scrollTo({top:flow.scrollHeight,behavior:calm?'auto':'smooth'})};const h=me.hush;play(idsOf(x),1,$('.say',el)).then(()=>me.hush===h&&h());setTimeout(()=>me.hush===h&&au.paused&&h(),2600)}};
const goBeat=()=>{const me=cur;if(!me||!me.L)return;if(me.hush)return me.hush();if(me.wait)return;if(me.k<me.L.length)return putBeat(me);next()};

/* ---------- đặt tên chữ Hán ---------- */
const NFC=s=>s.normalize('NFC').trim(), cap=s=>s.charAt(0).toUpperCase()+s.slice(1).toLowerCase();
const TEN=Q1.ten;
const lookName=v=>NFC(v).split(/\s+/).filter(Boolean).slice(0,5).map(cap).map((s,i)=>({s,o:(i===0&&TEN.ho[s])||TEN.ten[s]||TEN.ho[s]||[]}));
const askName=me=>{me.wait=1;const flow=$('#flow');foot(null,'','');
  flow.insertAdjacentHTML('beforeend',`<form class="namer in" id="nf"><label for="nv">Họ và tên của bạn, có dấu</label><div class="inrow"><input id="nv" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="40" placeholder="Ví dụ: Trần Minh An" value="${S.name?esc(S.name.vi):''}"><button class="btn sm">Tìm chữ</button></div><p class="mut">Tên chỉ nằm trong máy này, không gửi đi đâu cả.</p><div id="nr"></div></form>`);
  flow.scrollTo({top:flow.scrollHeight});
  $('#nf').onsubmit=e=>{e.preventDefault();document.activeElement.blur();drawName($('#nv').value,me)}};
const drawName=(v,me)=>{const P=lookName(v),ok=P.filter(p=>p.o.length);const box=$('#nr');if(!box)return;
  if(ok.length<2){box.innerHTML='<p class="mut">Vi sư chưa nhận ra chữ nào. Gõ đủ họ và tên, có dấu, ví dụ: Trần Minh An.</p>';return}
  const sel=P.map(()=>0);const draw=()=>{const t=P.map((p,i)=>p.o[sel[i]]).filter(Boolean);me.name={vi:P.map(p=>p.s).join(' '),t:t.map(o=>[o[0],o[1],o[2]||''])};
    box.innerHTML=`<div class="bigname" lang="zh-Hans">${t.map(o=>`<span><i>${esc(o[1])}</i>${o[0]}</span>`).join('')}</div>${P.map((p,i)=>!p.o.length?`<p class="mut">Chữ “${esc(p.s)}” chưa có trong sổ của vi sư, tạm để trống.</p>`:p.o.length>1?`<fieldset><legend>${esc(p.s)} nào?</legend>${p.o.map((o,j)=>`<button type="button" class="chip ${sel[i]===j?'on':''}" data-ns="${i},${j}"><b lang="zh-Hans">${o[0]}</b> ${esc(o[2]||o[1])}</button>`).join('')}</fieldset>`:'').join('')}
      <button type="button" class="btn" id="nok">Đây là tên ta</button>`;
    $$('[data-ns]',box).forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.ns.split(',').map(Number);sel[i]=j;draw()});
    $('#nok').onclick=()=>{S.name=me.name;save();me.done?me.done():(me.wait=0,me.k++,$('#nf').remove(),foot(null,'','<button class="btn" data-a="beat">Tiếp</button>'),putBeat(me))}};
  draw();const f=$('#flow');f&&f.scrollTo({top:f.scrollHeight,behavior:'smooth'})};

/* ---------- chữ mới: đoán trước, xem sau ---------- */
const GOOD=['Trúng.','Trúng phóc.','Đúng. Vi sư biết ngay mà.','Đúng. Khá đấy.','Trúng rồi. Đừng cười, tập trung.'], BAD=['Trật. Đoán trật rồi mới biết thì nhớ dai.','Chưa trúng. Đại Vương ăn luôn chữ hỏng rồi.','Trật một chút. Chữ này để vi sư giữ hộ.','Sai rồi, mà sai tự tin. Vi sư thích.'];
STEP.w=(x,me)=>{const w=me.w;me.o=shuffle([w,...foils(w)]);
  frame(`<p class="ask">Chữ mới ${w.i+1}/5. Đoán nghĩa trước đã.</p><button class="hz" data-say="${w.id}" lang="zh-Hans" aria-label="Nghe lại">${w.h}</button><p class="clue">${esc(w.p)}${w.hv?` · Hán Việt đọc là <b>${esc(w.hv)}</b>`:''}</p>${w.ex[0]?`<div class="ctx"><small>Vừa nghe trong truyện</small>${line(w.ex[0],w.n,{hl:w.h,novi:1})}</div>`:''}${opts(me.o.map(o=>esc(o.m)))}`);
  me.pick=i=>{const ok=me.o[i]===w;if(!S.c[w.h])S.c[w.h]=[1,today()+1,1,0];if(!ok)slip();save();
    $('.body').innerHTML=wordCard(w);$('.body').scrollTop=0;paint();foot(ok,ok?pick(GOOD):pick(BAD));play(w.id)};play(w.id)};

/* ---------- tình huống ---------- */
const TIME=new Set(['今天','每天','现在']);
const norm=a=>{a=[...a];if(TIME.has(a[1])&&['我','你','她','他'].includes(a[0]))[a[0],a[1]]=[a[1],a[0]];return a.join('|')};
STEP.q=(x,me)=>{const q=me.c.Q[x.k],n=me.c.n,s=q.s?`<div class="ctx">${line(q.s,n,{blur:q.k==='hear',novi:q.k==='hear'||q.k==='read'})}</div>`:'';me.q=q;
  const head=`<p class="sit">${ten(q.q)}</p>${s}`;
  if(q.k==='order'){me.ans=q.s0.filter(t=>t[1]);me.t=shuffle([...me.ans,q.x]);me.put=[];me.miss=0;
    frame(`${head}<p class="want">“${ten(q.v)}”</p><div class="slot" id="slot"></div><div class="tiles" id="tiles"></div>`,'<button class="btn" data-a="check" disabled>Hô lên</button>');return tiles()}
  me.o=shuffle(q.o.map((o,i)=>({o,ok:!i})));me.tries=0;
  const f=q.k==='say'?z=>toks(z.o.s,n):q.k==='tone'?z=>`<span class="tone">${toneSvg(toneNo(z.o.p))}<b>${esc(z.o.p)}</b></span>`:z=>esc(z.o);
  frame(`${head}${opts(me.o.map(f),q.k==='say'?'zhs':q.k==='tone'?'three':'')}`);if(q.s)play(idsOf(q.s));
  me.pick=i=>{const z=me.o[i],b=$$('.opt')[i];if(b.disabled)return;
    if(q.k==='tone')play(syl(z.o.p));
    if(z.ok){mark(i,i);const a=q.k==='say'?idsOf(z.o):[];if(a.length)play(a);
      if(q.k==='hear'||q.k==='read'){const c=$('.ctx');if(c)c.innerHTML=line({...q.s},n)}
      return foot(true,q.k==='say'?`<em>${ten(z.o.v)}</em> ${ten(z.o.r)}`:q.k==='tone'?`<b lang="zh-Hans">${z.o.h}</b> ${ten(z.o.r)}`:`Đúng. ${me.tries?'':pick(['Tai thính.','Nghe được rồi đấy.','Vi sư không cần nhắc nữa.'])}`)}
    slip();me.tries++;save();b.disabled=true;b.classList.add('bad');
    foot(false,q.k==='say'?`<em>${ten(z.o.v)}</em> ${ten(z.o.r)}`:q.k==='tone'?`<b lang="zh-Hans">${z.o.h}</b> ${ten(z.o.r)}`:'Chưa phải. Nghe lại một lần rồi chọn tiếp.','');if(q.k==='hear'&&q.s)play(idsOf(q.s))}};
const tiles=()=>{const me=cur,A=$('#slot');if(!A)return;let k=0;
  A.innerHTML=me.q.s0.map(t=>{if(!t[1])return `<i>${t[0]}</i>`;const j=me.put[k++];return j==null?'<span class="gap"></span>':`<button class="tile" data-un="${k-1}"><i lang="vi">${esc(me.t[j][1])}</i><b lang="zh-Hans">${me.t[j][0]}</b></button>`}).join('');
  $('#tiles').innerHTML=me.t.map((t,i)=>`<button class="tile ${me.put.includes(i)?'used':''}" data-tile="${i}" ${me.put.includes(i)?'disabled':''}><i lang="vi">${esc(t[1])}</i><b lang="zh-Hans">${t[0]}</b></button>`).join('');
  const b=$('[data-a=check]');if(b)b.disabled=me.put.length<me.ans.length};
const check=()=>{const me=cur,q=me.q,a=me.put.map(i=>me.t[i][0]),ok=norm(a)===norm(me.ans.map(t=>t[0]));
  if(!ok&&++me.miss<2){slip();save();foot(false,'Chưa đúng thứ tự. Chạm vào chữ để gỡ ra, xếp lại xem.','<button class="btn" data-a="check">Hô lại</button>');return}
  if(!ok)slip();$('#tiles').innerHTML='';$('#slot').innerHTML=toks(q.s0,me.c.n);play(q.a);foot(ok,ok?ten(q.r)||'Đúng.':`Câu đúng đây. ${ten(q.r)}`)};

/* ---------- gọi lại: nghĩa ra trước, bạn nói, rồi mới mở ---------- */
const selfCheck=(x,me,ask,front,back,after)=>{frame(`<p class="ask">${ask}</p><div class="call">${front}</div><div id="ans"></div>`,'<button class="btn" data-a="show">Nói rồi, mở ra xem</button>');
  me.show=()=>{$('#ans').innerHTML=back;paint();play(me.w.id);foot(null,'','<div class="two"><button class="btn line" data-a="miss">Quên mất</button><button class="btn" data-a="hit">Gọi trúng</button></div>')};
  me.judge=ok=>{if(me.did)return;me.did=1;after(ok);if(!ok){slip();again(x)}save();next()}};
STEP.rc=(x,me)=>selfCheck(x,me,'Che chữ lại. Nói to bằng tiếng Trung:',`<b class="vm">${esc(me.w.m)}</b>`,answerCard(me.w),()=>{});
STEP.rv=(x,me)=>{const w=me.w,g=ok=>{if(!x.again)grade(w.h,ok)},ttl=S.done[21]&&!S.done[29]?'Giữ chữ cho sư phụ':'Gỡ sương';
  if(x.k==='s')return selfCheck(x,me,`${ttl}. Nói to bằng tiếng Trung:`,`<b class="vm">${esc(w.m)}</b>`,answerCard(w),g);
  if(x.k==='r')return selfCheck(x,me,`${ttl}. Đọc to, rồi nói nghĩa:`,`<b class="hz" lang="zh-Hans">${w.h}</b>`,answerCard(w),g);
  const L=x.k==='l'?shuffle(heard().filter(l=>has(l,w.h)))[0]:null;
  if(L){const o=[L];for(const y of shuffle(heard()))if(o.length<3&&!o.some(z=>z.v===y.v||z.v.replace(/[.!?]/g,'')===y.v.replace(/[.!?]/g,''))&&Math.abs(y.v.length-L.v.length)<16)o.push(y);me.o=shuffle(o);
    frame(`<p class="ask">${ttl}. Nghe câu này, không nhìn chữ:</p><div class="ctx">${line(L,99,{blur:1,novi:1})}</div>${opts(me.o.map(z=>ten(z.v)))}`);play(L.a);
    me.pick=i=>{const ok=me.o[i]===L;mark(i,me.o.indexOf(L));g(ok);if(!ok){slip();again(x)}save();$('.ctx').innerHTML=line({...L},99,{hl:w.h});foot(ok,ok?'Nghe ra rồi.':'Chưa phải. Nghe lại câu này một lần nữa nhé.')};return}
  me.o=shuffle([w,...foils(w)]);frame(`<p class="ask">${ttl}. Nghe rồi chọn nghĩa:</p><div class="call">${say(w.id,'Nghe lại','xl')}</div>${opts(me.o.map(z=>esc(z.m)))}<div id="ans"></div>`);play(w.id);
  me.pick=i=>{const ok=me.o[i]===w;mark(i,me.o.indexOf(w));g(ok);if(!ok){slip();again(x)}save();$('#ans').innerHTML=answerCard(w);foot(ok,ok?pick(GOOD):pick(BAD))}};
STEP.fw=(x,me)=>{const w=me.w;me.o=shuffle([w,...foils(w,FILM.filter(f=>Math.abs(f.n-w.n)<9&&f.h.length===w.h.length&&f.hv!==w.hv))]);
  frame(`<p class="ask">Từ này phim nào cũng có. Nghe, rồi đoán:</p><div class="call">${say(w.id,'Nghe lại','xl')}</div>${opts(me.o.map(z=>`<b>${esc(z.hv)}</b>`),'three')}<div id="ans"></div>`);play(w.id);
  me.pick=i=>{const ok=me.o[i]===w;mark(i,me.o.indexOf(w));if(!ok)slip();save();$('#ans').innerHTML=answerCard(w);foot(ok,ok?'Tai ngươi mê phim lâu rồi, giờ mới có tên.':'Nghe lại lần nữa: cứ để tai tìm âm Hán Việt gần giống.')}};

/* ---------- lồng tiếng: nhân vật kia nói, tới lượt bạn ---------- */
const duets=c=>{const r=[],seen=new Set;const add=(q,x)=>{if(x.a&&!seen.has(x.a)){seen.add(x.a);r.push([q,x])}};
  c.Q.forEach(q=>q.k==='say'&&q.s&&add(q.s,{...q.o[0],r:'H'}));
  c.A.forEach((x,i)=>{if(!x.s||x.r!=='H')return;let q=null;for(let j=i-1;j>=0;j--)if(c.A[j].s){q=c.A[j].r!=='H'&&c.A[j].a?c.A[j]:null;break}add(q,x)});
  c.Q.forEach(q=>q.k==='say'&&!q.s&&add(null,{...q.o[0],r:'H'}));c.W.forEach(w=>w.ex[0]&&add(null,{...w.ex[0],r:'H',a:w.ex[0].a,x:1}));
  return r.sort((a,b)=>!!b[0]-!!a[0]).slice(0,3)};
STEP.sp=(x,me)=>{me.D=duets(me.c);me.k=0;duet(me)};
const duet=me=>{const [q,h]=me.D[me.k],n=me.c.n;
  frame(`<p class="ask">Lồng tiếng ${me.k+1}/${me.D.length}. Nói to như đang đóng phim.</p>${q?`<div class="ctx">${line(q,n)}</div>`:''}<div class="turn"><small>Tới lượt bạn nói:</small><b>“${ten(h.v)}”</b></div><div id="ans"></div>`,
    `<div class="two">${window.MediaRecorder&&navigator.mediaDevices&&!(campDay()>=1&&campDay()<=24)?`<button class="btn line" data-a="rec">${ic('mic')} Thu giọng</button>`:''}<button class="btn" data-a="show">Nói rồi, nghe mẫu</button></div>`);
  if(q)play(idsOf(q));
  me.show=()=>{stopRec();$('#ans').innerHTML=line({...h},n,{novi:1})+(me.mine?`<button class="btn line sm" data-a="mine">Nghe giọng mình</button>`:'');play(h.a).then(ok=>ok&&me.mine&&playMine(me));foot(null,'',`<button class="btn" data-a="duet">${me.k+1<me.D.length?'Câu tiếp':'Xong phần nói'}</button>`)};
  me.duet=()=>{me.mine=null;if(++me.k<me.D.length)duet(me);else next()}};
let rec=null;const stopRec=()=>{if(rec){const r=rec;rec=null;clearTimeout(r.t);try{r.m.state!=='inactive'&&r.m.stop()}catch(e){}}};
const playMine=me=>{quiet();au.src=me.mine;au.playbackRate=1;au.play().catch(()=>{})};
const record=async()=>{const me=cur,b=$('[data-a=rec]');if(rec){stopRec();return}
  try{quiet();const st=await navigator.mediaDevices.getUserMedia({audio:true}),m=new MediaRecorder(st),D=[];
    m.ondataavailable=e=>D.push(e.data);m.onstop=()=>{st.getTracks().forEach(t=>t.stop());if(cur!==me)return;me.mine=URL.createObjectURL(new Blob(D,{type:m.mimeType}));me.show&&me.show()};
    m.start();rec={m,t:setTimeout(stopRec,6000)};if(b){b.innerHTML='Dừng, nghe thử';b.classList.add('rec')}
  }catch(e){rec=null;tell('Máy chưa cho app dùng micro. Không sao, cứ nói to rồi bấm nghe mẫu.')}};

/* ---------- lời giảng, Mệnh bài, trang giấy ---------- */
STEP.lx=(x,me)=>{const g=me.c.G;frame(`<p class="ask">Sư phụ giảng một phút</p><article class="lec"><h2>${ten(g.t)}</h2>${g.x.map(b=>beat(b,99)).join('')}</article>`,NEXT())};
const DIG='零一二三四五六七八九十', D1=['líng','yī','èr','sān','sì','wǔ','liù','qī','bā','jiǔ','shí'];
const numTok=n=>{const d=i=>[DIG[i],D1[i]];if(n<=10)return[d(n)];const a=n/10|0,b=n%10;return[...(a>1?[d(a)]:[]),d(10),...(b?[d(b)]:[])]};
const T=(...a)=>a.map(t=>Array.isArray(t)?t:[t,(DIC[t]||[''])[0]]);
const SP={
  age:{ask:'Bạn bao nhiêu tuổi?',o:()=>Array.from({length:25},(_,i)=>[i+16,String(i+16)]),make:n=>({s:T('我','今年',...numTok(n),'岁','。'),v:`Tôi năm nay ${n} tuổi.`,a:[Q1.x.age[n]]}),def:20},
  family:{ask:'Nhà bạn có mấy người, tính cả bạn?',o:()=>Array.from({length:11},(_,i)=>[i+2,String(i+2)]),make:n=>({s:T('我','家','有',...(n===2?['两']:numTok(n)),'个','人','。'),v:`Nhà tôi có ${n} người.`,a:[Q1.x.fam[n]]}),def:4},
  home:{ask:'Quê bạn ở tỉnh nào? (tên tỉnh trước 2025, chọn cái bạn quen gọi)',o:()=>TEN.que.map((q,i)=>[i,q[0]]),make:i=>{const q=TEN.que[i];return{s:[...T('我','的','故乡','是'),[q[1],q[2]],['。','']],v:`Quê tôi là ${q[0]}.`,a:[Q1.x.que,...q[3]]}},def:0}};
STEP.me=(x,me)=>{const m=me.c.ME,n=me.c.n,z=SP[m.sp],keep=o=>{S.me[n]={s:o.s.flatMap(t=>t[0]==='{TEN}'&&S.name?S.name.t.map(q=>[q[0],q[1]]):[t]),v:String(o.v).replace(/\{TEN\}/g,S.name?S.name.vi:'…'),a:idsOf(o)};save()};
  const done=o=>{keep(o);$('.body').innerHTML=`<p class="ask">Đã khắc vào Mệnh bài</p><div class="slip"><div class="ln">${toks(S.me[n].s,99)}<span class="vi">${esc(S.me[n].v)}</span></div></div><p class="mut ct">Đọc to câu này một lần, vì nó là chuyện thật của bạn.</p>`;play(S.me[n].a);foot(null,'')};
  if(z){frame(`<p class="ask">${ten(m.t)}</p><div class="picker"><label for="sp">${z.ask}</label><select id="sp">${z.o().map(([v,t])=>`<option value="${v}" ${v===z.def?'selected':''}>${esc(t)}</option>`).join('')}</select></div>`,`<div class="two"><button class="btn line" data-a="next">Bỏ qua</button><button class="btn" data-a="spec">Khắc câu này</button></div>`);me.spec=()=>done(z.make(+$('#sp').value));return}
  const L=m.sp==='count'?[{s:T('我','现在','有','九','十','个','字','。'),v:'Bây giờ tôi có chín mươi chữ.',a:Q1.x.cnt}]:m.x;me.o=L;
  if(L.length===1){frame(`<p class="ask">${ten(m.t)}</p>`,'');return done(L[0])}
  frame(`<p class="ask">${ten(m.t)}</p>${opts(L.map(o=>`${toks(o.s,99)}<small>${ten(o.v)}</small>`),'zhs')}`,'<button class="txt" data-a="next">Không câu nào đúng, bỏ qua</button>');me.pick=i=>done(L[i])};
STEP.pp=(x,me)=>{const c=me.c;frame(`<p class="ask">Bước cuối. Lấy bút, đặt điện thoại xuống bàn.</p><div class="page"><div class="pgh"><b>${c.n}</b><span lang="zh-Hans">${esc(c.zh)}</span><i></i><i></i><i></i></div>${c.W.map(w=>`<div class="pgr"><span class="cv" lang="zh-Hans">${w.h} <i lang="vi">${esc(w.p)}</i></span><span>${esc(w.m)}</span></div>`).join('')}</div>
   <p class="ct">Kẻ dọc ở 2/3 trang. Viết 5 nghĩa bên phải, rồi <b>tự nhớ mà viết</b> chữ và pinyin bên trái. Chưa ra thì để trống. Ba vòng tròn góc trên để dành cho ba lần lật lại.</p>`,'<button class="btn" data-a="cmp">Viết xong, mở ra so</button><button class="txt" data-a="cmp">Hôm nay không viết</button>');
  $('.page').classList.add('shut');me.cmp=()=>{$('.page').classList.remove('shut');$('.body .ct').innerHTML='Chữ nào sai thì viết lại đúng một lần bên cạnh. Không chép thêm.';foot(null,'','<button class="btn" data-a="next">Gập sổ</button>')}};
const finish=()=>{const s=S.ses,n=s.n,d=S.days[today()]||(S.days[today()]=[0,0]);if(n&&!S.done[n]){S.done[n]=today();d[0]++}else d[1]++;S.last=n;S.ses=null;cur=null;save();goTo('hom-nay');route();scrollTo(0,0)};

/* ---------- chuyển trang ---------- */
const PG={}, TAB=[['hom-nay','home','Hôm nay'],['truyen','book','Truyện'],['co-am','ear','Cổ âm'],['so-giay','pen','Sổ giấy'],['menh-bai','id','Mệnh bài']];
const goTo=h=>{if(location.hash.slice(1)!==h)history.pushState(null,'','#'+h)};
const theme=()=>{const r=document.documentElement;S.set.th==='auto'?r.removeAttribute('data-theme'):r.dataset.theme=S.set.th;r.style.setProperty('--fs',[.9,1,1.14][S.set.fs])};
const route=()=>{quiet();stopRec();pop.hidden=true;cur=null;sheet.hidden=true;sheet.innerHTML='';if(!S.intro)return intro();
  const [k,a]=(location.hash.slice(1)||'hom-nay').split('/'),p=PG[k]?k:'hom-nay';
  view.className='pg p-'+p;tabs.hidden=!doneN();
  tabs.innerHTML=TAB.map(([id,i,t])=>`<a href="#${id}"${id===p?' class="on" aria-current="page"':''}>${ic(i)}<span>${t}</span></a>`).join('');PG[p](a);scrollTo(0,0)};
const btn=(a,t,c='')=>`<button class="btn ${c}" data-a="${a}">${t}</button>`;
const seg=(name,list,on)=>`<div class="seg" role="group">${list.map(([v,t])=>`<button data-seg="${name}:${v}" class="${v===on?'on':''}" aria-pressed="${v===on}">${t}</button>`).join('')}</div>`;
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const INSTALL=`<h2>Đưa app ra màn hình chính</h2><p>Làm bước này trước khi học, vì tiến độ trong trình duyệt và trong app đã cài là hai cuốn sổ khác nhau.</p><h3>iPhone</h3><p>Mở link bằng Safari, bấm nút Chia sẻ (ô vuông có mũi tên lên), chọn “Thêm vào MH chính”.</p><h3>Android</h3><p>Mở link bằng Chrome, bấm nút ba chấm, chọn “Thêm vào màn hình chính” hoặc “Cài đặt ứng dụng”.</p><p>Mở app từ biểu tượng mới một lần khi còn mạng, chờ dòng “Đã cất đủ vào máy”. Từ đó mất mạng vẫn học được.</p><button class="btn" data-a="close">Hiểu rồi</button>`;

/* ---------- lần mở đầu tiên ---------- */
const TEST=['师父','江湖','灵气','天才','法宝','金丹'];
const intro=()=>{view.className='full';tabs.hidden=true;const you=CH[0].A.find(x=>x.s),i={k:0,hit:0};
  const show=(h,f='')=>{view.innerHTML=`<div class="ses stage intro"><div class="body">${h}</div><footer id="ft">${f}</footer></div>`};
  const ask=()=>{const w=BY[TEST[i.k]],o=shuffle([w,...shuffle(TEST.filter(h=>h!==w.h)).slice(0,2).map(h=>BY[h])]);
    show(`<p class="ask">${i.k+1}/6. Nghe, rồi đoán</p><div class="call">${say(w.id,'Nghe lại','xl')}</div>${opts(o.map(z=>esc(z.hv)),'three')}<div id="ans"></div>`);play(w.id);
    cur={intro:1,pick:n=>{const ok=o[n]===w;mark(n,o.indexOf(w));if(ok)i.hit++;$('#ans').innerHTML=answerCard(w);foot(ok,ok?'Đúng.':'Gần rồi.',btn('i-next','Tiếp'))}}};
  const voice=()=>{show(`<h1 class="big1">${i.hit}/6</h1><p class="ct">${i.hit>3?'Chưa học buổi nào mà tai bạn đã nghe được chừng ấy.':'Chưa học buổi nào mà đã mò ra được mấy từ rồi.'} Đó là của để dành: hơn nghìn năm trước, người Việt giữ lại cả một kho chữ như thế trong tiếng mình.</p><p class="ct">Giờ chọn giọng của bạn trong truyện.</p><div class="opts two"><button class="opt" data-gi="f">${ic('spk')} Giọng nữ</button><button class="opt" data-gi="m">${ic('spk')} Giọng nam</button></div>`,'');
    cur={intro:1,gi:g=>{S.set.gi=g;save();$$('[data-gi]').forEach(b=>b.classList.toggle('good',b.dataset.gi===g));play(CH[0].ME.x[0].a);foot(null,'',btn('i-go','Mở mắt ra'))}}};
  INTRO={wake:()=>{show(`<div class="flow" id="flow"><div class="ln r-M blur"><span class="who">Giọng lạ</span><div class="row"><span class="zh" lang="zh-Hans">${you.s.map(t=>`<b>${t[0]}</b>`).join('')}</span></div></div></div>`);
      play(you.a).then(()=>{const l=$('.ln');if(!l)return;l.classList.remove('blur');$('#flow').insertAdjacentHTML('beforeend','<p class="nar in">Có người gọi bạn trong bóng tối. Bạn không hiểu hắn nói gì.</p><p class="nar in">Khoan. Có chắc là bạn không hiểu tiếng Trung không?</p>');foot(null,'',btn('i-ask','Nghe thử sáu tiếng'))})},
    ask,next:()=>{++i.k<6?ask():voice()},go:()=>{S.intro=1;save();goTo('hom-nay');start(build(1))}};
  show(`<button class="wake" data-a="i-wake"><span class="ember"></span><b>Chạm để mở mắt</b><small>Có tai nghe thì đeo vào</small></button>`,standalone()?'':'<button class="txt" data-a="inst">Nên cài ra màn hình chính trước. Xem cách làm</button>')};
let INTRO={};

/* ---------- Hôm nay: đúng một nút ---------- */
const absent=()=>{const d=Object.keys(S.days).map(Number);return d.length?today()-Math.max(...d):0};
const BACK=['Ngươi đi {n} ngày. Vi sư không đếm đâu. (Có đếm.) Vào đi, chữ vẫn còn ấm.','{n} ngày không thấy mặt. Đại Vương nhớ ngươi. Vi sư thì bình thường thôi.','Về rồi à? Khỏi giải thích. Ngồi xuống, hôm nay vẫn năm chữ như cũ.'];
const offLine=()=>!canOff?'':off.done?`<p class="off ok">${ic('ok')} Đã cất đủ vào máy, mất mạng vẫn học được</p>`:off.err?'<p class="off">Chưa cất đủ để học khi mất mạng. Mở lại app lúc có mạng nhé</p>':`<p class="off">Đang cất vào máy để học khi mất mạng: ${Math.round(off.n/off.all*100)}%</p>`;
const pages=n=>[n,n-2,n-6].filter(k=>k>0);
const extra=n=>PLAN.E[n-6];
const orderLine=n=>{const c=CH[n-1],e=extra(n);return `<div class="cmd"><p><span>Lật trang</span><b>${pages(n).join(', ')}</b></p><p><span>Nhiệm vụ</span><b>${esc(c.P.t)}</b></p>${e?`<p><span>Còn giờ thì</span><b>${esc(e[0])}${e[1]?`, ${e[1]} phút`:''}</b></p>`:''}</div>`};
const when=()=>{const k=campDay();return k>=1&&k<=24?`Ngày ${k}/24 bế quan`:k<1&&k>-14?`${1-k} ngày nữa vào doanh`:''};
PG['hom-nay']=()=>{const s=S.ses,n=nextCh(),[dc,dr]=didToday(),d=due().length,L=doneN(),rest=dc>0&&!s,heavy=!s&&!dc&&!dr&&d>30&&n;
  const ab=absent(),c=CH[((s&&s.n)||(rest?L:n)||LAST)-1],plan=s||(heavy||!n?build(0):build(n));
  const G=[0,1,2].map(p=>plan.st.map((x,i)=>[x,i]).filter(x=>PART(x[0])===p)),m=g=>mins(g.map(x=>x[0]));
  const row=(g,t,sub)=>g.length?`<li class="${s&&g[g.length-1][1]<s.i?'fin':s&&g[0][1]<=s.i?'now':''}"><b>${m(g)} phút</b><span>${t}<small>${sub}</small></span></li>`:'';
  const top=`<div class="art" style="background-image:url(${ART(c.bg)})"></div><header class="hh"><span>${rank(n||LAST)}${when()?` · ${when()}`:''}</span><a class="ico" href="#cai-dat" aria-label="Cài đặt">${ic('gear')}</a></header>`;
  const title=`<div class="ttl"><b lang="zh-Hans">${esc(c.zh)}</b><span>Chương ${c.n}/30. ${esc(c.vi)}</span></div>`;
  let main;
  if(rest){main=`${title}<div class="card main"><h2>Hôm nay xong rồi. Cất máy thôi.</h2><p class="mut">Viết dòng lệnh này lên đầu trang sổ. Mai mở sổ ra là biết ngay phải làm gì.</p>${orderLine(L)}<a class="btn" href="#so-giay">Xem kỹ việc trên giấy</a>
    <p class="tease"><span>${n?'Chương sau':'Hết Quyển 1'}</span> ${esc(CH[L-1].next)}</p></div><div class="more">${btn('film:'+L,'Nghe lại chương này như xem phim','line')}${n?dc<2?btn('go','Vẫn còn hứng? Đi thêm một chương','txt2'):'<p class="mut ct">Hai chương một ngày là hết mức. Để dành cho mai.</p>':''}</div>`}
  else{const q=heavy?'Sương dày quá rồi. Hôm nay gỡ bớt chữ cũ trước, chưa học chữ mới.':!n?(d?'Có vài chữ sắp mờ. Gọi chúng lại đi.':'Không còn chữ nào phải gọi hôm nay. Ra ngoài kia chơi đi.'):ab>1&&!s?pick(BACK).replace('{n}',ab):c.home[1],r=heavy||!n||ab>1&&!s?'M':c.home[0];
    main=`${title}<blockquote class="r-${r}"><small>${r==='M'?'Sư phụ':NM[r]}</small>${ten(q)}</blockquote>${plan.st.length?`<div class="card main">${btn('go',s?`Học tiếp, còn ${mins(s.st.slice(s.i))} phút`:heavy||!n?`Gỡ sương, ${mins(plan.st)} phút`:`Vào chương ${n}`,'big')}
    <ol class="three">${row(G[0],S.done[21]&&!S.done[29]?'Giữ chữ cho sư phụ':'Gỡ sương',`gọi lại ${G[0].length} chữ cũ`)}${n&&!heavy||s&&s.n?row(G[1],`Vào truyện`,'nghe trước, đọc sau, nhận 5 chữ mới')+row(G[2],'Nói ra, rồi cất máy','lồng tiếng một cảnh, nhận việc trên giấy'):''}</ol></div>`:''}`}
  const kept=CORE.filter(w=>S.c[w.h]&&S.c[w.h][0]>3).length;
  view.innerHTML=`<section class="home stage">${top}${main}</section><section class="under">${L?`<div class="nums"><div><b>${words()}</b>chữ đang giữ</div><div><b>${kept}</b>chữ đã có rễ</div><div><b>${kg()}</b>kg Đại Vương</div></div>`:''}${offLine()}${!standalone()&&canOff&&L<7?btn('inst','Đưa app ra màn hình chính','line'):''}${canSave?'':'<p class="off">Trình duyệt này đang chặn lưu tiến độ. Hãy mở ngoài chế độ ẩn danh.</p>'}</section>`};
const go=()=>{if(S.ses&&S.ses.st.length){const s=S.ses;if(s.day!==today()&&s.st[s.i]&&s.st[s.i].t==='rv')return start(build(s.n));return start(s)}
  const n=nextCh(),[dc,dr]=didToday();start(build(!n||(!dc&&!dr&&due().length>30)?0:n))};

/* ---------- Truyện ---------- */
const ARC={1:'Hoang Thổ',7:'Vạn Tu Doanh',14:'Chợ chữ',19:'Trúc Cơ',23:'Nghịch thiên',28:'Thiên Môn'}, UND=['','Loáng thoáng','Được một nửa','Gần hết','Trọn vẹn'];
const best=n=>Math.max(0,...S.film.filter(f=>f[0]===n).map(f=>f[1]));
PG['truyen']=a=>{if(a&&S.done[a])return chapter(+a);const n=nextCh();
  view.innerHTML=`<header class="ph"><h1>Vô Thanh Chi Ngoại</h1><p>Mục tiêu là xem lại từng chương mà không cần phụ đề.</p></header><div class="chs">${CH.map(c=>{const o=S.done[c.n],u=best(c.n);return `${ARC[c.n]?`<h2>${ARC[c.n]}</h2>`:''}${o?`<a class="ch" href="#truyen/${c.n}"><i style="background-image:url(${ART(c.bg)})"></i><span><b lang="zh-Hans">${esc(c.zh)}</b>${c.n}. ${esc(c.vi)}<small>${u?`Không phụ đề: ${UND[u].toLowerCase()}`:'Chưa thử không phụ đề'}</small></span>${ic('go')}</a>`:c.n===n?`<a class="ch next" href="#hom-nay"><i style="background-image:url(${ART(c.bg)})"></i><span><b lang="zh-Hans">${esc(c.zh)}</b>${c.n}. ${esc(c.vi)}<small>Chương kế tiếp</small></span>${ic('go')}</a>`:`<div class="ch lock"><i></i><span>${c.n}. Còn trong sương</span></div>`}`}).join('')}</div>`};
const wrow=w=>`<button class="wr" data-w="${w.h}"><b lang="zh-Hans">${w.h}</b><span>${esc(w.p)}<small>${esc(w.m)}</small></span><em>${esc(w.hv)}</em></button>`;
const chapter=n=>{const c=CH[n-1];view.innerHTML=`<section class="stage chap"><div class="art" style="background-image:url(${ART(c.bg)})"></div><a class="back" href="#truyen">Tất cả chương</a><div class="ttl"><b lang="zh-Hans">${esc(c.zh)}</b><span>Chương ${n}. ${esc(c.vi)}</span></div></section>
  <div class="pad">${btn('film:'+n,`${ic('play')} Xem như phim, tắt phụ đề`)}${best(n)?`<p class="mut ct">Lần tốt nhất bạn hiểu ${UND[best(n)].toLowerCase()}.</p>`:''}<h2>Năm chữ</h2><div class="wrs">${c.W.map(w=>wrow(BY[w.h])).join('')}</div><h2>Từ phim</h2><div class="wrs">${c.F.map(w=>wrow(BY[w.h])).join('')}</div>
  <h2>Đọc lại truyện</h2><div class="read">${[...c.A,...c.B].filter(x=>x!=='@name').map(x=>beat(x,n)).join('')}</div><article class="lec"><h2>${ten(c.G.t)}</h2>${c.G.x.map(b=>beat(b,99)).join('')}</article></div>`};
const hold=(ms,me)=>new Promise(r=>{const t=setTimeout(r,ms);me.skip=()=>{clearTimeout(t);r()}});
const film=async n=>{quiet();const c=CH[n-1],me=cur={film:1,m:'off'};view.className='full';tabs.hidden=true;sheet.hidden=true;scrollTo(0,0);const L=[...c.A,...c.B].filter(x=>x!=='@name');
  view.innerHTML=`<div class="ses stage film"><div class="art" style="background-image:url(${ART(c.bg)})"></div><header><button class="x" data-a="unfilm" aria-label="Thoát">${ic('x')}</button><div class="prog"><i><b id="fp" style="width:0"></b></i></div></header><div class="body" data-a="skip"><div id="cap"></div></div><footer id="ft">${seg('sub',[['off','Không phụ đề'],['zh','Chữ Hán'],['all','Đủ']],'off')}</footer></div>`;
  const draw=x=>{me.x=x;const cap=$('#cap');if(!cap)return;if(typeof x==='string'){cap.innerHTML=`<p class="nar in">${ten(x)}</p>`;return}const silent=!idsOf(x).length;cap.innerHTML=me.m==='off'&&!silent?`<div class="ln r-${x.r}"><span class="who">${who(x.r,n)}</span><div class="wave"><i></i><i></i><i></i><i></i><i></i></div></div>`:line(x,99,{novi:me.m!=='all'})};
  me.draw=()=>me.x&&draw(me.x);
  for(let i=0;i<L.length;i++){if(cur!==me)return;const x=L[i];draw(x);const p=$('#fp');if(p)p.style.width=(i+1)/L.length*100+'%';
    if(typeof x==='string')await hold(1000+x.split(' ').length*215,me);else if(idsOf(x).length){await play(idsOf(x));if(cur!==me)return;await hold(420,me)}else await hold(2600,me)}
  if(cur!==me)return;$('.body').removeAttribute('data-a');$('#cap').innerHTML=`<div class="card"><h2>Không phụ đề, bạn hiểu chừng nào?</h2>${opts(UND.slice(1).map(esc))}</div>`;$('#ft').innerHTML='';
  me.pick=i=>{S.film.push([n,i+1]);save();goTo('truyen');route()}};

/* ---------- Cổ âm: tra, luật, đoán ---------- */
let TRA=null;const loadTra=()=>TRA?Promise.resolve(TRA):fetch('tra.txt').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>TRA=t.split('\n').map(l=>{const a=l.split('|');return{h:a[0],n:a[1],hv:a[2],m:a[3],g:+a[4],k:a[2].toLowerCase(),b:bare(a[2])}}));
const bare=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const DIA={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù',v:'ǖǘǚǜ'};
const py1=n=>{const t=+n.slice(-1),b=n.slice(0,-1);if(t===5)return b.replace(/v/g,'ü');let k=b.includes('a')?b.indexOf('a'):b.includes('e')?b.indexOf('e'):b.includes('ou')?b.indexOf('o'):-1;if(k<0)for(let i=0;i<b.length;i++)if('aeiouv'.includes(b[i]))k=i;return (b.slice(0,k)+DIA[b[k]][t-1]+b.slice(k+1)).replace(/v/g,'ü')};
const pyAll=n=>n.split(' ').map((x,i)=>(i&&/^[aeo]/.test(x)?'’':'')+py1(x)).join('');
const sound=(n,h='')=>{const a=n.split(' ');return a.map((x,i)=>{let t=+x.slice(-1),b=x.slice(0,-1),y=a[i+1]&&+a[i+1].slice(-1);if(t===3&&y===3)t=2;if(h[i]==='不'&&y===4)t=2;if(h[i]==='一'&&t===1&&y&&a.length>1)t=y===4?2:i?t:4;return 's:'+b+t})};
const GR={4:'tu tiên',5:'quân sự'};
const trow=r=>`<div class="tr"><b class="zh" lang="zh-Hans">${esc(r.h)}</b><div><span class="pyt">${r.n.split(' ').map(x=>`${py1(x)}${toneSvg(+x.slice(-1))}`).join('')}</span><em>${esc(r.hv)}</em>${GR[r.g]?`<i class="tag">${GR[r.g]}</i>`:''}<small>${esc(r.m)}</small></div>${say(sound(r.n,r.h),'Nghe')}</div>`;
const find=q=>{q=q.normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ');if(!q)return[];const zh=/[\u4e00-\u9fff]/.test(q),b=bare(q),mark=b!==q,R=[];
  for(let i=0;i<TRA.length;i++){const r=TRA[i];let s=0;if(zh)s=r.h===q?9:r.h.startsWith(q)?6:r.h.includes(q)?4:0;else{s=r.k===q?9:!mark&&r.b===b?7:r.k.startsWith(q+' ')?5:!mark&&r.b.startsWith(b+' ')?4:0;if(!s&&q.length>2){const m=r.m.toLowerCase();s=m.split(/, |; /).includes(q)?6:m.includes(q)?2:0}}if(s)R.push([s+(r.g===1?.6:r.g>3?.5:r.g===2?.3:0)-i/1e6-r.h.length*.05,r])}
  return R.sort((a,b)=>b[0]-a[0]).slice(0,24).map(x=>x[1])};
const toneHV=s=>{const d=s.toLowerCase().normalize('NFD'),b=d.replace(/[\u0300-\u0323]/g,'');if(/(p|t|c|ch)$/.test(b))return 0;const so=/^(m|n|l|v|d)/.test(b);return d.includes('\u0300')?2:d.includes('\u0309')?3:d.includes('\u0301')||d.includes('\u0323')?4:d.includes('\u0303')?(so?3:4):so?2:1};
const TNAME=s=>{const d=s.normalize('NFD');return d.includes('\u0300')?'dấu huyền':d.includes('\u0309')?'dấu hỏi':d.includes('\u0301')?'dấu sắc':d.includes('\u0323')?'dấu nặng':d.includes('\u0303')?'dấu ngã':'dấu ngang'};
let caTab='tra', caQ='', gm=null;
PG['co-am']=()=>{view.innerHTML=`<header class="ph"><h1>Cổ âm</h1><p>Bạn biết sẵn hàng nghìn từ tiếng Trung. Chỉ là chúng đang nói giọng Việt.</p></header><div class="pad">${seg('ca',[['tra','Tra từ'],['luat','Luật'],['doan','Đoán âm'],['py','Pinyin']],caTab)}<div id="ca"></div></div>`;caDraw()};
const caDraw=()=>{const b=$('#ca');if(!b)return;
  if(caTab==='tra'){b.innerHTML=`<div class="inrow"><input id="tq" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="kỷ luật, tập hợp, độ kiếp…" value="${esc(caQ)}" aria-label="Gõ một từ Hán Việt, tiếng Việt hoặc chữ Hán"></div><div id="tr"></div>`;const go=()=>{const q=caQ;const o=$('#tr');if(!o)return;
      if(!q.trim()){o.innerHTML=`<p class="mut">Gõ từ bạn săn được trong ngày. Đoán thanh trước, rồi mới gõ. Thử một từ:</p><div class="chips">${PLAN.hunt.map(h=>`<button class="chip" data-hunt="${h}">${h}</button>`).join('')}</div>`;return}
      loadTra().then(()=>{if(q!==caQ)return;const R=find(q);o.innerHTML=R.length?R.map(trow).join('')+'<p class="mut">Tiếng đọc ghép từ từng âm tiết của người thật, nên nghe hơi rời.</p>':'<p class="mut">Không thấy. Có thể đây là từ thuần Việt, hoặc tiếng Trung nói bằng từ khác.</p>'}).catch(()=>o.innerHTML='<p class="mut">Chưa tải được bảng tra. Thử lại khi có mạng.</p>')};
    $('#tq').oninput=e=>{caQ=e.target.value;clearTimeout(go.t);go.t=setTimeout(go,160)};go();return}
  if(caTab==='luat'){b.innerHTML=PLAN.law.map(([t,R,x])=>`<h2>${t}</h2><p class="mut">${x}</p><div class="laws">${R.map(([a,z,pc,hv,p,h])=>`<div class="law"><span><b>${a}</b> ${z}</span><button class="eg" data-say="${syl(p)}"><b class="zh" lang="zh-Hans">${h}</b> ${hv}, ${p}</button>${pc?`<i title="Đúng ${pc}%"><b style="width:${pc}%"></b></i><small>${pc}%</small>`:'<i></i><small></small>'}</div>`).join('')}</div>`).join('');return}
  if(caTab==='py'){b.innerHTML=`<h2>Đọc pinyin bằng miệng người Việt</h2><p class="mut">Chạm vào để nghe người thật đọc.</p><div class="pys">${PLAN.py.map(([k,x,s,h])=>`<button data-say="s:${s}"><b>${k}</b><span>${x}</span><em class="zh" lang="zh-Hans">${h}</em></button>`).join('')}</div>`;return}
  b.innerHTML='<p class="mut">Đang mở…</p>';loadTra().then(()=>{if(caTab==='doan')game()}).catch(()=>b.innerHTML='<p class="mut">Chưa tải được bảng tra. Thử lại khi có mạng.</p>')};
const game=()=>{const b=$('#ca');if(!gm||gm.day!==today())gm={k:0,ok:0,day:today(),r:0};
  if(gm.k>=8){b.innerHTML=`<div class="card ct"><h1 class="big1">${gm.ok}/8</h1><p>${gm.ok>5?'Thanh điệu là thứ người nước ngoài khóc vì nó. Bạn đoán được bằng tiếng mẹ đẻ.':'Mở tab Luật xem lại bảng thanh điệu, rồi thử lượt nữa.'}</p>${gm.r<1?btn('g-more','Thêm một lượt'):'<p class="mut">Hai lượt là đủ cho hôm nay.</p>'}</div>`;return}
  const P=game.p||(game.p=TRA.filter(r=>r.g<3&&r.h.length===2&&!r.m.includes('cũ')&&r.hv.split(' ').length===2&&r.n.split(' ').every((x,i)=>+x.slice(-1)===toneHV(r.hv.split(' ')[i])&&+x.slice(-1)<5)).slice(0,1400)),r=pick(P),a=r.n.split(' '),t=x=>+x.slice(-1),W=new Set([r.n]);
  while(W.size<3){const z=[...a],i=Math.random()*2|0;z[i]=z[i].slice(0,-1)+(1+(t(z[i])+Math.random()*3|0)%4);if(Math.random()<.35){const j=1-i;z[j]=z[j].slice(0,-1)+(1+(t(z[j])+Math.random()*3|0)%4)}W.add(z.join(' '))}
  const o=shuffle([...W]);b.innerHTML=`<p class="ask">Lượt ${gm.k+1}/8. Đoán pinyin bằng dấu tiếng Việt</p><div class="call"><b class="vm">${esc(r.hv)}</b></div>${opts(o.map(n=>`<span class="tone two">${n.split(' ').map(x=>toneSvg(t(x))).join('')}<b>${pyAll(n)}</b></span>`),'three')}<div id="ans"></div><div id="gf"></div>`;
  cur={pick:i=>{const ok=o[i]===r.n;mark(i,o.indexOf(r.n));gm.k++;if(ok)gm.ok++;play(sound(r.n,r.h));$('#ans').innerHTML=`<div class="ansc"><b lang="zh-Hans">${r.h}</b><span>${pyAll(r.n)}</span><em>${esc(r.m||r.hv)}</em></div><p class="mut ct">${r.hv.split(' ').map((s,i)=>`${s}: ${TNAME(s)}, thanh ${t(a[i])}`).join('. ')}.</p>`;$('#gf').innerHTML=btn('g-next',gm.k<8?'Từ tiếp':'Xem điểm')}}};

/* ---------- Sổ giấy ---------- */
let sgTab='';const zhs=s=>toks(s.split(' ').map(t=>/[，。？！]/.test(t)?[t,'']:[t,(DIC[t]||['',''])[0]]),99,{});
const zhText=s=>esc(s).replace(/[\u4e00-\u9fff，。？！…]+/g,m=>`<span class="zh" lang="zh-Hans">${m}</span>`);
const dayLine=n=>S.me[n]?S.me[n]:(duets(CH[n-1])[0]||[])[1];
const preDone=()=>PLAN.pre.every(p=>S.tick['pre-'+p[0]]);
PG['so-giay']=()=>{const k=campDay();if(!sgTab)sgTab=k<1&&!preDone()&&doneN()>4?'truoc':'mai';
  view.innerHTML=`<header class="ph"><h1>Sổ giấy</h1><p>Một cuốn sổ bỏ túi, mỗi ngày một trang. Mười phút, chia ba lần, không cần điện thoại.</p></header><div class="pad">${seg('sg',[['mai','Ngày mai'],['24','24 ngày'],['cach','Cách làm'],['truoc','Chuẩn bị']],sgTab)}<div id="sg"></div></div>`;sgDraw()};
const mock=n=>{const c=CH[n-1];return `<div class="page"><div class="pgh"><b>${n}</b><small>lật ${pages(n-1).filter(x=>x>0).join(', ')}</small><i></i><i></i><i></i></div>${c.W.map(w=>`<div class="pgr"><span class="cv" lang="zh-Hans">${w.h} <i lang="vi">${esc(w.p)}</i></span><span>${esc(w.m)}</span></div>`).join('')}<div class="pgs"><span class="zh" lang="zh-Hans">${(dayLine(n)||{s:[]}).s.map(t=>t[0]).join('')}</span></div></div>`};
const anchors=n=>PLAN.anchor.map(([id,t,m,x,L])=>`<section class="anc"><h3>${t}</h3><p class="mut">${m} phút. ${x}.</p><ul>${L.map((l,i)=>`<li>${zhText(n&&id==='trua'&&!i?l.replace('các trang ghi trong dòng lệnh',`trang ${pages(n).join(', ')}`):l)}</li>`).join('')}</ul></section>`).join('');
const sgDraw=()=>{const b=$('#sg');if(!b)return;const n=doneN(),k=campDay();
  if(sgTab==='mai'){if(!n){b.innerHTML='<p>Học xong chương 1 thì trang này mới có việc cho bạn.</p>';return}
    const c=CH[n-1],e=extra(n),d=dayLine(n);
    b.innerHTML=`<div class="card"><p class="mut">Tối nay viết lên đầu trang ${n+1>30?30:n+1}:</p>${orderLine(n)}</div><h2>Ba mốc, mười phút</h2>${anchors(n)}${d?`<div class="ctx"><small>Câu của ngày</small>${line({r:'',s:d.s,v:d.v,a:d.a},99)}</div>`:''}
      <h2>Nhiệm vụ: ${esc(c.P.t)}</h2>${c.P.x.map(x=>`<p>${zhText(x)}</p>`).join('')}${e?`<h2>Còn giờ thì: ${esc(e[0])}</h2>${e[1]?`<p class="mut">${e[1]} phút</p>`:''}<p>${zhText(e[2])}</p>`:'<p class="mut">Việc thêm bắt đầu từ ngày vào doanh. Bây giờ ba mốc là đủ.</p>'}
      <h2>Lỡ không có máy</h2><ul>${PLAN.off.map(x=>`<li>${x}</li>`).join('')}</ul>`;return}
  if(sgTab==='24'){b.innerHTML=`<p class="mut">Tối học một chương, ngày hôm sau làm việc trên giấy của chương đó. Chạm vào một ngày để xem kỹ.</p><div class="days">${PLAN.E.map((e,i)=>{const m=i+6,c=CH[m-1];return `<details class="${i+1===k?'today':''}"><summary><b>${i+1}</b><span>${vnDate(campDate(i+1))}<small>${esc(c.P.t)}${e[1]?` · ${esc(e[0])}, ${e[1]} phút`:' · nghỉ'}</small></span></summary><p><b>Lật trang</b> ${pages(m).join(', ')}</p><p><b>${esc(c.P.t)}.</b> ${c.P.x.map(zhText).join(' ')}</p><p><b>${esc(e[0])}.</b> ${zhText(e[2])}</p><p><b>Tối có máy:</b> chương ${m+1}.</p></details>`}).join('')}</div><p class="mut">Đi nhanh hay chậm hơn lịch đều được. Trang “Ngày mai” luôn chạy theo chương bạn đang học thật.</p>`;return}
  if(sgTab==='cach'){b.innerHTML=`<h2>Một trang sổ</h2><p>Số trang là số chương. Bên trái viết chữ và pinyin, bên phải viết nghĩa. Che một bên là thành bài kiểm tra.</p>${mock(Math.max(7,Math.min(30,n||7)))}<p class="mut">Ba vòng tròn là ba lần lật lại: hôm sau, ba ngày sau, một tuần sau. Tô đủ ba vòng thì thôi, không lật nữa.</p>
     <h2>Buổi tối có máy</h2><ol>${PLAN.eve.map(([m,x])=>`<li>${x} <span class="mut">${m} phút</span></li>`).join('')}</ol><h2>Ban ngày, ba mốc</h2><p>Mỗi mốc bám vào một việc ngày nào cũng có, nên không cần nhớ để học. Tới việc đó là tới giờ học.</p>${anchors(0)}
     <h2>Muốn học thêm một, hai tiếng</h2><div class="wk">${PLAN.week.map(([a,m,x])=>`<div><b>${a}</b><span>${m}</span><small>${x}</small></div>`).join('')}</div><h2>Để không bỏ giữa chừng</h2><ul>${PLAN.rule.map(x=>`<li>${x}</li>`).join('')}</ul><h2>Mấy ngày liền không có máy</h2><ul>${PLAN.off.map(x=>`<li>${x}</li>`).join('')}</ul>`;return}
  b.innerHTML=`<p>Mười phút, làm một lần, trước tối ${vnDate(campDate(0))}.</p><div class="pre">${PLAN.pre.map(([id,t,m,x])=>`<div class="pr ${S.tick['pre-'+id]?'on':''}"><button class="ck" data-tick="pre-${id}" aria-pressed="${!!S.tick['pre-'+id]}" aria-label="Đánh dấu xong: ${t}">${ic('ok')}</button><div><h3>${t}</h3><p>${x} <span class="mut">${m} phút</span></p>${id==='bia'?`<div class="gate">${PLAN.gate.map(([s,v])=>`<div>${zhs(s)}<small>${v}</small></div>`).join('')}</div>`:id==='phao'?`<table class="phao">${PLAN.phao.map(([a,z])=>`<tr><th>${a}</th><td>${z}</td></tr>`).join('')}</table>`:''}</div></div>`).join('')}</div><label class="fld">Ngày bắt đầu quân sự <input type="date" id="sd" value="${S.start}"></label>`;
  $('#sd').onchange=e=>{if(/^\d{4}-\d\d-\d\d$/.test(e.target.value)){S.start=e.target.value;save();sgDraw()}}};

/* ---------- Mệnh bài ---------- */
const TALK=[6,9,8,23,15,17,29,21,19,12,27,30];
PG['menh-bai']=()=>{const A=TALK.filter(n=>S.me[n]),B=Object.keys(S.me).map(Number).filter(n=>!TALK.includes(n)).sort((a,b)=>a-b);const L=n=>`<div class="ln">${`<div class="row">${toks(S.me[n].s,99)}${say(S.me[n].a,'Nghe câu này')}</div>`}<span class="vi">${esc(S.me[n].v)}</span></div>`;
  view.innerHTML=`<header class="ph"><h1>Mệnh bài</h1><p>Toàn chuyện thật của bạn. Hết ba mươi chương, đây là bài tự giới thiệu một phút.</p></header><div class="pad"><div class="slip big">${S.name?`<div class="bigname" lang="zh-Hans">${S.name.t.map(o=>`<span><i>${esc(o[1])}</i>${o[0]}</span>`).join('')}</div><p class="ct">${esc(S.name.vi)}</p>`:'<p class="ct mut">Chương 6, sương sẽ trả lại tên cho bạn.</p>'}</div>
   ${A.length?`<h2>Bài tự giới thiệu, ${A.length}/12 câu</h2>${btn('talk',`${ic('play')} Nghe trọn bài`)}<div class="read">${A.map(L).join('')}</div>`:''}${B.length?`<h2>Những câu khác</h2><div class="read">${B.map(L).join('')}</div>`:''}${S.done[6]?btn('rename','Đổi tên','line'):''}<p class="mut">Tất cả chỉ nằm trong máy này.</p></div>`};
const rename=()=>{openSheet('<h2>Đổi tên</h2><div id="flow"></div><button class="txt" data-a="close">Thôi</button>');const me={done:()=>{const n=S.name;if(S.me[6])S.me[6]={s:[['我','wǒ'],['叫','jiào'],...n.t.map(t=>[t[0],t[1]]),['。','']],v:`Tôi tên là ${n.vi}.`,a:[Q1.x.jiao,...nameIds()]};save();closeSheet();route()}};askName(me)};

/* ---------- Cài đặt, nguồn ---------- */
PG['cai-dat']=()=>{const s=S.set,F=(t,n,l,h='')=>`<div class="fld"><span>${t}${h?`<small>${h}</small>`:''}</span>${seg(n,l,String(s[n]))}</div>`;
  view.innerHTML=`<header class="ph"><h1>Cài đặt</h1></header><div class="pad">${F('Phụ đề tiếng Việt','sub',[['auto','Tự ẩn'],['on','Luôn hiện'],['off','Luôn ẩn']],'Tự ẩn khi mọi chữ trong câu đều đã học')}${F('Pinyin trên đầu chữ','py',[['auto','Tự ẩn'],['on','Luôn hiện'],['off','Luôn ẩn']],'Tự ẩn với chữ đã nhớ qua hai lần gọi lại')}${F('Giọng của bạn','gi',[['f','Nữ'],['m','Nam']])}${F('Cỡ chữ','fs',[['0','Nhỏ'],['1','Vừa'],['2','To']])}${F('Màu nền','th',[['auto','Theo máy'],['dark','Tối'],['light','Sáng']])}
   <h2>Giữ tiến độ</h2><p class="mut">Tiến độ nằm trong máy này. Đổi máy hoặc xóa trình duyệt thì mất, nên thỉnh thoảng lưu một bản.</p><div class="two">${btn('exp','Lưu ra tệp','line')}<label class="btn line">Mở tệp đã lưu<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
   <h2>Quyển 2: Hạ Sơn</h2><p>Sau chương 30, bạn xuống núi: 300 từ giao tiếp cơ bản (HSK 1), mỗi buổi 10 phút. Đây là bản app đầu tiên, tiến độ cũ vẫn còn.</p><a class="btn line" href="quyen2.html">Mở Quyển 2</a>
   ${canOff?'<h2>Cài và học khi mất mạng</h2>'+offLine()+btn('inst','Cách đưa app ra màn hình chính','line'):''}
   <h2>Nguồn và cơ sở</h2><p class="mut">Truyện, lời giảng và tranh nền do Claude làm riêng cho app này, chưa có giáo viên tiếng Trung duyệt. Phiên âm và âm Hán Việt đã đối chiếu bằng từ điển. Thoại nhân vật là giọng máy, từ lẻ phần lớn là người thật đọc.</p><ul class="src">${SRC.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>${btn('wipe','Xóa hết, đi lại từ chương 1','txt2')}</div>`;
  $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{const o=clean(JSON.parse(t));if(!o)throw 0;S=o;save();theme();goTo('hom-nay');route();tell('Đã mở lại tiến độ.')}).catch(()=>tell('Tệp này không phải tiến độ của app.'))}};
const SRC=[['Tiếng người đọc: audio-cmn, CC BY-SA','https://github.com/hugolpz/audio-cmn'],['Từ điển Trung Việt CVDICT, CC BY-SA 4.0','https://github.com/ph0ngp/CVDICT'],['Bảng âm Hán Việt hanviet-pinyin-wordlist, MIT','https://github.com/ph0ngp/hanviet-pinyin-wordlist'],['Danh sách từ HSK, MIT','https://github.com/drkameleon/complete-hsk-vocabulary'],['Nét chữ: Hanzi Writer và Make Me a Hanzi','https://hanziwriter.org'],['Giọng máy: Kokoro v1.1 zh, Apache 2.0','https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh'],['Phông: Alegreya, Ma Shan Zheng, LXGW WenKai, OFL','https://github.com/lxgw/LxgwWenKai'],
 ['Đưa tay theo thanh điệu giúp nhớ thanh và nhớ từ (Baills và cộng sự, 2018)','https://consensus.app/papers/details/w:c3a932d5-af07-449b-8b98-8934151d2916/'],['Tự nhớ ra hình chữ hiệu quả hơn đọc lại (Kang, 2010)','https://consensus.app/papers/details/w:88862a1d-893d-495d-8c5d-b34eb8725318/'],['Tự gọi từ ra rồi nghe đáp án hiệu quả hơn nhại theo (Kang và cộng sự, 2013)','https://consensus.app/papers/details/w:d4183d71-f2b4-4bd2-a6f5-a6d0d53755c1/'],['Gắn việc học vào một việc có sẵn trong ngày (Sheeran và cộng sự, 2024)','https://consensus.app/papers/details/w:57e9dd59-a540-44e6-b1e8-0b8284c6ad06/'],['Kể lại cùng một chuyện nhiều lần để nói trôi hơn (Thai và Boers, 2015)','https://consensus.app/papers/details/w:57fd031e-9a55-40bd-afaa-782b91668f48/']];

/* ---------- cất vào máy để học khi mất mạng ---------- */
const CACHE='vtcn-audio-1', canOff=window.top===window&&'serviceWorker'in navigator&&'caches'in window&&/^https?:$/.test(location.protocol);
const off={n:0,all:1,done:false,err:false};
const needFiles=()=>{const g=S.set.gi||'m',P=[...new Set(Object.values(CLIP))].map(k=>k[0]==='h'?k+g:k);return[...P.map(k=>`audio2/${k}.json`),...'abcdefghjklmnopqrstwxyz'.split('').map(k=>`audio2/s${k}.json`),...new Set(CH.map(c=>ART(c.bg))),'tra.txt','s1.json']};
let busy=false;const fetchAll=async()=>{if(busy||!canOff)return;busy=true;off.err=false;
  try{await navigator.serviceWorker.ready;const c=await caches.open(CACHE),L=needFiles();off.all=L.length;off.n=0;off.done=false;
    let i=0;const one=async()=>{while(i<L.length){const u=L[i++];if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r)}off.n++;const e=$('.off');if(e&&off.n%6===0)e.outerHTML=offLine()}};
    await Promise.all([one(),one(),one()]);off.done=true}catch(e){off.err=true}busy=false;const e=$('.off');if(e)e.outerHTML=offLine()};

/* ---------- thao tác ---------- */
const ACT={go,next,check,close:closeSheet,quit:()=>{S.ses&&save();goTo('hom-nay');route()},beat:goBeat,show:()=>cur&&cur.show&&cur.show(),hit:()=>cur.judge(true),miss:()=>cur.judge(false),duet:()=>cur.duet(),rec:record,mine:()=>playMine(cur),spec:()=>cur.spec(),cmp:()=>cur.cmp(),
  inst:()=>openSheet(INSTALL),'i-wake':()=>INTRO.wake(),'i-ask':()=>INTRO.ask(),'i-next':()=>INTRO.next(),'i-go':()=>INTRO.go(),unfilm:()=>{const n=S.film&&location.hash;cur=null;route()},skip:()=>{if(cur&&cur.film){if(!au.paused)quiet();cur.skip&&cur.skip()}},
  'g-next':()=>game(),'g-more':()=>{gm={k:0,ok:0,day:today(),r:gm.r+1};game()},talk:()=>play(TALK.filter(n=>S.me[n]).flatMap(n=>S.me[n].a)),rename,
  exp:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='vo-thanh-tien-do.json';a.click()},
  wipe:()=>openSheet(`<h2>Đi lại từ chương 1?</h2><p>Toàn bộ chữ, tên và Mệnh bài trong máy này sẽ mất. Không lấy lại được nếu chưa lưu ra tệp.</p><div class="two">${btn('close','Thôi, giữ lại','line')}${btn('wipe2','Xóa hết')}</div>`),wipe2:()=>{const g=S.set;S=fresh();S.set=g;save();closeSheet();goTo('hom-nay');route()}};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(e.target===sheet)return closeSheet();
  if(b=q('[data-say]')){e.stopPropagation();play(b.dataset.say.split(' '),b.dataset.again?.75:1,b.classList.contains('say')?b:null);b.dataset.again=b.dataset.again?'':'1';return}
  if(b=q('[data-tk]'))return openTok(b.dataset.h,b.dataset.p,b.dataset.tk);
  if(b=q('[data-o]'))return cur&&cur.pick&&!b.disabled&&cur.pick(+b.dataset.o);
  if(b=q('[data-tile]')){if(cur.put.length<cur.ans.length)cur.put.push(+b.dataset.tile);return tiles()}
  if(b=q('[data-un]')){cur.put.splice(+b.dataset.un,1);return tiles()}
  if(b=q('[data-w]'))return showWord(b.dataset.w);
  if(b=q('[data-gi]'))return cur.gi(b.dataset.gi);
  if(b=q('[data-hunt]')){caQ=b.dataset.hunt;return caDraw()}
  if(b=q('[data-tick]')){const k=b.dataset.tick;S.tick[k]?delete S.tick[k]:S.tick[k]=today();save();const o=b.closest('.pr');o.classList.toggle('on',!!S.tick[k]);b.setAttribute('aria-pressed',!!S.tick[k]);if(k.startsWith('pre-')&&S.tick[k]&&preDone())tell('Xong phần chuẩn bị. Vi sư hài lòng, mà chỉ nói một lần thôi.');return}
  if(b=q('[data-seg]')){const [k,v]=b.dataset.seg.split(':');if(k==='ca'){caTab=v;cur=null;quiet();$$('.seg button').forEach(x=>x.classList.toggle('on',x===b));return caDraw()}if(k==='sg'){sgTab=v;$$('.seg button').forEach(x=>x.classList.toggle('on',x===b));return sgDraw()}
    if(location.hash.slice(1)!=='cai-dat'&&cur&&cur.film){cur.m=v;$$('.seg button').forEach(x=>x.classList.toggle('on',x===b));return cur.draw()}
    S.set[k]=k==='fs'?+v:v;save();theme();$$('button',b.parentNode).forEach(x=>x.classList.toggle('on',x===b));if(k==='gi'){play(CH[0].ME.x[0].a);fetchAll()}return}
  if(b=q('[data-a]')){const a=b.dataset.a;if(a==='sub'){b.outerHTML=`<span class="vi">${b.dataset.v}</span>`;return}if(a.startsWith('film:'))return film(+a.slice(5));return ACT[a]&&ACT[a]()}
  if(!pop.hidden&&!q('#pop'))pop.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)return closeSheet();if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(/^[1-4]$/.test(e.key)){const b=$$('.opt')[e.key-1];b&&b.click()}else if((e.key===' '||e.key==='Enter')&&!e.target.closest('button,a,summary')){const b=$('#ft .btn:last-of-type')||$('.home .btn');if(b){e.preventDefault();b.click()}}});
addEventListener('hashchange',route);addEventListener('popstate',route);
theme();route();
if(canOff){navigator.serviceWorker.register('sw.js').then(fetchAll).catch(()=>{off.err=true});addEventListener('online',fetchAll);navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}
window.__vt={cur:()=>cur,S:()=>S,set:o=>{S=clean(o)||fresh();save();route()},CH,BY,build,due,find,loadTra,duets};
}
