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
const VER='3.0';
const fresh=()=>({v:1,ver:VER,c:{},done:{},days:{},set:{sub:'auto',py:'on',gi:'',su:'a',sp:1,fs:1,th:'auto'},me:{},name:null,start:'2027-01-04',intro:0,dog:0,film:[],tick:{},flag:{},ses:null});
let S=fresh(), canSave=true;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const clean=o=>{ // chỉ nhận dữ liệu đúng khuôn
  if(!o||o.v!==1||!o.c)return null;const r=fresh();
  for(const h in obj(o.c))if(BY[h]&&Array.isArray(o.c[h])){const [b,d,s,x]=o.c[h].map(Number);if(Number.isFinite(b)&&Number.isFinite(d))r.c[h]=[Math.max(1,Math.min(7,b|0)),d|0,s|0,x|0]}
  for(const n in obj(o.done))if(CH[n-1])r.done[n]=o.done[n]|0;
  for(const d in obj(o.days))if(/^\d+$/.test(d))r.days[d]=[o.days[d][0]|0,o.days[d][1]|0];
  r.ver=typeof o.ver==='string'?o.ver:'';if(Array.isArray(o.vg)&&o.vg.length===37)r.vg=o.vg.map(v=>Math.max(0,v|0));
  const s=obj(o.set);r.set={sub:['auto','on','off'].includes(s.sub)?s.sub:'auto',py:['on','auto','off'].includes(s.py)?s.py:'on',gi:['f','m','n'].includes(s.gi)?s.gi:'',su:s.su==='b'?'b':'a',sp:s.sp===.85?.85:1,fs:[0,1,2].includes(s.fs)?s.fs:1,th:['auto','dark','light'].includes(s.th)?s.th:'auto'};
  for(const n in obj(o.me)){const m=o.me[n];if(CH[n-1]&&m&&Array.isArray(m.s)&&m.s.every(t=>Array.isArray(t)&&t.every(z=>typeof z==='string'))&&typeof m.v==='string')r.me[n]={s:m.s,v:m.v,a:Array.isArray(m.a)?m.a.filter(z=>typeof z==='string'):[]}}
  const nm=o.name;if(nm&&typeof nm.vi==='string'&&Array.isArray(nm.t)&&nm.t.every(t=>Array.isArray(t)&&t.length>1))r.name={vi:nm.vi.slice(0,60),t:nm.t.map(t=>[String(t[0]),String(t[1]),String(t[2]||'')])};
  if(/^\d{4}-\d\d-\d\d$/.test(o.start))r.start=o.start;r.intro=o.intro?1:0;r.dog=Math.max(0,o.dog|0);
  r.film=(Array.isArray(o.film)?o.film:[]).filter(x=>Array.isArray(x)).map(x=>[x[0]|0,x[1]|0]).slice(-60);
  for(const k in obj(o.tick))if(/^[a-z0-9-]{1,20}$/.test(k))r.tick[k]=o.tick[k]|0;
  for(const k in obj(o.flag))if(/^(q\d{1,2}-\d{1,2}|[a-z]{1,2}:.{1,6})$/.test(k))r.flag[k]=o.flag[k]|0;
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

/* ---------- âm thanh: mỗi chương một gói; nhân vật chính có ba giọng (f, m, n), sư phụ có hai (a, b) ---------- */
const packs={}, urls={}, CLIP=Q1.pk;
const packOf=id=>{if(id[1]===':')return's'+id[2];const p=CLIP[id];return p==null?'':p[0]==='h'?p+(S.set.gi||'m'):p[0]==='m'?p+S.set.su:p};
const keyOf=id=>{const p=CLIP[id];return p&&p[0]==='h'?id+(S.set.gi||'m'):p&&p[0]==='m'&&S.set.su==='b'?id+'b':id};
const load=k=>packs[k]||(packs[k]=fetch('audio3/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{
  for(const id in o){if(urls[id])continue;const b=atob(o[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);urls[id]=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}))}
}).catch(e=>{delete packs[k];throw e}));
let turn=0,onBtn=null,cut=null;
const quiet=()=>{turn++;const c=cut;cut=null;au.pause();c&&c();onBtn&&onBtn.classList.remove('on');onBtn=null};
const one=(id,rate,me)=>new Promise(res=>{let over=false;
  const end=ok=>{if(over)return;over=true;cut=null;au.onended=au.onerror=null;res(ok&&me===turn)};
  const go=()=>{const u=urls[keyOf(id)];if(me!==turn)return res(false);if(!u)return res(true);
    au.src=u;au.preservesPitch=au.webkitPreservesPitch=true;cut=()=>end(false);
    au.onended=()=>end(true);au.onerror=()=>end(false);const p=au.play();p&&p.catch(()=>end(false));au.playbackRate=rate*S.set.sp};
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
// iPhone chỉ cho phát tiếng khi lần phát đầu tiên nằm ngay trong cú chạm, mà tiếng thật thì còn đang tải: phát trước một mẩu im lặng để mở khóa
let moKhoa=()=>{if(!au.src){au.src='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';const p=au.play();p&&p.catch(()=>{})}removeEventListener('click',moKhoa,true)};addEventListener('click',moKhoa,true);
addEventListener('pagehide',quiet);document.addEventListener('visibilitychange',()=>document.hidden&&quiet());

/* ---------- mảnh giao diện ---------- */
const I={ // biểu tượng nét mảnh
  spk:'<path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
  home:'<path d="M3 19l5.5-9 3.5 5 3-4 6 8zM16.5 7.5a2 2 0 100-4 2 2 0 000 4z"/>',book:'<path d="M12 6c-2-1.6-5-2-8-1.6V18c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6V4.400c-3-.4-6 0-8 1.600zM12 6v13.600"/>',
  ear:'<path d="M7 10a5 5 0 1110 0c0 3.500-3.500 4.500-3.500 7.500a2.700 2.700 0 01-5 1.200M9.500 10a2.500 2.500 0 115 0c0 1.500-1.500 2-2 3"/>',pen:'<path d="M5 3.500h11.500V20.500H5zM8 7.500h5.500M8 11h5.500M8 14.500h3M19 8v9l-1 2-1-2V8z"/>',
  id:'<path d="M7 3.500h10l2.500 4v13h-15v-13zM12 3.500v3M9 12h6M9 15.500h6"/>',gear:'<path d="M12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',
  ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',back:'<path d="M19 12H5.500M11.500 5.500L5 12l6.500 6.500"/>',hoi:'<path d="M8.300 9.300a3.700 3.700 0 117.200 1.300c-.6 1.700-3.500 2-3.500 4.600M12 18.800v.3"/>',flag:'<path d="M6 21V4.500h11.500l-2.700 4 2.700 4H6"/>',so:'<path d="M3.500 5h7v14h-7zM13.500 5h7v14h-7z"/>',mic:'<path d="M12 3.500a2.800 2.800 0 012.800 2.800v5a2.800 2.800 0 01-5.600 0v-5A2.800 2.800 0 0112 3.500zM6 11a6 6 0 0012 0M12 17v3.500"/>',go:'<path d="M9 5.500l6.500 6.500L9 18.500"/>',play:'<path d="M8 5.500v13l10.500-6.500z"/>'};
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
const LN=[];const line=(x,n,o={})=>`<div class="ln r-${x.r}${x.r==='H'?' me':''}${o.blur?' blur':''}" data-ln="${LN.push(x)-1}">${x.r&&NM[x.r]?`<span class="who">${who(x.r,n)}</span>`:''}<div class="row">${toks(x.s,n,o)}${say(idsOf(x),'Nghe câu này')}</div>${o.novi?'':o.hien?`<span class="vi">${ten(x.v)}</span>`:vi(x,n)}</div>`;
const beat=(x,n,o)=>typeof x==='string'?`<p class="nar">${ten(x)}</p>`:line(x,n,o);
let popT;const tell=(html,ms=3400)=>{pop.innerHTML=html;pop.hidden=false;clearTimeout(popT);popT=setTimeout(()=>pop.hidden=true,ms)};
let strokes;const strokeData=()=>strokes||(strokes=fetch('s1.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{strokes=null;throw 0}));
/* hình vẽ tay: chỗ đặt hình giữ sẵn chiều cao, có nét chữ rồi mới vẽ vào */
const fig=id=>`<div class="hinh" data-fig="${esc(id)}"></div>`;
const paint=(r=view,still)=>{const L=$$('[data-fig]',r);if(!L.length)return;const put=()=>L.forEach(b=>{if(!b.isConnected||b.firstChild)return;b.innerHTML=VE.html(b.dataset.fig);const f=b.firstChild;if(f&&!still)VE.play(f)});
  if(VE.NET['人'])return put();strokeData().then(d=>{Object.assign(VE.NET,d);VE.reset();put()}).catch(put)};
const TONE=['','M4 7h22','M4 17L26 5','M4 9Q12 21 17 17T26 8','M4 4L26 18','M12 12h6'];
const toneNo=p=>+syl(p).slice(-1);
const toneSvg=t=>`<svg class="tn t${t}" viewBox="0 0 30 22" aria-label="thanh ${t===5?'nhẹ':t}" role="img"><path d="${TONE[t]}"/></svg>`;
const openTok=(h,p,k,ln)=>{const d=k==='@'?null:DIC[k],w=BY[k],kn=w&&!w.f&&(S.c[k]||S.ses&&S.ses.n>w.n);tell(`<b lang="zh-Hans">${esc(h)}</b> <span>${esc(p)}</span>${d?`${d[1]?` <em>${esc(d[1])}</em>`:''}<br>${esc(d[2])}`:'<br>tên của bạn'}${ln!=null||kn?`<div class="pb">${kn?`<button data-w="${esc(k)}">Xem hình chữ</button>`:''}${ln!=null?`<button data-mo="${ln}">Mổ cả câu</button>`:''}</div>`:''}`,ln!=null||kn?7000:3400)};
/* tấm trượt từ dưới lên; mở chồng nhau thì có đường quay lại */
let SH=[];
const openSheet=(html,stack)=>{if(stack&&!sheet.hidden)SH.push([sheet.firstChild.innerHTML,sheet.firstChild.scrollTop]);else SH=[];sheet.innerHTML=`<div class="in">${html}</div>`;sheet.hidden=false;const b=$('button,a,input',sheet);b&&b.focus({preventScroll:true});paint(sheet)};
const sheetBack=()=>{quiet();stopRec();const o=SH.pop();if(!o)return closeSheet();const d=sheet.firstChild;d.innerHTML=o[0];d.scrollTop=o[1]};
const closeSheet=()=>{stopRec();SH=[];sheet.hidden=true;sheet.innerHTML='';quiet()};
const shead=t=>`<div class="shh">${SH.length||!sheet.hidden?`<button class="x" data-a="shback" aria-label="Quay lại">${ic('back')}</button>`:''}<h2>${t}</h2><button class="x" data-a="close" aria-label="Đóng">${ic('x')}</button></div>`;
const vnRel=w=>w.vn?`<p class="rel"><span>Tiếng Việt có</span> ${esc(w.vn)}</p>`:'';
const wordTop=w=>`<div class="wtop"><span class="py">${esc(w.p)}</span>${say(w.id,'Nghe từ','')}<b class="mean">${esc(w.m)}</b></div>`;
const wordCard=w=>`<div class="wc">${wordTop(w)}${fig('w:'+w.h)}${w.ex&&w.ex[0]?`<div class="ex">${line(w.ex[0],w.n,{hl:w.h})}</div>`:''}</div>`;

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
const fid=x=>x.t==='q'?`q${x.n}-${x.k}`:`${x.t}:${x.h||x.n}`;
const rvKind=(h,i)=>{const b=S.c[h][0],L=heard();return (b+i)%3===0&&!S.flag['rv:'+h]&&L.length>8&&L.some(x=>has(x,h))?'l':(b+i)%3===1?(b<2?'a':'s'):(i%2?'r':'s')};
const build=n=>{const c=CH[n-1],st=due().slice(0,RV_MAX).map((h,i)=>({t:'rv',h,k:rvKind(h,i)}));
  if(c){const f=(t,o)=>({t,n,...o});
    st.push(f('sc',{p:'A'}),...c.W.map(w=>({t:'w',h:w.h})),...c.Q.map((q,k)=>f('q',{k})).filter(x=>!S.flag[fid(x)]),...shuffle(c.W).map(w=>({t:'rc',h:w.h})),...c.F.map(w=>({t:'fw',h:w.h})),f('sp'),f('sc',{p:'B'}),f('lx'));
    if(c.ME)st.push(f('me'));st.push(f('pp'))}
  return{st,i:0,b:0,n:n||0,bad:0,day:today()}};
const COST={rv:8,w:25,q:19,rc:9,fw:8,sp:50,lx:40,me:14,pp:75};
const secs=x=>x.t==='sc'?CH[x.n-1][x.p].reduce((a,b)=>a+(typeof b==='string'?1+b.split(' ').length*.24:5),0):COST[x.t]||10;
const mins=st=>Math.max(1,Math.round(st.reduce((a,x)=>a+secs(x),0)/60));
const grade=(h,ok)=>{const c=S.c[h]||(S.c[h]=[1,today()+1,0,0]);if(cur)cur.old=[...c];c[2]++;if(ok)c[0]=Math.min(7,c[0]+1);else{c[0]=Math.max(1,c[0]-2);c[3]++}c[1]=today()+(ok?GAP[c[0]]:1)};
const slip=()=>{S.dog++;if(cur)cur.sl=(cur.sl||0)+1;if(S.ses)S.ses.bad++};

/* ---------- khung buổi học ---------- */
let cur=null;const STEP={};
const ART=k=>`img/${k}.webp`;
const PART=x=>x.t==='rv'?0:['sp','lx','me','pp'].includes(x.t)||x.p==='B'?2:1;
const NEXT=(t='Tiếp')=>`<button class="btn" data-a="next">${t}</button>`;
// nút không được lồng trong nút: chữ bên trong lựa chọn đổi thành span
const flat=h=>h.replace(/<button class="tk/g,'<span class="tk').replace(/<\/b><\/button>/g,'</b></span>');
const opts=(list,c='')=>`<div class="opts ${c}">${list.map((o,i)=>`<button class="opt" data-o="${i}">${flat(o)}</button>`).join('')}</div>`;
const bar=h=>S.ses&&cur&&cur.x?`<div class="bar"><button class="rb" data-a="back" ${S.ses.i?'':'disabled'}>${ic('back')}<small>Xem lại</small></button><div class="mid">${h}</div><button class="rb" data-a="why">${ic('hoi')}<small>Giảng kĩ</small></button></div>`:h;
const frame=(body,foot='',cls='')=>{const s=S.ses,P=[0,1,2].map(p=>{const a=s.st.map((x,i)=>PART(x)===p?i:-1).filter(i=>i>=0);return a.length?a.filter(i=>i<s.i).length/a.length:-1}),art=CH[(s.n||Math.max(1,doneN()))-1].bg;
  view.className='full';tabs.hidden=true;
  view.innerHTML=`<div class="ses stage ${cls}"><div class="art" style="background-image:url(${ART(art)})"></div><header><button class="x" data-a="quit" aria-label="Nghỉ ở đây, lần sau học tiếp">${ic('x')}</button><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${s.st.length}" aria-valuenow="${s.i}">${P.map(p=>p<0?'':`<i><b style="width:${p*100}%"></b></i>`).join('')}</div><span class="left">còn ${mins(s.st.slice(s.i))} phút</span></header><div class="body">${/day|giua/.test(cls)?`<div class="hoi">${body}</div>`:body}</div><footer id="ft">${bar(foot)}</footer></div>`;paint()};
const FC={true:'ok',false:'no',half:'am'};
const foot=(ok,html,btn=NEXT())=>{const f=$('#ft');if(!f)return;if(cur&&ok!=null&&btn)cur.rev=1;f.className=ok==null?'':FC[ok];f.innerHTML=(html?`<div class="fb">${html}</div>`:'')+bar(btn);const b=$('.btn',f);b&&b.focus({preventScroll:true});const g=ok!=null&&$('.opt.good');g&&g.scrollIntoView({block:'nearest'})};
const start=s=>{S.ses=s;save();scrollTo(0,0);step()};
const step=()=>{quiet();stopRec();pop.hidden=true;const s=S.ses;if(!s)return route();if(s.i>=s.st.length)return finish();
  const x=s.st[s.i];cur={x,w:x.h&&BY[x.h],c:x.n&&CH[x.n-1]};LN.length=0;save();try{STEP[x.t](x,cur)}catch(e){oops(e)}};
const next=()=>{const s=S.ses;if(!s||!cur||cur.gone)return;cur.gone=1;sheet.hidden||closeSheet();s.i++;s.b=0;save();step()};
const mark=(i,right)=>{$$('.opt').forEach((b,j)=>{b.disabled=true;if(j===right)b.classList.add('good');else if(j===i)b.classList.add('bad');else b.classList.add('dim')})};
const again=x=>{const s=S.ses;if(!x.again)s.st.splice(Math.min(s.st.length,Math.max(s.i+3,s.st.findLastIndex?s.st.findLastIndex(y=>y.t===x.t)+1:s.i+3)),0,{...x,again:1})};
const answerCard=w=>`<div class="ansc"><b lang="zh-Hans">${w.h}</b><span>${esc(w.p)}</span><em>${esc(w.m)}</em>${w.hv?`<small>Hán Việt: ${esc(w.hv)}</small>`:''}</div>`;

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
STEP.w=(x,me)=>{const w=me.w;me.o=shuffle([w,...foils(w)]);strokeData().then(d=>{if(!VE.NET['人']){Object.assign(VE.NET,d);VE.reset()}}).catch(()=>{});
  frame(`<p class="ask">Chữ mới ${w.i+1}/5. Đoán nghĩa trước đã.</p><button class="hz" data-say="${w.id}" lang="zh-Hans" aria-label="Nghe lại">${w.h}</button><p class="clue">${esc(w.p)}${w.hv?` · Hán Việt đọc là <b>${esc(w.hv)}</b>`:''}</p>${w.ex[0]?`<div class="ctx"><small>Vừa nghe trong truyện</small>${line(w.ex[0],w.n,{hl:w.h,novi:1})}</div>`:''}${opts(me.o.map(o=>esc(o.m)))}`,'','day');
  me.pick=i=>{if(me.rev)return;const ok=me.o[i]===w;if(!S.c[w.h])S.c[w.h]=[1,today()+1,1,0];if(!ok)slip();save();
    frame(wordCard(w),'','the');foot(ok,ok?pick(GOOD):pick(BAD));play(w.id)};play(w.id)};

/* ---------- tình huống ---------- */
const TIME=new Set(['今天','每天','现在']);
const norm=a=>{a=[...a];if(TIME.has(a[1])&&['我','你','她','他'].includes(a[0]))[a[0],a[1]]=[a[1],a[0]];return a.join('|')};
STEP.q=(x,me)=>{const q=me.c.Q[x.k],n=me.c.n,s=q.s?`<div class="ctx">${line(q.s,n,{blur:q.k==='hear',novi:q.k==='hear'||q.k==='read'})}</div>`:'';me.q=q;
  const head=`<p class="sit">${ten(q.q)}</p>${s}`;
  if(q.k==='order'){me.ans=q.s0.filter(t=>t[1]);me.t=shuffle([...me.ans,q.x]);me.put=[];me.miss=0;
    frame(`${head}${q.q.includes(q.v.replace(/[.!?]$/,''))?'':`<p class="want">“${ten(q.v)}”</p>`}<div class="slot" id="slot"></div><div class="tiles" id="tiles"></div>`,'<button class="btn" data-a="check" disabled>Hô lên</button>','day');return tiles()}
  me.o=shuffle(q.o.map((o,i)=>({o,ok:!i})));me.tries=0;
  const f=q.k==='say'?z=>toks(z.o.s,n):q.k==='tone'?z=>`<span class="tone">${toneSvg(toneNo(z.o.p))}<b>${esc(z.o.p)}</b></span>`:z=>esc(z.o);
  frame(`${head}${opts(me.o.map(f),q.k==='say'?'zhs':q.k==='tone'?'three':'')}`,'','day');if(q.s)play(idsOf(q.s));
  me.pick=i=>{const z=me.o[i],b=$$('.opt')[i];if(b.disabled||me.rev)return;
    if(q.k==='tone')play(syl(z.o.p));
    if(z.ok){mark(i,i);const a=q.k==='say'?idsOf(z.o):[];if(a.length)play(a);
      if(q.k==='hear'||q.k==='read'){const c=$('.ctx');if(c)c.innerHTML=line({...q.s},n)}
      return foot(true,q.k==='say'?`<em>${ten(z.o.v)}</em> ${ten(z.o.r)}`:q.k==='tone'?`<b lang="zh-Hans">${z.o.h}</b> ${ten(z.o.r)}`:`Đúng. ${me.tries?'':pick(['Tai thính.','Nghe được rồi đấy.','Vi sư không cần nhắc nữa.'])}`)}
    const hf=q.k==='say'&&z.o.h;if(!hf){slip();me.tries++}save();b.disabled=true;b.classList.add(hf?'half':'bad');if(hf&&z.o.a)play(z.o.a);
    if(hf)return foot('half',`<b>Câu đúng, mà sai lúc.</b> <em>${ten(z.o.v)}</em> ${ten(z.o.r)}`,'');
    foot(false,q.k==='say'?`<em>${ten(z.o.v)}</em> ${ten(z.o.r)}`:q.k==='tone'?`<b lang="zh-Hans">${z.o.h}</b> ${ten(z.o.r)}`:'Chưa phải. Nghe lại một lần rồi chọn tiếp.','');if(q.k==='hear'&&q.s)play(idsOf(q.s))}};
const tiles=()=>{const me=cur,A=$('#slot');if(!A)return;let k=0;
  A.innerHTML=me.q.s0.map(t=>{if(!t[1])return `<i>${t[0]}</i>`;const j=me.put[k++];return j==null?'<span class="gap"></span>':`<button class="tile" data-un="${k-1}"><i lang="vi">${esc(me.t[j][1])}</i><b lang="zh-Hans">${me.t[j][0]}</b></button>`}).join('');
  $('#tiles').innerHTML=me.t.map((t,i)=>`<button class="tile ${me.put.includes(i)?'used':''}" data-tile="${i}" ${me.put.includes(i)?'disabled':''}><i lang="vi">${esc(t[1])}</i><b lang="zh-Hans">${t[0]}</b></button>`).join('');
  const b=$('[data-a=check]');if(b)b.disabled=me.put.length<me.ans.length};
const zi=t=>t.filter(z=>z[1]).map(z=>z[0]);
const check=()=>{const me=cur,q=me.q,a=me.put.map(i=>me.t[i][0]),k=norm(a),std=k===norm(zi(me.ans)),ok=std||(q.alt||[]).some(z=>norm(z)===k),nr=!ok&&(q.near||[]).find(z=>norm(zi(z.s))===k);
  const lai='<div class="two"><button class="btn line" data-a="clr">Gỡ hết</button><button class="btn" data-a="check">Hô lại</button></div>';
  if(nr&&!me.nr&&!me.miss){me.nr=1;foot('half',`<b>Câu này có nghĩa, mà là nghĩa khác.</b> <em>${ten(nr.v)}</em> ${ten(nr.r)}`,lai);cur.rev=0;return}
  if(!ok&&++me.miss+(me.nr||0)<2){slip();save();foot(false,'Chưa đúng thứ tự. Chạm vào chữ để gỡ ra, xếp lại xem.',lai);cur.rev=0;return}
  if(!ok)slip();$('#tiles').innerHTML='';$('#slot').innerHTML=toks(q.s0,me.c.n);play(q.a);foot(ok,ok?`${std?'':'Nói thế cũng đúng. Cách hay gặp hơn là câu trên. '}${ten(q.r)||'Đúng.'}`:`Câu đúng đây. ${ten(q.r)}`)};

/* ---------- gọi lại: nghĩa ra trước, bạn nói, rồi mới mở ---------- */
const selfCheck=(x,me,ask,front,back,after)=>{frame(`<p class="ask">${ask}</p><div class="call">${front}</div>`,'<button class="btn" data-a="show">Nói rồi, mở ra xem</button>','giua');
  me.show=()=>{const c=$('.call');c.classList.add('lat');c.innerHTML=back;paint();play(me.w.id);foot(null,'','<div class="two"><button class="btn line" data-a="miss">Quên mất</button><button class="btn" data-a="hit">Gọi trúng</button></div>');me.rev=1};
  me.judge=ok=>{if(me.did)return;me.did=1;after(ok);if(!ok){slip();again(x)}save();next()}};
const lat=h=>{const c=$('.call');if(c){c.classList.add('lat');c.innerHTML=h}};
STEP.rc=(x,me)=>selfCheck(x,me,'Che chữ lại. Nói to bằng tiếng Trung:',`<b class="vm">${esc(me.w.m)}</b>`,answerCard(me.w),()=>{});
STEP.rv=(x,me)=>{const w=me.w,g=ok=>{if(!x.again)grade(w.h,ok)},ttl=S.done[21]&&!S.done[29]?'Giữ chữ cho sư phụ':'Gỡ sương';
  if(x.k==='s')return selfCheck(x,me,`${ttl}. Nói to bằng tiếng Trung:`,`<b class="vm">${esc(w.m)}</b>`,answerCard(w),g);
  if(x.k==='r')return selfCheck(x,me,`${ttl}. Đọc to, rồi nói nghĩa:`,`<b class="hz" lang="zh-Hans">${w.h}</b>`,answerCard(w),g);
  const L=x.k==='l'?shuffle(heard().filter(l=>has(l,w.h)))[0]:null;
  if(L){const o=[L];for(const y of shuffle(heard()))if(o.length<3&&!o.some(z=>z.v===y.v||z.v.replace(/[.!?]/g,'')===y.v.replace(/[.!?]/g,''))&&Math.abs(y.v.length-L.v.length)<16)o.push(y);me.o=shuffle(o);
    frame(`<p class="ask">${ttl}. Nghe câu này, không nhìn chữ:</p><div class="ctx">${line(L,99,{blur:1,novi:1})}</div>${opts(me.o.map(z=>ten(z.v)))}`,'','day');me.sen=L;play(L.a);
    me.pick=i=>{if(me.rev)return;const ok=me.o[i]===L;mark(i,me.o.indexOf(L));g(ok);if(!ok){slip();again(x)}save();$('.ctx').innerHTML=line({...L},99,{hl:w.h});foot(ok,ok?'Nghe ra rồi.':'Chưa phải. Nghe lại câu này một lần nữa nhé.')};return}
  me.o=shuffle([w,...foils(w)]);frame(`<p class="ask">${ttl}. Nghe rồi chọn nghĩa:</p><div class="call">${say(w.id,'Nghe lại','xl')}</div>${opts(me.o.map(z=>esc(z.m)))}`,'','giua');play(w.id);
  me.pick=i=>{if(me.rev)return;const ok=me.o[i]===w;mark(i,me.o.indexOf(w));g(ok);if(!ok){slip();again(x)}save();lat(answerCard(w));foot(ok,ok?pick(GOOD):pick(BAD))}};
STEP.fw=(x,me)=>{const w=me.w;me.o=shuffle([w,...foils(w,FILM.filter(f=>Math.abs(f.n-w.n)<9&&f.h.length===w.h.length&&f.hv!==w.hv))]);
  frame(`<p class="ask">Từ này phim nào cũng có. Nghe, rồi đoán:</p><div class="call">${say(w.id,'Nghe lại','xl')}</div>${opts(me.o.map(z=>`<b>${esc(z.hv)}</b>`),'three')}`,'','giua');play(w.id);
  me.pick=i=>{if(me.rev)return;const ok=me.o[i]===w;mark(i,me.o.indexOf(w));if(!ok)slip();save();lat(answerCard(w));foot(ok,ok?'Tai ngươi mê phim lâu rồi, giờ mới có tên.':'Nghe lại lần nữa: cứ để tai tìm âm Hán Việt gần giống.')}};

/* ---------- lồng tiếng: nhân vật kia nói, tới lượt bạn ---------- */
const duets=c=>{const r=[],seen=new Set;const add=(q,x)=>{if(x.a&&!seen.has(x.a)){seen.add(x.a);r.push([q,x])}};
  c.Q.forEach(q=>q.k==='say'&&q.s&&add(q.s,{...q.o[0],r:'H'}));
  c.A.forEach((x,i)=>{if(!x.s||x.r!=='H')return;let q=null;for(let j=i-1;j>=0;j--)if(c.A[j].s){q=c.A[j].r!=='H'&&c.A[j].a?c.A[j]:null;break}add(q,x)});
  c.Q.forEach(q=>q.k==='say'&&!q.s&&add(null,{...q.o[0],r:'H'}));c.W.forEach(w=>w.ex[0]&&add(null,{...w.ex[0],r:'H',a:w.ex[0].a,x:1}));
  return r.sort((a,b)=>!!b[0]-!!a[0]).slice(0,3)};
STEP.sp=(x,me)=>{me.D=duets(me.c);me.k=0;duet(me)};
const duet=me=>{const [q,h]=me.D[me.k],n=me.c.n;
  frame(`<p class="ask">Lồng tiếng ${me.k+1}/${me.D.length}. Nói to như đang đóng phim.</p>${q?`<div class="ctx">${line(q,n)}</div>`:''}<div class="turn"><small>Tới lượt bạn nói:</small><b>“${ten(h.v)}”</b>${micOK()&&!S.vg?'<small>Bấm Thu giọng, app sẽ vẽ nét cao thấp của bạn đè lên nét mẫu.</small>':''}</div><div id="ans"></div>`,
    `<div class="two">${micOK()?`<button class="btn line" data-a="rec">${ic('mic')} Thu giọng</button>`:''}<button class="btn" data-a="show">Nói rồi, nghe mẫu</button></div>`,'day');me.rev=0;me.sen=h;
  if(q)play(idsOf(q));
  me.show=()=>{stopRec();$('#ans').innerHTML=line({...h},n,{novi:1})+(me.mine?`<div class="soi" id="soi"></div><div class="two"><button class="btn line" data-a="mine">${ic('spk')} Nghe mình</button><button class="btn line" data-a="rec">${ic('mic')} Nói lại</button></div>`:'');me.blob&&soiCau($('#soi'),h,me.blob);play(h.a).then(ok=>ok&&me.mine&&playMine(me));foot(null,'',`<button class="btn" data-a="duet">${me.k+1<me.D.length?'Câu tiếp':'Xong phần nói'}</button>`);me.rev=1};
  me.duet=()=>{me.mine&&URL.revokeObjectURL(me.mine);me.mine=me.blob=null;if(++me.k<me.D.length)duet(me);else next()}};
const playMine=me=>{quiet();au.src=me.mine;au.playbackRate=1;au.play().catch(()=>{})};
const record=async()=>{const me=cur,b=$('[data-a=rec]');if(rec){stopRec();return}
  if(b){b.innerHTML='Nói đi… chạm để dừng';b.classList.add('rec')}
  try{const f=await thu(7000);if(cur!==me)return;if(!f)throw 0;me.blob=f;me.mine=URL.createObjectURL(f);me.show&&me.show()}
  catch(e){tell('Máy chưa cho app dùng micro. Không sao, cứ nói to rồi bấm nghe mẫu.');if(b&&b.isConnected){b.innerHTML=`${ic('mic')} Thu giọng`;b.classList.remove('rec')}}};

/* ---------- lời giảng, Mệnh bài, trang giấy ---------- */
const lec=c=>`<article class="lec"><h2>${ten(c.G.t)}</h2>${fig('g'+c.n)}<details class="them"><summary>Đọc kĩ hơn</summary>${c.G.x.map(b=>beat(b,99)).join('')}</details></article>`;
STEP.lx=(x,me)=>{frame(`<p class="ask">Sư phụ giảng một phút</p>${lec(me.c)}`,NEXT(),'the')};
const DIG='零一二三四五六七八九十', D1=['líng','yī','èr','sān','sì','wǔ','liù','qī','bā','jiǔ','shí'];
const numTok=n=>{const d=i=>[DIG[i],D1[i]];if(n<=10)return[d(n)];const a=n/10|0,b=n%10;return[...(a>1?[d(a)]:[]),d(10),...(b?[d(b)]:[])]};
const T=(...a)=>a.map(t=>Array.isArray(t)?t:[t,(DIC[t]||[''])[0]]);
const SP={
  age:{ask:'Bạn bao nhiêu tuổi?',o:()=>Array.from({length:25},(_,i)=>[i+16,String(i+16)]),make:n=>({s:T('我','今年',...numTok(n),'岁','。'),v:`Tôi năm nay ${n} tuổi.`,a:[Q1.x.age[n]]}),def:20},
  family:{ask:'Nhà bạn có mấy người, tính cả bạn?',o:()=>Array.from({length:11},(_,i)=>[i+2,String(i+2)]),make:n=>({s:T('我','家','有',...(n===2?['两']:numTok(n)),'个','人','。'),v:`Nhà tôi có ${n} người.`,a:[Q1.x.fam[n]]}),def:4},
  home:{ask:'Quê bạn ở tỉnh nào? (tên tỉnh trước 2025, chọn cái bạn quen gọi)',o:()=>TEN.que.map((q,i)=>[i,q[0]]),make:i=>{const q=TEN.que[i];return{s:[...T('我','的','故乡','是'),[q[1],q[2]],['。','']],v:`Quê tôi là ${q[0]}.`,a:[Q1.x.que,...q[3]]}},def:0}};
STEP.me=(x,me)=>{const m=me.c.ME,n=me.c.n,z=SP[m.sp],keep=o=>{S.me[n]={s:o.s.flatMap(t=>t[0]==='{TEN}'&&S.name?S.name.t.map(q=>[q[0],q[1]]):[t]),v:String(o.v).replace(/\{TEN\}/g,S.name?S.name.vi:'…'),a:idsOf(o)};save()};
  const done=o=>{keep(o);me.sen=S.me[n];me.rev=1;($('.hoi')||$('.body')).innerHTML=`<p class="ask">Đã khắc vào Mệnh bài</p><div class="slip"><div class="ln">${toks(S.me[n].s,99)}<span class="vi">${esc(S.me[n].v)}</span></div></div><p class="mut ct">Đọc to câu này một lần, vì nó là chuyện thật của bạn.</p>`;play(S.me[n].a);foot(null,'')};
  if(z){frame(`<p class="ask">${ten(m.t)}</p><div class="picker"><label for="sp">${z.ask}</label><select id="sp">${z.o().map(([v,t])=>`<option value="${v}" ${v===z.def?'selected':''}>${esc(t)}</option>`).join('')}</select></div>`,`<div class="two"><button class="btn line" data-a="next">Bỏ qua</button><button class="btn" data-a="spec">Khắc câu này</button></div>`,'day');me.spec=()=>done(z.make(+$('#sp').value));return}
  const L=m.sp==='count'?[{s:T('我','现在','有','九','十','个','字','。'),v:'Bây giờ tôi có chín mươi chữ.',a:Q1.x.cnt}]:m.x;me.o=L;
  if(L.length===1){frame(`<p class="ask">${ten(m.t)}</p>`,'','day');return done(L[0])}
  frame(`<p class="ask">${ten(m.t)}</p>${opts(L.map(o=>`${toks(o.s,99)}<small>${ten(o.v)}</small>`),'zhs')}`,'<button class="txt" data-a="next">Không câu nào đúng, bỏ qua</button>','day');me.pick=i=>me.rev||done(L[i])};
STEP.pp=(x,me)=>{const c=me.c;frame(`<p class="ask">Bước cuối. Lấy bút, đặt điện thoại xuống bàn.</p><div class="page"><div class="pgh"><b>${c.n}</b><span lang="zh-Hans">${esc(c.zh)}</span><i></i><i></i><i></i></div>${c.W.map(w=>`<div class="pgr"><span class="cv" lang="zh-Hans">${w.h} <i lang="vi">${esc(w.p)}</i></span><span>${esc(w.m)}</span></div>`).join('')}</div>
   <p class="ct">Kẻ dọc ở 2/3 trang. Viết 5 nghĩa bên phải, rồi <b>tự nhớ mà viết</b> chữ và pinyin bên trái. Chưa ra thì để trống. Ba vòng tròn góc trên để dành cho ba lần lật lại.</p>`,'<button class="btn" data-a="cmp">Viết xong, mở ra so</button><button class="txt" data-a="cmp">Hôm nay không viết</button>');
  $('.page').classList.add('shut');me.cmp=()=>{$('.page').classList.remove('shut');$('.body .ct').innerHTML='Chữ nào sai thì viết lại đúng một lần bên cạnh. Không chép thêm.';foot(null,'','<button class="btn" data-a="next">Gập sổ</button>')}};
/* ---------- xong buổi: thấy ngay mình vừa được gì ---------- */
const finish=()=>{const s=S.ses,n=s.n,old=rank(nextCh()||LAST),d=S.days[today()]||(S.days[today()]=[0,0]),first=n&&!S.done[n];if(first){S.done[n]=today();d[0]++}else d[1]++;S.ses=null;cur=null;save();
  if(!first){goTo('hom-nay');return route()}
  const c=CH[n-1],r=rank(nextCh()||LAST);view.className='full';tabs.hidden=true;cur={end:1};
  view.innerHTML=`<div class="ses stage ket"><div class="art" style="background-image:url(${ART(c.bg)})"></div><div class="body"><div class="hoi"><p class="ask">Xong chương ${n}. ${esc(c.vi)}</p><div class="nam">${c.W.map((w,i)=>`<button data-w="${w.h}" style="animation-delay:${.15+i*.12}s"><b lang="zh-Hans">${w.h}</b><small>${esc(w.m.split(/[,;(]/)[0])}</small></button>`).join('')}</div>${r!==old?`<p class="len"><small>Lên bậc</small><b>${r}</b></p>`:''}<p class="tease"><span>${nextCh()?'Chương sau':'Hết Quyển 1'}</span> ${esc(c.next)}</p></div></div><footer id="ft"><button class="btn" data-a="ve">Nhận việc trên giấy</button></footer></div>`;scrollTo(0,0)};
/* ---------- tự hiểu, khỏi phải hỏi ai: giảng kĩ, xem lại, so hai chữ, bỏ câu kỳ ---------- */
const maxN=()=>Math.max(doneN(),S.ses&&S.ses.n||0,1);
const keys=x=>x.s.flatMap(t=>!t[1]?[]:[t[2]||t[0]]), zhOf=x=>x.s.map(t=>t[0]).join('');
const notes=x=>{const K=keys(x),Z=zhOf(x),L=GIAI.GP.filter(g=>g[1](K,Z));return L.length>1?L.filter(g=>g[0]!=='svo'):L};
const like=(g,x)=>LINES.filter(y=>y.n<=maxN()&&zhOf(y)!==zhOf(x)&&g[1](keys(y),zhOf(y))).sort((a,b)=>a.s.length-b.s.length||b.n-a.n)[0];
const law=(g,x,open)=>{const F=typeof g[3]==='function'?g[3](keys(x)):g[3],y=like(g,x);
  return `<details class="luat"${open?' open':''}><summary><span>${zhText(g[2])}</span></summary><div class="ctuc">${F.map(t=>t==='…'?'<i>…</i>':t==='？'||t==='！'?`<i>${t}</i>`:t[0]==='*'?`<b>${zhText(t.slice(1))}</b>`:`<span>${zhText(t)}</span>`).join('')}</div><p>${zhText(g[4])}</p>${y?`<div class="ctx"><small>Cũng luật này, trong truyện</small>${line(y,99,{hien:1})}</div>`:''}<p class="vs"><b>${zhText(g[5][0])}</b> ${zhText(g[5][1])}</p></details>`};
const cell=t=>{const k=t[2]||t[0],d=k==='@'?null:DIC[k],w=BY[k],on=w&&!w.f&&(S.c[k]||maxN()>=w.n);return `<${on?`button data-w="${esc(k)}"`:'span'} class="mt"><i lang="vi">${esc(t[1])}</i><b lang="zh-Hans">${esc(t[0])}</b><small>${esc(d?d[2]:'tên bạn')}</small></${on?'button':'span'}>`};
const cells=x=>x.s.flatMap(t=>t[0]==='{TEN}'?(S.name?S.name.t.map(z=>[z[0],z[1],'@']):[]):t[1]?[t]:[]);
const nghe=a=>a.length?`<div class="two">${`<button class="btn line" data-say="${esc(a.join(' '))}">${ic('spk')} Nghe</button><button class="btn line" data-slow="${esc(a.join(' '))}">${ic('spk')} Nghe chậm</button>`}</div>`:'';
const senSheet=(x,extra='')=>{if(!x)return;const L=notes(x);openSheet(`${shead('Mổ câu')}<div class="cau">${toks(x.s,99,{hl:null})}</div><p class="nghia">${ten(x.v)}</p>${nghe(idsOf(x))}<div class="mos">${cells(x).map(cell).join('')}</div>${L.length?`<h3>Câu này xếp theo luật nào</h3>${L.map((g,i)=>law(g,x,!i)).join('')}`:''}${extra}`,1)};
const PAIRS=GIAI.PAIR.filter(p=>BY[p[0]]&&BY[p[1]]), okW=h=>BY[h]&&!BY[h].f&&(S.c[h]||BY[h].n<=maxN());
const cmpBtn=(a,b)=>`<button class="chip" data-cmp="${a}|${b}"><b lang="zh-Hans">${a}</b> / <b lang="zh-Hans">${b}</b></button>`;
const wordSheet=(w,extra='')=>{const c=S.c[w.h],L=LINES.filter(x=>x.n<=maxN()&&has(x,w.h)).sort((a,b)=>a.s.length-b.s.length).slice(0,3),P=PAIRS.filter(p=>p.includes(w.h)&&okW(p[0])&&okW(p[1])).slice(0,5),g=w.f?null:GIAI.GP.find(g=>!['imp','svo','adjn','de','dir'].includes(g[0])&&g[1]([w.h],w.h))||(w.h==='的'?GIAI.GP.find(g=>g[0]==='de'):null);
  openSheet(`${shead(`<span class="zh" lang="zh-Hans">${w.h}</span>`)}${wordTop(w)}${fig('w:'+w.h)}${soiNut(w)}${w.note?`<p class="note">${zhText(w.note)}</p>`:''}${vnRel(w)}${g?law(g,{s:[[w.h,w.p]]},!w.note):''}${L.length?`<h3>Đã gặp trong truyện</h3><div class="read">${L.map(x=>line(x,99,{hl:w.h,hien:1})).join('')}</div>`:''}${P.length?`<h3>Đặt cạnh chữ dễ nhầm</h3><div class="chips">${P.map(p=>cmpBtn(w.h,p[0]===w.h?p[1]:p[0])).join('')}</div>`:''}<p class="mut">${w.f?'Từ phim':'Chữ'} của chương ${w.n}. ${c?(c[1]<=today()?'Đến lượt gọi lại hôm nay.':`Gặp lại sau ${c[1]-today()} ngày.`):''}</p>${extra}`,1);play(w.id)};
const showWord=h=>wordSheet(BY[h]);
const autoNote=(a,b)=>{const flatP=w=>w.p.normalize('NFD').replace(/[\u0300-\u0304\u030c]/g,'').toLowerCase(),c=[...a.h].find(x=>b.h.includes(x));
  return [flatP(a)===flatP(b)?(a.p===b.p?'Đọc giống hệt nhau, chỉ nhìn chữ mới phân biệt được.':'Cùng một âm, chỉ khác thanh.'):'',c?`Cùng có chữ ${c}.`:'',a.hv&&a.hv===b.hv?'Âm Hán Việt trùng nhau.':''].filter(Boolean).join(' ')||'Đặt cạnh nhau để nhìn: hai mảnh ghép khác nhau, hai âm khác nhau.'};
const cot=w=>`<button class="cot" data-say="${w.id}" aria-label="Nghe ${esc(w.p)}"><b class="zh" lang="zh-Hans">${w.h}</b><span class="py">${esc(w.p)}</span><i class="th">${((window.CHU[w.h]||[])[6]||[toneNo(w.p)]).map(toneSvg).join('')}</i><em>${esc(w.hv||'nhớ bằng tai')}</em><small>${esc(w.m)}</small>${ic('spk')}</button>`;
const caMau=(w,k)=>{const x=LINES.filter(x=>x.n<=maxN()&&has(x,w.h)&&!has(x,k)&&idsOf(x).length).sort((a,b)=>a.s.length-b.s.length)[0];return x?line(x,99,{hl:w.h,hien:1}):''};
const cmpSheet=(x,y)=>{const a=BY[x],b=BY[y];if(!a||!b)return;const p=PAIRS.find(p=>p.includes(x)&&p.includes(y)&&x!==y);
  openSheet(`${shead(`<span class="zh" lang="zh-Hans">${x}</span> và <span class="zh" lang="zh-Hans">${y}</span>`)}<p class="note">${zhText(p?p[2]:autoNote(a,b))}</p><div class="doi">${[a,b].map(cot).join('')}</div><div class="cmp">${[[a,y],[b,x]].map(([w,k])=>`<div>${fig('w:'+w.h)}${caMau(w,k)}</div>`).join('')}</div>`,1)};

/* kho chữ: chạm để xem, hoặc chọn hai chữ để so */
let khoM='xem',khoA='';
const kho=()=>{const L=CORE.filter(w=>okW(w.h)&&S.c[w.h]).reverse(),P=shuffle(PAIRS.filter(p=>S.c[p[0]]&&S.c[p[1]])).slice(0,6);
  view.innerHTML=`<header class="ph"><h1>Kho chữ</h1><p>${khoM==='xem'?micOK()?'Chạm một chữ để xem hình, nghe, và soi thanh của mình.':'Chạm một chữ để xem hình và nghe.':khoA?`Đang giữ <b class="zh" lang="zh-Hans">${khoA}</b>. Chạm chữ thứ hai.`:'Chạm hai chữ bất kỳ để đặt cạnh nhau.'}</p></header><div class="pad">${seg('kho',[['xem','Xem từng chữ'],['so','So hai chữ']],khoM)}${khoM==='so'&&P.length?`<h2>Cặp hay nhầm</h2><div class="chips">${P.map(p=>cmpBtn(p[0],p[1])).join('')}</div>`:''}<div class="kho">${L.map(w=>`<button data-kc="${w.h}" class="${khoA===w.h?'on':''}${w.h.length>2?' dai':''}"><b lang="zh-Hans">${w.h}</b><small>${esc(w.m.split(/[,;(]/)[0])}</small></button>`).join('')}</div><a class="txt" href="#truyen">Về trang Truyện</a></div>`};
const khoPick=h=>{if(khoM==='xem')return showWord(h);if(!khoA){khoA=h;return kho()}if(khoA===h){khoA='';return kho()}const a=khoA;khoA='';kho();cmpSheet(a,h)};

/* xem lại thẻ trước mà không mất chỗ đang học */
const rep=(t,h)=>`<p class="ask">${t}</p>${h}`;
const PEEK={sc:x=>`<div class="read">${CH[x.n-1][x.p].filter(y=>y!=='@name').map(y=>beat(y,99)).join('')}</div>`,
  q:x=>{const q=CH[x.n-1].Q[x.k],n=99,a=q.k==='order'?{r:'H',s:q.s0,v:q.v,a:q.a}:q.k==='say'?{...q.o[0],r:'H'}:null;return `<p class="sit">${ten(q.q)}</p>${q.s?line(q.s,n):''}<h3>Câu đúng</h3>${a?line(a,n,{hien:1}):`<p>${q.k==='tone'?`<b class="zh" lang="zh-Hans">${q.o[0].h}</b> ${esc(q.o[0].p)}, thanh ${toneNo(q.o[0].p)}`:esc(q.o[0])}</p>`}${q.r||q.o&&q.o[0].r?`<p class="note">${ten(q.r||q.o[0].r)}</p>`:''}`},
  sp:x=>`<div class="read">${duets(CH[x.n-1]).map(([q,h])=>(q?line(q,99):'')+line(h,99)).join('')}</div>`,lx:x=>lec(CH[x.n-1]),me:x=>S.me[x.n]?`<div class="slip"><div class="ln">${toks(S.me[x.n].s,99)}<span class="vi">${esc(S.me[x.n].v)}</span></div></div>`:'<p>Bạn đã bỏ qua phần này.</p>',pp:x=>mock(x.n)};
const PNAME={sc:x=>x.p==='A'?'Nửa đầu truyện':'Nửa sau truyện',q:()=>'Tình huống',w:()=>'Chữ mới',rc:()=>'Gọi lại chữ mới',rv:()=>'Gọi lại chữ cũ',fw:()=>'Từ phim',sp:()=>'Lồng tiếng',lx:()=>'Lời giảng',me:()=>'Mệnh bài',pp:()=>'Trang sổ'};
const peek=i=>{const s=S.ses,x=s&&s.st[i];if(!x)return;const f=PEEK[x.t]||(x=>wordCard(BY[x.h]));sheet.hidden=true;
  openSheet(`<div class="shh"><h2>${PNAME[x.t](x)}</h2><button class="x" data-a="close" aria-label="Đóng">${ic('x')}</button></div>${f(x)}<div class="two dinh"><button class="btn line" ${i?`data-peek="${i-1}"`:'disabled'}>Trước nữa</button>${i+1<s.i?`<button class="btn line" data-peek="${i+1}">Tiến lên</button>`:'<button class="btn" data-a="close">Học tiếp</button>'}</div>`)};

/* giảng kĩ: đã trả lời thì giảng, chưa trả lời thì chỉ gợi ý */
const flagBtn='<button class="txt" data-a="flag">Câu này kỳ, bỏ qua và không tính</button>';
const goiY=(h,flag=1)=>openSheet(`${shead('Gợi ý, chưa lộ đáp án')}${h}${flag?flagBtn:''}`,1);
const bag=L=>{const seen=new Set;return `<div class="mos">${shuffle(L.flatMap(cells).filter(t=>{const k=t[2]||t[0];return !seen.has(k)&&seen.add(k)})).map(cell).join('')}</div>`};
const hvHint=w=>`${w.hv?`<p>Âm Hán Việt là <b class="hvb">${esc(w.hv)}</b>.</p>`:'<p>Chữ này không có âm Hán Việt quen, phải nhớ bằng tai.</p>'}${vnRel(w)}`;
const why=()=>{const s=S.ses,x=s&&s.st[s.i],me=cur;if(!x||!me||!me.x)return;const w=me.w,c=me.c,q=me.q,fl=me.rev?flagBtn:'';
  if(x.t==='sc'){const L=me.L.slice(0,me.k).filter(y=>y.s),y=L[L.length-1];return y?senSheet(y):openSheet(`${shead('Đọc truyện thế nào')}<p>Nghe trước, chữ hiện ra sau. Chạm vào chữ Hán nào cũng thấy nghĩa của nó.</p><p>Gặp câu khó thì bấm Giảng kĩ ngay lúc câu ấy vừa hiện ra.</p>`)}
  if(x.t==='lx'){const d=$('.them');if(d){d.open=true;d.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}return}
  if(x.t==='pp')return openSheet(`${shead('Vì sao không chép chữ')}${fig('g11')}<p>Nghĩ mãi không ra rồi mới mở xem thì nhớ lâu hơn chép mười lần. Để trống cũng là làm đúng.</p>`);
  if(x.t==='me')return me.sen?senSheet(me.sen):goiY(me.o?bag(me.o):'<p>Chọn câu đúng với bạn ngoài đời. Không có câu nào đúng thì bỏ qua.</p>',0);
  if(x.t==='sp')return me.rev?senSheet(me.sen):goiY(`<p>Đây là các chữ trong câu, đã xáo trộn. Xếp lại trong đầu rồi nói to.</p>${bag([me.sen])}`,0);
  if(x.t==='q'){if(me.rev){if(q.k==='tone')return wordSheet(BY[q.o[0].h]||{h:q.o[0].h,p:q.o[0].p,m:'',f:1,n:x.n},fl);return senSheet(q.k==='order'?{r:'H',s:q.s0,v:q.v,a:q.a}:q.k==='say'?{...q.o[0],r:'H'}:q.s,fl)}
    if(q.k==='tone')return goiY(`${fig('g4')}`);
    if(q.k==='say')return goiY(`<p>Các chữ trong ba câu trả lời:</p>${bag(q.o)}`);
    if(q.k==='order')return goiY(`<p>Nghĩa của từng mảnh. Có một mảnh thừa.</p>${bag([{s:[...q.s0,q.x]}])}`);
    return goiY(`<p>Các chữ trong câu này, đã xáo trộn:</p>${bag([q.s])}${nghe(idsOf(q.s))}`)}
  if(me.rev)return me.sen?senSheet(me.sen,fl):wordSheet(w,x.t==='w'?'':fl);
  if(x.t==='w')return goiY(hvHint(w),0);
  if(me.sen)return goiY(`<p>Các chữ trong câu này, đã xáo trộn:</p>${bag([me.sen])}${nghe(idsOf(me.sen))}`);
  if(x.t==='fw')return goiY(`${nghe([w.id])}${w.hv?`<p>Tiếng đầu, đọc kiểu Hán Việt, là <b class="hvb">${esc(w.hv.split(' ')[0])}</b>. Đoán nốt phần còn lại.</p>`:'<p>Từ này không có âm Hán Việt quen, phải nhớ bằng tai.</p>'}`);
  if(x.t==='rv'&&x.k==='a')return goiY(`${nghe([w.id])}${hvHint(w)}`);
  if(x.t==='rv'&&x.k==='r')return goiY(hvHint(w));
  return goiY(`${hvHint(w)}<p>Đọc lên bằng <b>thanh ${((window.CHU[w.h]||[])[6]||[toneNo(w.p)]).map(t=>t===5?'nhẹ':t).join(' rồi ')}</b>, mở đầu bằng <b>${esc(w.p.match(/^(zh|ch|sh|[^aeiouüāáǎàēéěèīíǐìōóǒòūúǔù]?)/)[0]||w.p[0])}</b>.</p>`)};
const flagIt=()=>{const s=S.ses,x=s&&s.st[s.i],me=cur;if(!x||!me)return;S.flag[fid(x)]=today();
  if(me.sl){S.dog=Math.max(0,S.dog-me.sl);s.bad=Math.max(0,s.bad-me.sl)}
  if(x.t==='rv'&&!x.again){if(me.old)S.c[x.h]=me.old;S.c[x.h][1]=today()+1}
  if(me.sl&&x.h)for(let i=s.st.length-1;i>s.i;i--)if(s.st[i].again&&s.st[i].h===x.h){s.st.splice(i,1);break}
  closeSheet();next();tell('Đã bỏ câu này, không tính gì cả.')};
const flagBox=()=>{const L=Object.keys(S.flag);if(!L.length)return'';return `<h2>Câu đã bỏ</h2><ul class="src">${L.slice(-12).map(k=>{const m=k.match(/^q(\d+)-(\d+)$/),q=m&&CH[m[1]-1]&&CH[m[1]-1].Q[m[2]];return `<li>${q?`Chương ${m[1]}: ${ten(q.q)}`:`Gọi lại chữ <b class="zh" lang="zh-Hans">${esc(k.split(':')[1]||'')}</b>`}</li>`}).join('')}</ul>${btn('unflag','Hỏi lại những câu này','line')}`};
const redo=n=>{if(S.ses){tell('Bạn đang học dở một buổi. Học nốt buổi đó đã nhé.');goTo('hom-nay');return route()}
  const s=build(n);s.st=s.st.filter(x=>x.t!=='rv');start(s)};

/* giữ tiến độ: tệp, hoặc một đoạn mã chép được */
const maHoa=()=>'VT1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const napLai=t=>{t=String(t).trim();if(t.startsWith('VT1:'))t=decodeURIComponent(escape(atob(t.slice(4).replace(/\s+/g,''))));const o=clean(JSON.parse(t));if(!o)throw 0;S=o;save();theme();goTo('hom-nay');route();tell('Đã mở lại tiến độ.')};
const luuTep=async()=>{const n='vo-thanh-tien-do.txt',b=new Blob([JSON.stringify(S)],{type:'text/plain'});
  try{const f=new File([b],n,{type:'text/plain'});if(navigator.canShare&&navigator.canShare({files:[f]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click()};
const HELP=()=>`<h2>Trục trặc hay gặp</h2><div class="hd">${[['Bấm nghe mà không có tiếng','Bấm nút tăng âm lượng trong lúc đang phát. Xem tai nghe Bluetooth có đang nối với máy khác không. Vẫn im thì tắt hẳn app rồi mở lại.'],['Mất mạng là app không mở','App cần được mở một lần lúc có mạng và chờ tới dòng “Đã cất đủ vào máy”. Làm một lần là đủ.'],['Tiến độ biến mất','Tiến độ trong trình duyệt và trong app ngoài màn hình chính là hai cuốn sổ riêng. Mở đúng chỗ bạn vẫn học. Có bản đã lưu thì bấm “Mở tệp đã lưu” hoặc “Dán mã”.'],['Câu hỏi sai, hoặc đáp án thấy vô lý','Trong lúc học, bấm “Giảng kĩ” rồi chọn “Câu này kỳ”. Câu đó không tính, và không hỏi lại nữa.'],['Quên bẵng mấy ngày','Cứ bấm nút to nhất ở trang Hôm nay. App tự giãn chữ cũ ra, không bắt học bù.'],['Micro không thu được','Mở cài đặt của trình duyệt, cho phép trang này dùng micro. Không có micro vẫn học đủ.'],['Soi giọng bảo sai mà tai thấy đúng','Đem thử với tiếng người đọc thì máy đoán đúng khoảng chín trên mười lần, và đoán kém đi khi có tiếng ồn. Nghe hai bản thấy giống nhau thì cứ tin tai mình. Đoán sai liên tục thì vào Cài đặt, bấm “Cho app làm quen giọng lại”.'],['Màn hình đứng, hoặc trông lạ','Bấm nút dưới đây lúc có mạng. App tải lại phần khung, tiến độ vẫn còn nguyên.']].map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div>${btn('sua','Sửa app, giữ tiến độ','line')}`;
const suaApp=async()=>{tell('Đang tải lại phần khung…',9e3);try{const r=await fetch('index.html',{method:'HEAD',cache:'no-store'});if(!r.ok)throw 0;
    if('serviceWorker'in navigator)for(const g of await navigator.serviceWorker.getRegistrations())await g.unregister();
    if('caches'in window)for(const k of await caches.keys())if(/-core-/.test(k))await caches.delete(k);location.reload()}catch(e){tell('Chưa có mạng nên chưa sửa được. Có mạng thì bấm lại nhé.')}};

/* bản mới tự vào lúc bạn không ở giữa buổi học */
let stale=false,seenSW=!!(navigator.serviceWorker&&navigator.serviceWorker.controller),last=Date.now();
const moi=()=>stale&&(stale=false,location.reload(),true);
const canh=g=>{navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!seenSW){seenSW=true;return}stale=true;if(view.className!=='full'&&sheet.hidden)moi()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>36e5){last=Date.now();g.update().catch(()=>{});fetchAll()}})};
/* có lỗi thì nói ra và cho đường đi tiếp, không để đứng im */
let nErr=0;
const oops=e=>{const r=e&&e.reason,m=String(e&&e.message||r&&r.message||r||e||'');if(!m||m==='0'||/ResizeObserver|Script error|Abort|NotAllowed|play\(\)|interact/i.test(m)||e&&e.filename&&!e.filename.startsWith(location.origin)||++nErr>4)return;
  try{console.warn('Lỗi:',m,e&&(e.stack||r&&r.stack)||'')}catch(z){}
  sheet.hidden=true;openSheet(`<h2>Bước này bị vấp</h2><p>Tiến độ của bạn vẫn còn nguyên. Bỏ qua bước này để học tiếp, hoặc mở lại app.</p>${S.ses&&view.className==='full'?btn('boqua','Bỏ qua bước này'):''}${btn('molai','Mở lại app','line')}<p class="mut">Mã lỗi: ${esc(m.slice(0,140))}</p>`)};
addEventListener('error',oops);addEventListener('unhandledrejection',oops);
const ACT4={why,vg:()=>{S.vg=null;save();route();tell('Đã quên giọng cũ. Lần soi giọng tới, app sẽ hỏi lại bốn thanh.')},flag:flagIt,back:()=>S.ses&&peek(S.ses.i-1),clr:()=>{cur.put=[];const f=$('#ft');f.className='';f.innerHTML=bar('<button class="btn" data-a="check" disabled>Hô lên</button>');tiles()},ve:()=>{goTo('hom-nay');route()},unflag:()=>{S.flag={};save();route();tell('Những câu đó sẽ được hỏi lại.')},exp:luuTep,sua:suaApp,molai:()=>location.reload(),boqua:()=>{closeSheet();const s=S.ses;if(!s)return route();s.i++;s.b=0;save();step()},
  ma:()=>{const t=maHoa();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>tell('Đã chép. Dán vào Ghi chú hoặc Zalo của chính bạn để giữ.')).catch(()=>openSheet(`${shead('Chép đoạn mã này')}<textarea class="ma" readonly>${t}</textarea>`))},
  dan:()=>{openSheet(`${shead('Dán mã tiến độ')}<p>Tiến độ đang có trong máy này sẽ được thay bằng tiến độ trong mã.</p><textarea class="ma" id="tama" placeholder="VT1:…"></textarea>${btn('dan2','Mở lại tiến độ này')}`)},dan2:()=>{try{napLai($('#tama').value)}catch(e){tell('Mã này không đúng. Chép lại trọn đoạn, từ chữ VT1 tới hết.')}}};
/* ---------- soi giọng: nét cao thấp của bạn đè lên nét mẫu. SOI không đụng tới trang nên chạy được cả trong node (bien.js, dosoi.js) ---------- */
const SOI=(()=>{
  const med=a=>{const b=a.filter(v=>v!=null).sort((x,y)=>x-y);return b.length?b[b.length>>1]:null}, avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
  // cao độ từng khung 10 ms, theo cách YIN
  const cao=(x,sr)=>{const H=Math.round(sr*.01),W=Math.round(sr*.034),lo=Math.floor(sr/430),hi=Math.ceil(sr/68),n=Math.max(0,Math.floor((x.length-W-hi-2)/H)),R=[],d=new Float32Array(hi+2);
    for(let t=0;t<n;t++){const o=t*H;let e=0,sum=0,b=-1,bv=9;for(let i=0;i<W;i++)e+=x[o+i]*x[o+i];e/=W;let f=0,ap=1;
      if(e>1e-7){for(let k=1;k<=hi;k++){let s=0;for(let i=0;i<W;i++){const z=x[o+i]-x[o+i+k];s+=z*z}sum+=s;d[k]=sum?s*k/sum:1}
        for(let k=lo;k<hi;k++){if(d[k]<.14){while(k+1<hi&&d[k+1]<d[k])k++;b=k;break}if(d[k]<bv){bv=d[k];b=k}}
        if(b>1){const p=d[b-1],q=d[b],r=d[b+1],z=p-2*q+r;f=sr/(b+(z>0?Math.max(-.5,Math.min(.5,(p-r)/2/z)):0));ap=q}}
      R.push({f,ap,e})}
    return R};
  // dáng âm từng khung: năng lượng ở 20 dải, dùng để dóng hai bản thu với nhau
  const dang=(x,sr,n)=>{const H=Math.round(sr*.01),L=Math.round(sr*.008),Q=[];
    for(let b=0;b<20;b++){const m=150*Math.pow(36,b/19),c=new Float32Array(L),s=new Float32Array(L);for(let i=0;i<L;i++){const h=.5-.5*Math.cos(2*Math.PI*(i+.5)/L),a=2*Math.PI*m*i/sr;c[i]=h*Math.cos(a);s[i]=h*Math.sin(a)}Q.push([c,s])}
    const V=[];for(let t=0;t<n;t++){const v=[];for(const [c,s] of Q){let E=0;for(let u=0;u<3;u++){const o=t*H+Math.round(sr*(.01+u*.005));let a=0,b=0;for(let i=0;i<L;i++){a+=x[o+i]*c[i];b+=x[o+i]*s[i]}E+=a*a+b*b}v.push(Math.log(E+1e-7))}V.push(v)}
    return V};
  const chuan=(V,a,b)=>{const D=V[0].length;for(let q=0;q<D;q++){let m=0,s=0;for(let t=a;t<=b;t++)m+=V[t][q];m/=b-a+1;for(let t=a;t<=b;t++)s+=(V[t][q]-m)**2;s=Math.sqrt(s/(b-a+1))||1;for(const v of V)v[q]=(v[q]-m)/s}return V};
  const phan=(x,sr)=>{let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));if(pk<.004||x.length<sr*.15)return null;const y=x.map(v=>v/pk),F=cao(y,sr),n=F.length;if(n<8)return null;
    const M=Math.max(...F.map(o=>o.e));let a=0,b=n-1;while(a<b&&F[a].e<M*.004)a++;while(b>a&&F[b].e<M*.004)b--;if(b-a<8)return null;
    const st=F.map(o=>o.f?12*Math.log2(o.f/100):null);let p=F.map((o,i)=>i>=a&&i<=b&&o.f&&o.ap<.32&&o.e>M*.004?st[i]:null);
    // chỗ giọng khàn (đáy thanh 3, đuôi thanh 4) máy đo yếu hơn: nối thêm từng khung nếu còn liền với nét đã chắc
    const them=(i,q)=>{let v=st[i];if(v==null||F[i].ap>.62||F[i].e<M*.0012)return null;for(const z of [v-12,v+12])if(Math.abs(z-q)<Math.abs(v-q))v=z;return Math.abs(v-q)<=1.7?v:null};
    for(let i=1;i<n;i++)if(p[i]==null&&p[i-1]!=null&&i<=b+4){const v=them(i,p[i-1]);if(v!=null)p[i]=v}
    for(let i=n-2;i>=0;i--)if(p[i]==null&&p[i+1]!=null&&i>=a-2){const v=them(i,p[i+1]);if(v!=null)p[i]=v}
    for(let i=0;i<n;){if(p[i]==null){i++;continue}let j=i;while(j<n&&p[j]!=null)j++;if(j-i<4)for(let k=i;k<j;k++)p[k]=null;i=j} // mẩu quá ngắn là nhiễu
    const m=med(p);if(m==null)return null;let pre=m,at=-99;p=p.map((v,i)=>{if(v==null)return v;if(i-at>12)pre=m;let w=v;for(const z of [v-12,v+12])if(Math.abs(z-pre)<Math.abs(w-pre)-5)w=z;pre=w;at=i;return w}); // nhảy quãng tám
    p=p.map((v,i)=>v==null?v:med(p.slice(Math.max(0,i-2),i+3)));
    return {n,a,b,p,V:chuan(dang(y,sr,n),a,b)}};
  // dóng hai bản: khung i của mẫu ứng với những khung nào của bạn
  const dong=(A,B)=>{const n=A.b-A.a+1,m=B.b-B.a+1,D=A.V[0].length,r=Math.max(14,Math.ceil(.35*Math.max(n,m))),G=[...Array(n)].map(()=>new Float32Array(m).fill(1e9)),T=[...Array(n)].map(()=>new Uint8Array(m));
    for(let i=0;i<n;i++)for(let j=Math.max(0,Math.round(i*m/n)-r);j<Math.min(m,Math.round(i*m/n)+r);j++){let s=0;const u=A.V[A.a+i],v=B.V[B.a+j];for(let q=0;q<D;q++)s+=(u[q]-v[q])**2;const c=Math.sqrt(s/D);
      if(!i&&!j){G[0][0]=c;continue}const x=i&&j?G[i-1][j-1]:1e9,y=i?G[i-1][j]+.28:1e9,z=j?G[i][j-1]+.28:1e9;const k=Math.min(x,y,z);G[i][j]=c+k;T[i][j]=k===x?0:k===y?1:2}
    const R=[...Array(n)].map(()=>[]);let i=n-1,j=m-1,g=0;while(g++<9999){R[i].push(j);if(!i&&!j)break;const k=T[i][j];if(k===0&&i&&j){i--;j--}else if(k===1&&i||!j)i--;else j--}
    R.gia=G[n-1][m-1]/Math.max(n,m);return R};
  const huong=a=>{const k=Math.max(1,Math.round(a.length/3)),x=avg(a.slice(0,k)),z=avg(a.slice(-k)),y=avg(a.slice(k,-k).length?a.slice(k,-k):a);return Math.min(x,z)-y>.5?'võng':z-x>.6?'lên':z-x<-.6?'xuống':'ngang'};
  // so theo thang năm bậc: 1 là đáy giọng, 5 là đỉnh giọng của chính người đó. gA, gB = [đáy, đỉnh] tính bằng nửa cung
  const so=(A,B,cut,gA,gB)=>{if(!A||!B)return null;const R=dong(A,B),n=R.length,bac=(v,g)=>1+4*(v-g[0])/Math.max(5,g[1]-g[0]);let S=[],U=[];
    for(let i=0;i<n;i++){const v=A.p[A.a+i];S.push(v==null?null:bac(v,gA));const u=R[i].map(j=>B.p[B.a+j]).filter(v=>v!=null);U.push(u.length?bac(avg(u),gB):null)}
    const I=S.map((v,i)=>i).filter(i=>S[i]!=null&&U[i]!=null);if(I.length<8)return null;const c=[0,...(cut||[]).map(p=>Math.round(p*n/1000)),n],k=c.length-1;
    if(k>2){const o=Math.max(-.7,Math.min(.7,avg(I.map(i=>U[i]-S[i]))));U=U.map(v=>v==null?v:v-o)} // cả câu cao hay thấp hơn một chút thì không tính
    const syl=c.slice(1).map((e,q)=>{const J=I.filter(i=>i>=c[q]&&i<e);if(J.length<5)return{ok:-1};const a=J.map(i=>S[i]),b=J.map(i=>U[i]),d=a.map((v,i)=>b[i]-v),h=avg(d),shape=Math.sqrt(avg(d.map(v=>(v-h)**2))),z=Math.max((Math.abs(h)-.3)/.9,(shape-.15)/.6);
      return{ok:z<1?2:z<1.45?1:0,z,h,shape,hm:huong(a),hb:huong(b),lm:avg(a),lb:avg(b)}});
    const doan=c.slice(1).map((e,q)=>{const x=R[Math.min(n-1,c[q])],y=R[Math.max(c[q],e-1)]||x,v=[];for(let j=x[0];j<=y[y.length-1];j++){const w=B.p[B.a+j];if(w!=null)v.push(bac(w,gB))}return v});
    const x=I.map(i=>S[i]),y=I.map(i=>U[i]),mx=avg(x),my=avg(y),vx=avg(x.map(v=>(v-mx)**2)),vy=avg(y.map(v=>(v-my)**2));
    return{S,U,c,syl,doan,gia:R.gia,hop:avg(x.map((v,i)=>(v-mx)*(y[i]-my)))/Math.sqrt(vx*vy||1),rong:Math.sqrt(vy/(vx||1))}};
  // đoán thanh 1..4 từ dáng nét của bạn (trọng số học sẵn trong hoc.py)
  const thanh=(r,i,T)=>{const l=r.doan[i];if(!l||l.length<6)return null;const k=r.doan.length,M=T[k===1?'le':i===k-1?'cuoi':'dau'],x=[];
    for(let q=0;q<6;q++){const t=q/5*(l.length-1),a=Math.floor(t);x.push(l[a]+(t-a)*((l[a+1]??l[a])-l[a]))}
    const g=x.slice(1,5),d=[x[5]-x[0],Math.min(x[0],x[5])-Math.min(...g),Math.max(...g)-Math.max(x[0],x[5])],f=[...x,Math.log(l.length/20),...d,...d.map(v=>v*v)];
    const z=M.w.slice(0,4).map(w=>f.reduce((s,v,q)=>s+w[q]*(v-M.m[q])/M.s[q],w[13])),m=Math.max(...z),p=z.map(v=>Math.exp(v-m)),t=p.reduce((a,b)=>a+b,0),b=p.indexOf(Math.max(...p));return{nghe:b+1,chac:p[b]/t,p:p.map(v=>v/t)}};
  // đáy và đỉnh giọng, lấy từ mọi khung có thanh đã nghe được
  const khoang=p=>{const b=p.filter(v=>v!=null).sort((x,y)=>x-y);return b.length<40?null:[b[Math.floor(b.length*.07)],b[Math.floor(b.length*.93)]]};
  return{phan,so,dong,khoang,thanh}})();
/* ---------- soi giọng trên màn hình: khuông năm dòng, băng xanh là mẫu, nét đỏ là bạn ---------- */
const THD=['','cao và phẳng','kéo lên','xuống đáy','chém xuống','đọc lướt'], MEO=['','Giữ một nốt cao và phẳng, như ngân chữ “la”.','Kéo giọng lên như hỏi lại “hả?”.','Hạ xuống tận đáy giọng, gần như thì thầm, rồi thả ra.','Chém thẳng xuống, dứt khoát như quát “đi!”.','Đọc lướt, ngắn và nhẹ.'];
const micOK=()=>!!(window.MediaRecorder&&navigator.mediaDevices&&(window.OfflineAudioContext||window.webkitOfflineAudioContext)&&!(campDay()>=1&&campDay()<=24));
let rec=null;const stopRec=()=>{if(!rec)return;const r=rec;rec=null;clearTimeout(r.t);clearInterval(r.v);r.ac&&r.ac.close().catch(()=>{});try{r.m.state!=='inactive'&&r.m.stop()}catch(e){}};
// thu một câu; nói xong im chừng 0,8 giây thì tự dừng
const thu=ms=>new Promise(async(res,rej)=>{try{quiet();stopRec();const st=await navigator.mediaDevices.getUserMedia({audio:true}),m=new MediaRecorder(st),D=[];
    m.ondataavailable=e=>e.data&&e.data.size&&D.push(e.data);m.onstop=()=>{st.getTracks().forEach(t=>t.stop());res(D.length?new Blob(D,{type:m.mimeType}):null)};
    m.start();const r=rec={m,t:setTimeout(stopRec,ms)};
    try{const ac=r.ac=new(window.AudioContext||window.webkitAudioContext)(),an=ac.createAnalyser(),b=new Uint8Array(an.fftSize=1024);ac.createMediaStreamSource(st).connect(an);let hi=0,im=0;
      r.v=setInterval(()=>{an.getByteTimeDomainData(b);let s=0;for(const z of b)s+=(z-128)**2;s=Math.sqrt(s/1024);if(s>5){hi++;im=0}else if(hi>2&&++im>13)stopRec()},60)}catch(e){}
  }catch(e){rec=null;rej(e)}});
const doc=async blob=>{const C=window.OfflineAudioContext||window.webkitOfflineAudioContext,x=new C(1,64,44100),b=await blob.arrayBuffer(),a=await new Promise((r,j)=>{const p=x.decodeAudioData(b,r,j);p&&p.then&&p.then(r,j)}),d=a.getChannelData(0),k=Math.max(1,Math.round(a.sampleRate/14700)),o=new Float32Array(Math.floor(d.length/k));
  for(let i=0;i<o.length;i++){let s=0;for(let j=0;j<k;j++)s+=d[i*k+j];o[i]=s/k}return SOI.phan(o,a.sampleRate/k)};
// quãng giọng của bạn, cộng dồn qua mỗi lần thu, chỉ nằm trong máy
const quang=()=>{const h=S.vg,t=h?h.reduce((a,b)=>a+b,0):0;if(t<90)return null;const at=q=>{let s=0;for(let i=0;i<37;i++){s+=h[i];if(s>=t*q)return i-10}return 26},a=at(.07),b=at(.93);return b-a<5?null:[a,b]};
const nho=A=>{const h=S.vg||(S.vg=Array(37).fill(0));A.p.forEach(v=>{if(v!=null)h[Math.max(0,Math.min(36,Math.round(v)+10))]++});const t=h.reduce((a,b)=>a+b,0);if(t>4000)S.vg=h.map(v=>v>>1);save()};
const chuOf=x=>x.s.flatMap(t=>t[1]?[...t[0]]:[]).filter(z=>/[\u4e00-\u9fff]/.test(z));
const khuong=(r,C,M=[])=>{const W=440,n=r.S.length,X=i=>(i+.5)*W/n,Y=v=>17+(5-Math.max(.4,Math.min(5.6,v)))*22,net=(A,c)=>{let o='',d=[],g=0;const x=()=>{if(d.length>2)o+=`<polyline class="${c}" points="${d.join(' ')}"/>`;d=[]};A.forEach((v,i)=>{if(v==null){if(++g>3)x()}else{g=0;d.push(X(i).toFixed(1)+','+Y(v).toFixed(1))}});x();return o};
  return `<svg viewBox="0 0 440 158" role="img" aria-label="Nét cao thấp của mẫu và của bạn">${[1,2,3,4,5].map(l=>`<path class="kh" d="M0 ${Y(l)}H440"/>`).join('')}${r.c.slice(1,-1).map(i=>`<path class="ng" d="M${(i*W/n).toFixed(1)} 6V124"/>`).join('')}${net(r.S,'mau')}${net(r.U,'minh')}${C.map((h,k)=>{const x=(r.c[k]+r.c[k+1])/2*W/n;return `${M[k]===0?`<circle class="lech" cx="${x.toFixed(1)}" cy="141" r="16"/>`:''}<text class="tx" x="${x.toFixed(1)}" y="150" text-anchor="middle" font-size="${C.length>8?20:26}" lang="zh-Hans">${h}</text>`}).join('')}</svg>`};
const soiKhung=(r,C,M,loi,nut)=>`<figure class="vo soiv">${khuong(r,C,M)}<ul class="loi"><li>Băng xanh là mẫu, nét đỏ là bạn.</li>${loi.map(x=>`<li>${x}</li>`).join('')}</ul></figure>${nut||''}`;
const mauOf=async x=>{const id=idsOf(x)[0],k=keyOf(id);if(!urls[k])await load(packOf(id));return[await doc(await(await fetch(urls[k])).blob()),k]};
const KHOANG=k=>BIEN.g[k[0]==='h'?k.slice(-1):BIEN.n[k]||(k[0]==='n'?'N':'w')];
const khongRa='<p class="mut ct">Máy chưa khớp được tiếng của bạn với mẫu. Nói gần máy hơn, hoặc nghe hai bản rồi so bằng tai.</p>';
// cả câu: chỉ vẽ, và chỉ ra chữ lệch nhất
const soiCau=async(box,x,blob)=>{if(!box||idsOf(x).length!==1)return;box.innerHTML='<p class="mut ct">Đang vẽ nét giọng…</p>';try{const [A,k]=await mauOf(x),B=await doc(blob),C=chuOf(x),cut=BIEN.b[k],gA=KHOANG(k);if(!A||!B||!cut&&C.length>1)throw 0;let gB=quang();
    if(!gB){const s=A.p.filter(v=>v!=null).map(v=>1+4*(v-gA[0])/(gA[1]-gA[0])).sort((a,b)=>a-b),u=B.p.filter(v=>v!=null).sort((a,b)=>a-b),q=(L,z)=>L[Math.floor(L.length*z)],w=Math.max(6,4*(q(u,.9)-q(u,.1))/Math.max(1,q(s,.9)-q(s,.1))),lo=q(u,.1)-(q(s,.1)-1)/4*w;gB=[lo,lo+w]}
    const r=SOI.so(A,B,cut,gA,gB);if(!r)throw 0;if(B.p.filter(v=>v!=null).length>30)nho(B);if(!box.isConnected)return;if(r.gia>.95){box.innerHTML='<p class="mut ct">Máy chưa khớp được câu bạn nói với câu mẫu. Nghe mẫu lại, rồi nói liền một hơi, gần máy hơn.</p>';return}
    let k0=-1;r.syl.forEach((s,i)=>{if(s.z>1&&(k0<0||s.z>r.syl[k0].z))k0=i});const s=r.syl[k0],tot=r.hop>.6,lech=s&&`${tot?'Chỉ còn chữ':'Lệch nhất là chữ'} <span lang="zh-Hans">${C[k0]}</span>: ${s.hm!==s.hb?`mẫu <b>đi ${s.hm}</b>, bạn đi ${s.hb}.`:`bạn đọc <b>${s.h>0?'cao':'thấp'} hơn</b> mẫu.`}`;
    if(tot&&(!s||s.z<1.7))k0=-1;box.innerHTML=soiKhung(r,C,r.syl.map((z,i)=>i===k0?0:1),tot?['Hai nét <b>bám nhau</b>. Giọng này đem đi đóng phim được.',...(k0<0?[]:[lech])]:[r.rong<.5?'Giọng còn <b>phẳng</b> quá. Lên cao hẳn, xuống thấp hẳn, lố một chút mới vừa.':r.hop>.35?'<b>Gần được rồi.</b>':'Hai nét còn xa nhau. Nghe mẫu thêm lần nữa rồi nói theo.',...(lech?[lech]:[])])}catch(e){if(box.isConnected)box.innerHTML=khongRa}};
// từ lẻ: máy nói luôn nó nghe ra thanh mấy
const soiTu=async(box,w,blob)=>{box.innerHTML='<p class="mut ct">Đang vẽ nét giọng…</p>';const nut=`<div class="two"><button class="btn line" data-mine>${ic('spk')} Nghe mình</button><button class="btn line" data-soi="${w.h}">${ic('mic')} Nói lại</button></div>`;
  try{const x={s:[[w.h,w.p]],a:w.id},[A,k]=await mauOf(x),B=await doc(blob),C=[...w.h],T=thanhOf(w),cut=BIEN.b[k];if(!A||!B||C.length>1&&!cut)throw 0;const r=SOI.so(A,B,cut,KHOANG(k),quang());if(!r||r.gia>1.05)throw 0;nho(B);
    const R=C.map((h,i)=>{const z=SOI.thanh(r,i,BIEN.t);return z&&{...z,h,t:T[i]}}),sai=R.findIndex((z,i)=>z&&z.t<5&&z.nghe!==z.t&&z.chac>(R.length>1&&i?.88:.75)),mo=R.findIndex(z=>z&&z.t<5&&z.nghe!==z.t);
    const loi=sai>=0?[`Chữ <span lang="zh-Hans">${R[sai].h}</span> nghe ra <b>thanh ${R[sai].nghe}</b>, ${THD[R[sai].nghe]}. Nó là thanh ${R[sai].t}, ${THD[R[sai].t]}.`,MEO[R[sai].t]]:mo>=0?[`Gần được rồi. Chữ <span lang="zh-Hans">${R[mo].h}</span> rõ thanh ${R[mo].t} hơn chút nữa.`,MEO[R[mo].t]]:R.every(z=>!z)?['Chưa nghe rõ để đoán thanh. Nói to và chậm hơn chút.']:[`<b>Đúng thanh rồi.</b> ${C.length>1?'Cả hai chữ đều ra.':`Nghe đúng là thanh ${T[0]}, ${THD[T[0]]}.`}`];
    if(box.isConnected)box.innerHTML=soiKhung(r,C,R.map((z,i)=>i===sai?0:1),loi,nut)}catch(e){if(box.isConnected)box.innerHTML=khongRa+nut}};
const thanhOf=w=>{const T=[...((window.CHU[w.h]||[])[6]||[toneNo(w.p)])];for(let i=0;i<T.length-1;i++)if(T[i]===3&&T[i+1]===3)T[i]=2;return T};
const soiNut=w=>micOK()&&[...w.h].length<3?`<div class="soi"><button class="btn line" data-soi="${w.h}">${ic('mic')} Soi thanh của mình</button></div>`:'';
const BON=['s:ma1','s:ma2','s:ma3','s:ma4'];
const nghi=(b,t)=>{b.innerHTML=t;b.classList.add('rec')};
const soiBam=async b=>{if(rec){stopRec();return}const box=b.closest('.soi'),h=b.dataset.soi,w=BY[h];if(!box||!w)return;
  const loiMic='<p class="mut ct">Máy chưa cho app dùng micro. Mở cài đặt của trình duyệt, cho phép micro rồi thử lại.</p>';
  if(!quang()&&!('do'in b.dataset)){box.innerHTML=`<div class="card dog"><h3>Cho app làm quen giọng bạn</h3><p>Làm một lần. Nghe bốn thanh, rồi nhại lại một hơi. Càng lố càng tốt. Tiếng của bạn không rời khỏi máy này.</p><div class="bon">${[['妈','mā'],['麻','má'],['马','mǎ'],['骂','mà']].map(([z,p],i)=>`<span><i lang="vi">${p}</i><b class="zh" lang="zh-Hans">${z}</b>${toneSvg(i+1)}</span>`).join('')}</div><div class="two"><button class="btn line" data-say="${BON.join(' ')}">${ic('spk')} Nghe</button><button class="btn" data-soi="${h}" data-do>${ic('mic')} Nhại lại</button></div><p class="mut" id="dog"></p></div>`;return}
  if('do'in b.dataset){const c=b.innerHTML;nghi(b,'Nói đi…');let B=null;try{const f=await thu(6000);B=f&&await doc(f)}catch(e){box.innerHTML=loiMic;return}if(!box.isConnected)return;b.innerHTML=c;b.classList.remove('rec');const v=B?B.p.filter(x=>x!=null):[],g=SOI.khoang(v);
    if(v.length<60||!g||g[1]-g[0]<5.5){$('#dog').textContent=v.length<60?'Chưa nghe đủ bốn tiếng. Nói to hơn, nối liền một hơi.':'Giọng còn phẳng quá. Lên thật cao, xuống thật thấp, như đang chọc ghẹo ai đó.';return}
    S.vg=null;for(let i=0;i<Math.ceil(120/v.length)+1;i++)nho(B);box.innerHTML=`<p class="ct">Quen giọng rồi. Giờ tới chữ <b class="zh" lang="zh-Hans">${w.h}</b>.</p><button class="btn" data-soi="${h}">${ic('mic')} Nói chữ này</button>`;return}
  nghi(b,'Nói đi, xong app tự dừng');try{const f=await thu(3500);if(!box.isConnected)return;if(!f)throw 0;if(box._u)URL.revokeObjectURL(box._u);box._u=URL.createObjectURL(f);await soiTu(box,w,f)}catch(e){if(box.isConnected)box.innerHTML=loiMic}};

/* ---------- chuyển trang ---------- */
const PG={}, TAB=[['hom-nay','home','Hôm nay'],['truyen','book','Truyện'],['co-am','ear','Cổ âm'],['so-giay','pen','Sổ giấy'],['menh-bai','id','Mệnh bài']];
const goTo=h=>{if(location.hash.slice(1)!==h)history.pushState(null,'','#'+h)};
const theme=()=>{const r=document.documentElement;S.set.th==='auto'?r.removeAttribute('data-theme'):r.dataset.theme=S.set.th;r.style.setProperty('--fs',[.9,1,1.14][S.set.fs])};
const route=()=>{quiet();stopRec();pop.hidden=true;cur=null;closeSheet();LN.length=0;if(moi())return;if(!S.intro)return intro();
  const [k,a]=(location.hash.slice(1)||'hom-nay').split('/'),p=PG[k]?k:'hom-nay';
  view.className='pg p-'+p;tabs.hidden=!doneN();
  tabs.innerHTML=TAB.map(([id,i,t])=>`<a href="#${id}"${id===p?' class="on" aria-current="page"':''}>${ic(i)}<span>${t}</span></a>`).join('');PG[p](a);scrollTo(0,0)};
const btn=(a,t,c='')=>`<button class="btn ${c}" data-a="${a}">${t}</button>`;
const seg=(name,list,on)=>`<div class="seg" role="group">${list.map(([v,t])=>`<button data-seg="${name}:${v}" class="${v===on?'on':''}" aria-pressed="${v===on}">${t}</button>`).join('')}</div>`;
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const INSTALL=`<h2>Đưa app ra màn hình chính</h2><p>Làm bước này trước khi học, vì tiến độ trong trình duyệt và trong app đã cài là hai cuốn sổ khác nhau. Với iPhone lại càng cần: học trong Safari mà bỏ bảy ngày không mở, máy có thể tự xóa tiến độ. App đã đưa ra màn hình chính thì không bị.</p><h3>iPhone</h3><p>Mở link bằng Safari, bấm nút Chia sẻ (ô vuông có mũi tên lên), chọn “Thêm vào MH chính”.</p><h3>Android</h3><p>Mở link bằng Chrome, bấm nút ba chấm, chọn “Thêm vào màn hình chính” hoặc “Cài đặt ứng dụng”.</p><p>Mở app từ biểu tượng mới một lần khi còn mạng, chờ dòng “Đã cất đủ vào máy”. Từ đó mất mạng vẫn học được.</p><button class="btn" data-a="close">Hiểu rồi</button>`;

/* ---------- lần mở đầu tiên ---------- */
const TEST=['师父','江湖','灵气','天才','法宝','金丹'];
const intro=()=>{view.className='full';tabs.hidden=true;const you=CH[0].A.find(x=>x.s),i={k:0,hit:0};
  const show=(h,f='')=>{view.innerHTML=`<div class="ses stage intro"><div class="body">${h}</div><footer id="ft">${f}</footer></div>`};
  const ask=()=>{const w=BY[TEST[i.k]],o=shuffle([w,...shuffle(TEST.filter(h=>h!==w.h)).slice(0,2).map(h=>BY[h])]);
    show(`<p class="ask">${i.k+1}/6. Nghe, rồi đoán</p><div class="call">${say(w.id,'Nghe lại','xl')}</div>${opts(o.map(z=>esc(z.hv)),'three')}<div id="ans"></div>`);play(w.id);
    cur={intro:1,pick:n=>{const ok=o[n]===w;mark(n,o.indexOf(w));if(ok)i.hit++;$('#ans').innerHTML=answerCard(w);foot(ok,ok?'Đúng.':'Gần rồi.',btn('i-next','Tiếp'))}}};
  const voice=()=>{show(`<h1 class="big1">${i.hit}/6</h1><p class="ct">${i.hit>3?'Chưa học buổi nào mà tai bạn đã nghe được chừng ấy.':'Chưa học buổi nào mà đã mò ra được mấy từ rồi.'} Đó là của để dành: hơn nghìn năm trước, người Việt giữ lại cả một kho chữ như thế trong tiếng mình.</p><p class="ct">Giờ chọn giọng của bạn trong truyện.</p><div class="opts three"><button class="opt" data-gi="f">${ic('spk')} Nữ</button><button class="opt" data-gi="m">${ic('spk')} Nam</button><button class="opt" data-gi="n">${ic('spk')} Nam trầm</button></div>`,'');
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
PG['truyen']=a=>{if(a==='kho')return kho();if(a&&S.done[a])return chapter(+a);const n=nextCh();
  view.innerHTML=`<header class="ph"><h1>Vô Thanh Chi Ngoại</h1><p>Mục tiêu là xem lại từng chương mà không cần phụ đề.</p>${words()?`<a class="btn line" href="#truyen/kho">${ic('so')} Kho chữ, so hai chữ</a>`:''}</header><div class="chs">${CH.map(c=>{const o=S.done[c.n],u=best(c.n);return `${ARC[c.n]?`<h2>${ARC[c.n]}</h2>`:''}${o?`<a class="ch" href="#truyen/${c.n}"><i style="background-image:url(${ART(c.bg)})"></i><span><b lang="zh-Hans">${esc(c.zh)}</b>${c.n}. ${esc(c.vi)}<small>${u?`Không phụ đề: ${UND[u].toLowerCase()}`:'Chưa thử không phụ đề'}</small></span>${ic('go')}</a>`:c.n===n?`<a class="ch next" href="#hom-nay"><i style="background-image:url(${ART(c.bg)})"></i><span><b lang="zh-Hans">${esc(c.zh)}</b>${c.n}. ${esc(c.vi)}<small>Chương kế tiếp</small></span>${ic('go')}</a>`:`<div class="ch lock"><i></i><span>${c.n}. Còn trong sương</span></div>`}`}).join('')}</div>`};
const wrow=w=>`<button class="wr" data-w="${w.h}"><b lang="zh-Hans">${w.h}</b><span>${esc(w.p)}<small>${esc(w.m)}</small></span><em>${esc(w.hv)}</em></button>`;
const chapter=n=>{const c=CH[n-1];view.innerHTML=`<section class="stage chap"><div class="art" style="background-image:url(${ART(c.bg)})"></div><a class="back" href="#truyen">Tất cả chương</a><div class="ttl"><b lang="zh-Hans">${esc(c.zh)}</b><span>Chương ${n}. ${esc(c.vi)}</span></div></section>
  <div class="pad">${btn('film:'+n,`${ic('play')} Xem như phim, tắt phụ đề`)}${best(n)?`<p class="mut ct">Lần tốt nhất bạn hiểu ${UND[best(n)].toLowerCase()}.</p>`:''}${btn('redo:'+n,'Học lại chương này','line')}<h2>Năm chữ</h2><div class="wrs">${c.W.map(w=>wrow(BY[w.h])).join('')}</div><h2>Từ phim</h2><div class="wrs">${c.F.map(w=>wrow(BY[w.h])).join('')}</div>
  <h2>Đọc lại truyện</h2><div class="read">${[...c.A,...c.B].filter(x=>x!=='@name').map(x=>beat(x,n)).join('')}</div>${lec(c)}</div>`;paint()};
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
  b.innerHTML=`<p>Mười ba phút, làm một lần, trước tối ${vnDate(campDate(0))}.</p><div class="pre">${PLAN.pre.map(([id,t,m,x])=>`<div class="pr ${S.tick['pre-'+id]?'on':''}"><button class="ck" data-tick="pre-${id}" aria-pressed="${!!S.tick['pre-'+id]}" aria-label="Đánh dấu xong: ${t}">${ic('ok')}</button><div><h3>${t}</h3><p>${x} <span class="mut">${m} phút</span></p>${id==='bia'?`<div class="gate">${PLAN.gate.map(([s,v])=>`<div>${zhs(s)}<small>${v}</small></div>`).join('')}</div>`:id==='du'?`<ol class="du">${PLAN.du.map(x=>`<li>${x}</li>`).join('')}</ol>`:id==='phao'?`<table class="phao">${PLAN.phao.map(([a,z])=>`<tr><th>${a}</th><td>${z}</td></tr>`).join('')}</table>`:''}</div></div>`).join('')}</div><label class="fld">Ngày bắt đầu quân sự <input type="date" id="sd" value="${S.start}"></label>`;
  $('#sd').onchange=e=>{if(/^\d{4}-\d\d-\d\d$/.test(e.target.value)){S.start=e.target.value;save();sgDraw()}}};

/* ---------- Mệnh bài ---------- */
const TALK=[6,9,8,23,15,17,29,21,19,12,27,30];
PG['menh-bai']=()=>{const A=TALK.filter(n=>S.me[n]),B=Object.keys(S.me).map(Number).filter(n=>!TALK.includes(n)).sort((a,b)=>a-b);const L=n=>`<div class="ln">${`<div class="row">${toks(S.me[n].s,99)}${say(S.me[n].a,'Nghe câu này')}</div>`}<span class="vi">${esc(S.me[n].v)}</span></div>`;
  view.innerHTML=`<header class="ph"><h1>Mệnh bài</h1><p>Toàn chuyện thật của bạn. Hết ba mươi chương, đây là bài tự giới thiệu một phút.</p></header><div class="pad"><div class="slip big">${S.name?`<div class="bigname" lang="zh-Hans">${S.name.t.map(o=>`<span><i>${esc(o[1])}</i>${o[0]}</span>`).join('')}</div><p class="ct">${esc(S.name.vi)}</p>`:'<p class="ct mut">Chương 6, sương sẽ trả lại tên cho bạn.</p>'}</div>
   ${A.length?`<h2>Bài tự giới thiệu, ${A.length}/12 câu</h2>${btn('talk',`${ic('play')} Nghe trọn bài`)}<div class="read">${A.map(L).join('')}</div>`:''}${B.length?`<h2>Những câu khác</h2><div class="read">${B.map(L).join('')}</div>`:''}${S.done[6]?btn('rename','Đổi tên','line'):''}<p class="mut">Tất cả chỉ nằm trong máy này.</p></div>`};
const rename=()=>{openSheet('<h2>Đổi tên</h2><div id="flow"></div><button class="txt" data-a="close">Thôi</button>');const me={done:()=>{const n=S.name;if(S.me[6])S.me[6]={s:[['我','wǒ'],['叫','jiào'],...n.t.map(t=>[t[0],t[1]]),['。','']],v:`Tôi tên là ${n.vi}.`,a:[Q1.x.jiao,...nameIds()]};save();closeSheet();route()}};askName(me)};

/* ---------- Cài đặt, nguồn ---------- */
PG['cai-dat']=()=>{const s=S.set,s2=S,F=(t,n,l,h='')=>`<div class="fld"><span>${t}${h?`<small>${h}</small>`:''}</span>${seg(n,l,String(s[n]))}</div>`;
  view.innerHTML=`<header class="ph"><h1>Cài đặt</h1></header><div class="pad">${F('Phụ đề tiếng Việt','sub',[['auto','Tự ẩn'],['on','Luôn hiện'],['off','Luôn ẩn']],'Tự ẩn khi mọi chữ trong câu đều đã học')}${F('Pinyin trên đầu chữ','py',[['auto','Tự ẩn'],['on','Luôn hiện'],['off','Luôn ẩn']],'Tự ẩn với chữ đã nhớ qua hai lần gọi lại')}${F('Giọng của bạn','gi',[['f','Nữ'],['m','Nam'],['n','Nam trầm']])}${F('Giọng sư phụ','su',[['a','Giọng 1'],['b','Giọng 2']])}${s2.vg?btn('vg','Cho app làm quen giọng lại','line'):''}${F('Tốc độ nói','sp',[['0.85','Chậm'],['1','Vừa']])}${F('Cỡ chữ','fs',[['0','Nhỏ'],['1','Vừa'],['2','To']])}${F('Màu nền','th',[['auto','Theo máy'],['dark','Tối'],['light','Sáng']])}
   <h2>Giữ tiến độ</h2><p class="mut">Tiến độ nằm trong máy này. Đổi máy hoặc xóa trình duyệt thì mất, nên thỉnh thoảng lưu một bản.</p><div class="two">${btn('exp','Lưu ra tệp','line')}<label class="btn line">Mở tệp đã lưu<input type="file" id="imp" accept=".json,.txt,application/json,text/plain" hidden></label>${btn('ma','Chép mã','line')}${btn('dan','Dán mã','line')}</div>${flagBox()}
   <h2>Quyển 2: Hạ Sơn</h2><p>Sau chương 30, bạn xuống núi: 300 từ giao tiếp cơ bản (HSK 1), mỗi buổi 10 phút. Đây là bản app đầu tiên, tiến độ cũ vẫn còn.</p><a class="btn line" href="quyen2.html">Mở Quyển 2</a>
   ${canOff?'<h2>Cài và học khi mất mạng</h2>'+offLine()+btn('inst','Cách đưa app ra màn hình chính','line'):''}
   ${HELP()}
   <h2>Nguồn và cơ sở</h2><p class="mut">Truyện, lời giảng và tranh nền do Claude làm riêng cho app này, chưa có giáo viên tiếng Trung duyệt. Phiên âm và âm Hán Việt đã đối chiếu bằng từ điển. Thoại nhân vật là giọng máy, từ lẻ phần lớn là người thật đọc.</p><ul class="src">${SRC.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>${btn('wipe','Xóa hết, đi lại từ chương 1','txt2')}<p class="mut ct">Bản ${VER}</p></div>`;
  $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(napLai).catch(()=>tell('Tệp này không phải tiến độ của app.'))}};
const SRC=[['Tiếng người đọc: audio-cmn, CC BY-SA','https://github.com/hugolpz/audio-cmn'],['Từ điển Trung Việt CVDICT, CC BY-SA 4.0','https://github.com/ph0ngp/CVDICT'],['Bảng âm Hán Việt hanviet-pinyin-wordlist, MIT','https://github.com/ph0ngp/hanviet-pinyin-wordlist'],['Danh sách từ HSK, MIT','https://github.com/drkameleon/complete-hsk-vocabulary'],['Nét chữ: Hanzi Writer và Make Me a Hanzi','https://hanziwriter.org'],['Giọng máy: Kokoro v1.1 zh, Apache 2.0','https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh'],['Phông: Alegreya, Ma Shan Zheng, LXGW WenKai, Patrick Hand, OFL','https://github.com/lxgw/LxgwWenKai'],
 ['Đưa tay theo thanh điệu giúp nhớ thanh và nhớ từ (Baills và cộng sự, 2018)','https://consensus.app/papers/details/w:c3a932d5-af07-449b-8b98-8934151d2916/'],['Tự nhớ ra hình chữ hiệu quả hơn đọc lại (Kang, 2010)','https://consensus.app/papers/details/w:88862a1d-893d-495d-8c5d-b34eb8725318/'],['Tự gọi từ ra rồi nghe đáp án hiệu quả hơn nhại theo (Kang và cộng sự, 2013)','https://consensus.app/papers/details/w:d4183d71-f2b4-4bd2-a6f5-a6d0d53755c1/'],['Gắn việc học vào một việc có sẵn trong ngày (Sheeran và cộng sự, 2024)','https://consensus.app/papers/details/w:57e9dd59-a540-44e6-b1e8-0b8284c6ad06/'],['Kể lại cùng một chuyện nhiều lần để nói trôi hơn (Thai và Boers, 2015)','https://consensus.app/papers/details/w:57fd031e-9a55-40bd-afaa-782b91668f48/']];

/* ---------- cất vào máy để học khi mất mạng ---------- */
const CACHE='vtcn-audio-2', canOff=window.top===window&&'serviceWorker'in navigator&&'caches'in window&&/^https?:$/.test(location.protocol);
const off={n:0,all:1,done:false,err:false};
const needFiles=()=>{const g=S.set.gi||'m',P=[...new Set(Object.values(CLIP))].map(k=>k[0]==='h'?k+g:k[0]==='m'?k+S.set.su:k);return[...P.map(k=>`audio3/${k}.json`),...'abcdefghjklmnopqrstwxyz'.split('').map(k=>`audio3/s${k}.json`),...new Set(CH.map(c=>ART(c.bg))),'tra.txt','s1.json']};
// Quyển 1 đủ rồi thì cất luôn tiếng của Quyển 2, để học hết chương 30 ở nơi không có mạng vẫn đi tiếp được
const cat2=async()=>{const c=await caches.open('tt300-audio-1');for(const k of ['p',...CH.map(c=>'l'+c.n)]){const u=`audio/${k}.json`;if(!await c.match(u)){const r=await fetch(u);if(r.ok)await c.put(u,r)}}};
let busy=false;const fetchAll=async()=>{if(busy||!canOff)return;busy=true;off.err=false;
  try{await navigator.serviceWorker.ready;await caches.delete('vtcn-audio-1');const c=await caches.open(CACHE),L=needFiles();off.all=L.length;off.n=0;off.done=false;
    let i=0;const one=async()=>{while(i<L.length){const u=L[i++];if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r)}off.n++;const e=$('.off');if(e&&off.n%6===0)e.outerHTML=offLine()}};
    await Promise.all([one(),one(),one()]);off.done=true;cat2().catch(()=>{})}catch(e){off.err=true}busy=false;const e=$('.off');if(e)e.outerHTML=offLine()};

/* ---------- thao tác ---------- */
const ACT={go,next,check,close:closeSheet,shback:sheetBack,...ACT4,quit:()=>{S.ses&&save();goTo('hom-nay');route()},beat:goBeat,show:()=>cur&&cur.show&&cur.show(),hit:()=>cur.judge(true),miss:()=>cur.judge(false),duet:()=>cur.duet(),rec:record,mine:()=>playMine(cur),spec:()=>cur.spec(),cmp:()=>cur.cmp(),
  inst:()=>openSheet(INSTALL),'i-wake':()=>INTRO.wake(),'i-ask':()=>INTRO.ask(),'i-next':()=>INTRO.next(),'i-go':()=>INTRO.go(),unfilm:()=>{const n=S.film&&location.hash;cur=null;route()},skip:()=>{if(cur&&cur.film){if(!au.paused)quiet();cur.skip&&cur.skip()}},
  'g-next':()=>game(),'g-more':()=>{gm={k:0,ok:0,day:today(),r:gm.r+1};game()},talk:()=>play(TALK.filter(n=>S.me[n]).flatMap(n=>S.me[n].a)),rename,
  wipe:()=>openSheet(`<h2>Đi lại từ chương 1?</h2><p>Toàn bộ chữ, tên và Mệnh bài trong máy này sẽ mất. Không lấy lại được nếu chưa lưu ra tệp.</p><div class="two">${btn('close','Thôi, giữ lại','line')}${btn('wipe2','Xóa hết')}</div>`),wipe2:()=>{const g=S.set;S=fresh();S.set=g;save();closeSheet();goTo('hom-nay');route()}};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(e.target===sheet)return closeSheet();
  if(b=q('[data-say]')){e.stopPropagation();play(b.dataset.say.split(' '),b.dataset.again?.75:1,b.classList.contains('say')?b:null);b.dataset.again=b.dataset.again?'':'1';return}
  if(b=q('[data-slow]')){e.stopPropagation();play(b.dataset.slow.split(' '),.72);return}
  if(b=q('[data-tk]')){const l=b.closest('[data-ln]');return openTok(b.dataset.h,b.dataset.p,b.dataset.tk,l&&!l.closest('#sheet .cau')?l.dataset.ln:null)}
  if(b=q('[data-soi]'))return soiBam(b);
  if(b=q('[data-mine]')){const o=b.closest('.soi');quiet();au.src=o._u;au.playbackRate=1;au.play().catch(()=>{});return}
  if(b=q('[data-mo]')){pop.hidden=true;return senSheet(LN[+b.dataset.mo])}
  if(b=q('[data-cmp]')){const [x,y]=b.dataset.cmp.split('|');return cmpSheet(x,y)}
  if(b=q('[data-kc]'))return khoPick(b.dataset.kc);
  if(b=q('[data-peek]'))return peek(+b.dataset.peek);
  if(b=q('[data-o]'))return cur&&cur.pick&&!b.disabled&&cur.pick(+b.dataset.o);
  if(b=q('[data-tile]')){if(cur.put.length<cur.ans.length)cur.put.push(+b.dataset.tile);return tiles()}
  if(b=q('[data-un]')){cur.put.splice(+b.dataset.un,1);return tiles()}
  if(b=q('[data-w]')){pop.hidden=true;return showWord(b.dataset.w)}
  if(b=q('[data-gi]'))return cur.gi(b.dataset.gi);
  if(b=q('[data-hunt]')){caQ=b.dataset.hunt;return caDraw()}
  if(b=q('[data-tick]')){const k=b.dataset.tick;S.tick[k]?delete S.tick[k]:S.tick[k]=today();save();const o=b.closest('.pr');o.classList.toggle('on',!!S.tick[k]);b.setAttribute('aria-pressed',!!S.tick[k]);if(k.startsWith('pre-')&&S.tick[k]&&preDone())tell('Xong phần chuẩn bị. Vi sư hài lòng, mà chỉ nói một lần thôi.');return}
  if(b=q('[data-seg]')){const [k,v]=b.dataset.seg.split(':');if(k==='ca'){caTab=v;cur=null;quiet();$$('.seg button').forEach(x=>x.classList.toggle('on',x===b));return caDraw()}if(k==='sg'){sgTab=v;$$('.seg button').forEach(x=>x.classList.toggle('on',x===b));return sgDraw()}
    if(location.hash.slice(1)!=='cai-dat'&&cur&&cur.film){cur.m=v;$$('.seg button').forEach(x=>x.classList.toggle('on',x===b));return cur.draw()}
    if(k==='kho'){khoM=v;khoA='';return kho()}
    S.set[k]=k==='fs'||k==='sp'?+v:v;save();theme();$$('button',b.parentNode).forEach(x=>x.classList.toggle('on',x===b));if(k==='gi'||k==='sp'){play(CH[0].ME.x[0].a);k==='gi'&&fetchAll()}if(k==='su'){play(CH[0].A.find(x=>x.s).a);fetchAll()}return}
  if(b=q('[data-a]')){const a=b.dataset.a;if(a==='sub'){b.outerHTML=`<span class="vi">${b.dataset.v}</span>`;return}if(a.startsWith('film:'))return film(+a.slice(5));if(a.startsWith('redo:'))return redo(+a.slice(5));return ACT[a]&&ACT[a]()}
  if(!pop.hidden&&!q('#pop'))pop.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)return closeSheet();if(!sheet.hidden||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(S.ses&&cur&&cur.x){if(e.key==='ArrowLeft')return ACT.back();if(e.key==='?')return ACT.why()}
  if(/^[1-4]$/.test(e.key)){const b=$$('.opt')[e.key-1];b&&b.click()}else if((e.key===' '||e.key==='Enter')&&!e.target.closest('button,a,summary')){const B=$$('#ft .btn'),b=B[B.length-1]||$('.home .btn');if(b){e.preventDefault();b.click()}}});
addEventListener('hashchange',route);addEventListener('popstate',route);
theme();route();
// có bản mới mà đã học dở: nói một lần là có gì khác
if(S.intro&&S.ver!==VER){if((doneN()||S.ses)&&sheet.hidden)openSheet(`<h2>App vừa được làm lại</h2><ul class="moi"><li><b>Giọng nói</b> thu lại hết, rõ và dứt khoát hơn.</li><li><b>Mỗi chữ một hình vẽ tay.</b> Hình tự vẽ ra từng nét, bạn chỉ việc nhìn.</li><li><b>Giảng kĩ</b> và <b>Xem lại</b> nằm ở hai góc dưới, bấm lúc nào cũng được.</li><li><b>Kho chữ</b> trong trang Truyện: đặt hai chữ dễ nhầm cạnh nhau.</li><li><b>Thu giọng</b> một câu, app vẽ nét cao thấp của bạn đè lên nét mẫu.</li></ul><p class="mut">Tiến độ cũ còn nguyên.</p><button class="btn" data-a="close">Vào học</button>`);S.ver=VER;save()}
if(canOff){navigator.serviceWorker.register('sw.js').then(g=>{canh(g);fetchAll()}).catch(()=>{off.err=true});addEventListener('online',fetchAll);navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}
window.__vt={cur:()=>cur,S:()=>S,set:o=>{S=clean(o)||fresh();save();route()},CH,BY,build,due,find,loadTra,duets,LN,notes,play,urls,senSheet,cmpSheet};
}
