const P=window.Phone,KEY='band-notes-v1',el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},fmt=n=>n.toLocaleString('en'),all=s=>document.querySelectorAll(s);
const FACES=[
 ['moonwall','The Moon','Wallpaper','Craters and seas in low sunlight, from real maps of the Moon.','#c7c7cc',['motion']],
 ['jupiterwall','Jupiter','Wallpaper','Storm bands and the Great Red Spot, turning slowly.','#e8a060',['motion']],
 ['saturnwall','Saturn','Wallpaper','A green Saturn, with its shadow falling across the rings.','#b8d08a',['motion']],
 ['blackhole','Black Hole','Wallpaper','Light paths traced around a black hole, with the disk always spinning.','#ff8a3d',['motion']],
 ['earthwall','Earth','Wallpaper','The blue marble, with city lights on the night side.','#5aa8ff',['motion']],
 ['marswall','Mars','Wallpaper','The vast red deserts that keep humanity in awe.','#d98a5a',['motion']],
 ['neptunewall','Neptune','Wallpaper','Deep blue, at the edge of the Solar System.','#4a7dff',['motion']],
 ['sunwall','The Sun','Wallpaper','Our star, glowing with limb light and corona.','#ffb44a',['motion']],
 ['weather','Weather','Signature','A blurred sky that follows the weather, with the temperature front and center.','#64d2ff',['sync']],
 ['liquid','Liquid','Signature','See-through glass numbers over drifting color.','#0a84ff',['accent']],
 ['glass','Frosted','Signature','Time, steps and battery on panels of frosted glass.','#bf5af2',['accent']],
 ['halo','Halo','Signature','A soft ring of light, with a dot that circles once a minute.','#64d2ff',['accent']],
 ['modules','Modules','Signature','Weather, steps and battery on one tidy glass board.','#30d158',['accent','sync']],
 ['math','Math Rush','Apps','Solve sums before the bar runs out. It gets harder as you score.','#30d158',['accent','level']],
 ['pet','Pixel Pet','Apps','A pixel friend that lives on your band. Feed it, play with it, and take it for a walk.','#ff9f0a',['pet']],
 ['horizon','Horizon','Fun','A landscape that moves from sunrise to starlight with your day.','#ffd08a',[]],
 ['blocks','Blocks','Fun','Chunky pixel digits with a color of your choice.','#30d158',['accent']],
 ['photo','Photo','Fun','Your own picture, with the time on top.','#64d2ff',['photo']],
 ['calculator','Calculator','Apps','A full calculator with big round keys, right on your wrist.','#ff9f0a',[]],
 ['world','World Clock','Apps','Your time, and the time in three other cities.','#ff9f0a',['accent','cities']],
 ['breathe','Breathe','Fun','One calm minute. Follow the bloom as it opens and closes.','#64d2ff',['accent']],
 ['words','Words','Fun','The time the way you’d say it, like “twenty to ten”.','#ff6482',['accent']],
 ['minimal','Minimal','Everyday','Just the time and the date.','#0a84ff',['accent']],
 ['bold','Bold','Everyday','Huge numbers you can read at a glance.','#ff9f0a',['accent']],
 ['aurora','Aurora','Everyday','Big numbers filled with a flowing gradient.','#64d2ff',['accent']],
 ['analog','Analog','Everyday','A classic dial with smooth hands and a sweeping accent.','#ff453a',['accent']],
 ['ring','Seconds','Everyday','Sixty dots that light up through each minute.','#30d158',['accent']],
 ['timetable','Timetable','Apps','The class you’re in, how long is left, and what’s next.','#0a84ff',['accent','week']],
 ['countdown','Countdown','Apps','The days until something that matters to you.','#ff375f',['accent','count']],
 ['calendar','Calendar','Apps','The whole month under the time.','#ff453a',['accent']],
 ['activity','Activity','Apps','Your steps and battery under a large clock.','#30d158',['accent']],
 ['moon','Moon','Data','Tonight’s moon phase, worked out on the band.','#ffd60a',['accent']],
 ['year','Year','Data','A dot for every day, filling in as the year goes by.','#bf5af2',['accent']],
 ['terminal','Terminal','Data','Time, steps and power, straight from the command line.','#30d158',['accent']]
].map(([id,name,cat,desc,acc,opts])=>({id,name,cat,desc,acc,opts})),F=id=>FACES.find(f=>f.id===id);
const COLORS=[['#0a84ff','Blue'],['#64d2ff','Cyan'],['#30d158','Green'],['#ffd60a','Yellow'],['#ff9f0a','Orange'],['#ff453a','Red'],['#ff6482','Pink'],['#bf5af2','Purple'],['#ffffff','White']];
const DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
let S={notes:[{title:'Welcome',body:'This is a sample note. Tap it to edit, or make a new one.\n\nChoose a face, then tap Install on band.\n\nOn the band, tap the clock three times quickly to open your notes. Tap the right side for the next page and the left side to go back.'}]};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s?.notes)S=s}catch{}
S.notes=S.notes.map(n=>n.title==='Start here'&&n.body.startsWith('Tap this note to edit it, or make a new one.')?{...n,title:'Welcome',body:'On the band, tap the clock three times quickly to open your notes. Tap the right side for the next page and the left side to go back.'}:n);
S={size:'20',plain:false,theme:'auto',flat:false,incl:true,fav:[],mine:[],...S,o:S.o||{},th:{}};if(!['auto','light','dark'].includes(S.theme))S.theme='auto';
const opt=(id,k,d)=>S.o[id]?.[k]??d,setO=(id,k,v)=>{(S.o[id]??={})[k]=v;soon()};
let timer,cur=-1,face=FACES[0],tab=0,base='root',L,pg=1,photo=null;
function store(){clearTimeout(timer);try{const {th,...s}=S;localStorage.setItem(KEY,JSON.stringify(s));return true}catch{toast('Storage is full, so the last change wasn’t saved');return false}}
const soon=()=>{clearTimeout(timer);timer=setTimeout(store,300)};
// ---- building a face: Lua settings + the parts of band.lua it needs + pictures
const PART={};$('band').textContent.split(/^--@(\w+)\n/m).slice(1).forEach((v,i,a)=>{if(i%2===0)PART[v]=a[i+1]});
const lu=v=>Array.isArray(v)?'{'+v.map(lu).join(',')+'}':typeof v==='string'?q(v):typeof v==='object'?'{'+Object.entries(v).map(([k,x])=>k+'='+lu(x)).join(',')+'}':String(v);
const accent=id=>opt(id,'accent',F(id).acc),used=()=>S.notes.filter(n=>!n.off&&(n.title||n.body)),line=(s,px,z)=>fit(clean(s,S.plain).replace(/\n/g,' ').trim(),z,px);
const SAMPLE='08:00-08:50 Math\n09:00-09:50 English\n10:00-10:50 Physics\n11:10-12:00 History\n12:10-13:00 PE';
const lessons=t=>{const out=[],bad=[];for(const l of t.split('\n')){if(!l.trim())continue;const m=l.match(/^\s*(\d{1,2})[:.](\d\d)\s*[-–]\s*(\d{1,2})[:.](\d\d)\s+(.+)$/),a=m&&+m[1]*60+ +m[2],b=m&&+m[3]*60+ +m[4];if(m&&b>a&&b<=1440&&+m[2]<60&&+m[4]<60)out.push([a,b,line(m[5],225,20)]);else bad.push(l.trim())}return[out.sort((x,y)=>x[0]-y[0]),bad]};
const nextYear=()=>new Date().getFullYear()+1+'-01-01',week=()=>opt('timetable','week',[...Array(5).fill(SAMPLE),'','']);
const CITIES={'London':'Europe/London','Bucharest':'Europe/Bucharest','Madrid':'Europe/Madrid','Paris':'Europe/Paris','Berlin':'Europe/Berlin','Istanbul':'Europe/Istanbul','Dubai':'Asia/Dubai','Delhi':'Asia/Kolkata','Bangkok':'Asia/Bangkok','Beijing':'Asia/Shanghai','Seoul':'Asia/Seoul','Tokyo':'Asia/Tokyo','Sydney':'Australia/Sydney','Los Angeles':'America/Los_Angeles','Chicago':'America/Chicago','New York':'America/New_York','Mexico City':'America/Mexico_City','São Paulo':'America/Sao_Paulo','Cairo':'Africa/Cairo','Cape Town':'Africa/Johannesburg'};
const zone=n=>{const d=new Date(),w=z=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:z,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)/6e4};return w(CITIES[n])-w(undefined)};
function config(id){const c={};if(id==='pet')Object.assign(c,{name:line(opt(id,'name','Pip'),110,20)||'Pip',from:opt(id,'from',22),to:opt(id,'to',7)});
 if(id==='countdown'){const [y,m,d]=opt(id,'date',nextYear()).split('-').map(Number);Object.assign(c,{name:line(opt(id,'name','New Year'),310,24)||'The big day',y,m,d})}
 if(id==='world')c.cities=opt(id,'cities',['London','New York','Tokyo']).map(n=>[n,zone(n)]);
 if(F(id).cat==='Wallpaper')c.frames=opt(id,'motion',true)?FRAMES[id].length:1;
 if(id==='math')c.level=opt(id,'level',1);
 if(id==='timetable')c.week=week().map(t=>lessons(t)[0]);return c}
function make(id,notes){const f=F(id),a=accent(id),c=config(id),im={},gw=ART[id]?.(im,a,c,photo);if(gw){if(gw.off){c.off=gw.off;delete gw.off}c.gw=gw}let s=`local CFG=${lu(c).replace(/\}$/,(Object.keys(c).length?',':'')+`accent=0x${a.slice(1)}}`)}\n`,n=0;
 if(notes&&used().length){L=layout(used(),+S.size,S.plain);n=1;let h=0;for(const x of L.pages.join('\f')+L.size)h=(Math.imul(h,31)+x.charCodeAt(0))>>>0;
  s+=`local IDX={id="${h}",size=${L.size},lh=${L.lh},rows=${L.rows},total=${L.pages.length},fill=0x${mix(a,'#000000',.4).slice(1)},notes=${lu(L.list)}}\nlocal PAGES={\n${L.pages.map(q).join(',\n')}}\n`}
 s+=PART.core+PART[id]+(n?PART.notes:'')+PART.main+(n?PART.unlock:'')+PART.tick;return{lua:s,im}}
// ---- running that same Lua here (fengari + the Band Face Viewer layer), so previews are the real thing
function start(cv,id,{notes=false,off=0,loop=0}={}){const c=cv.getContext('2d',{willReadFrequently:true}),{lua:src,im}=make(id,notes),mem=new Map(),hex=v=>'#'+(v>>>0&0xffffff).toString(16).padStart(6,'0'),get=s=>typeof s==='string'?im[s.split('/').pop().replace(/\.png$/,'')]:undefined,fnt=(s,w)=>`${w} ${s*.97}px UI`,box=(x,y,w,h,r)=>{r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.roundRect(x,y,w,h,r)};
 const H={scriptPath:'/f/',screenW:336,screenH:480,log:(l,m)=>{if(l==='error'||l==='print')(start.errors??=[]).push(id+': '+m)},hasImg:s=>!!get(s),imgW:s=>get(s)?.width??0,imgH:s=>get(s)?.height??0,measure:(s,z,w)=>{c.font=fnt(z,w);return c.measureText(s).width},
  clear(){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,336,480)},rect(x,y,w,h,f,a,r){if(a>0){c.globalAlpha=a;c.fillStyle=hex(f);box(x,y,w,h,r);c.fill();c.globalAlpha=1}},
  text(s,x,y,w,f,z,wt,al,a){c.globalAlpha=a;c.fillStyle=hex(f);c.font=fnt(z,wt);c.textBaseline='top';c.textAlign='left';s.split('\n').forEach((l,i)=>c.fillText(l,x,y+i*z*1.2+z*.16));c.globalAlpha=1},
  img(s,x,y){const m=get(s);if(m)c.drawImage(m,x,y)},clip(x,y,w,h,r){c.save();box(x,y,w,h,r);c.clip()},unclip:()=>c.restore(),mark(){},longpress(){},
  data:n=>({healthStepCount:6240,systemStatusBattery:76,weatherCurrentTemperature:18,weatherTodayTemperatureMax:21,weatherTodayTemperatureMin:12,weatherCurrentWeather:start.sky??0,weatherCurrentHumidity:55,weatherCurrentUVIndex:3,weatherCurrentAirQualityIndex:42})[n],load:p=>mem.get(p),store(p,d){mem.set(p,d)}};
 const {lua,lauxlib,lualib,interop,to_luastring:u}=fengari,S1=lauxlib.luaL_newstate();lualib.luaL_openlibs(S1);lauxlib.luaL_requiref(S1,u('js'),interop.luaopen_js,1);lua.lua_pop(S1,1);window.__band=H;
 if(lauxlib.luaL_loadbuffer(S1,u($('shim').textContent),null,u('=shim'))||lua.lua_pcall(S1,0,0,0))throw Error(lua.lua_tojsstring(S1,-1));
 H.run(`local _d=os.date os.date=function(f,t) return _d(f,(t or os.time())+${Math.round(off)}) end `+src,id);
 const step=()=>{H.tick(performance.now());H.render(false)};step();const t=loop&&setInterval(step,loop);
 return{H,step,stop(){clearInterval(t);try{lua.lua_close(S1)}catch{}}}}
// wallpaper frames load the first time they’re needed
const loads={},ready1=id=>F(id).cat!=='Wallpaper'||FRAMES[id]?Promise.resolve():loads[id]??=load(id).catch(e=>{delete loads[id];throw e}),load=async id=>{await new Promise((r,x)=>{const s=el('script');s.src=`w/${id}.js`;s.onload=r;s.onerror=()=>x(Error('Missing picture'));document.head.append(s)});FRAMES[id]=await Promise.all(WALL[id].map(async b=>{const i=await readPhoto('data:image/png;base64,'+b);return canvas(336,248,c=>c.drawImage(i,0,0))}));delete WALL[id]};
const at=(h,m=9)=>{const n=new Date(),d=new Date(n);d.setHours(h,m,30,0);return(d-n)/1000};
function still(id,w=336){const c=canvas(336,480,()=>{});const r=start(c,id,{off:at(10)}),n=performance.now();r.H.tick(n+1100);r.H.render(false);r.stop();return w===336?c:canvas(w,w*10/7,x=>x.drawImage(c,0,0,w,w*10/7))}
const thumb=id=>S.th[id]||(S.o[id]&&F(id).cat!=='Wallpaper'?S.th[id]=still(id,204).toDataURL('image/png'):`t/${id}.png`);
// ---- glass: a lens-shaped displacement map bends whatever scrolls behind the control
let gn=0;function lens(g){let t,k=g.dataset.k||(g.dataset.k='g'+gn++);const calm=()=>g.style.backdropFilter='';
 const set=()=>{const w=g.offsetWidth,h=g.offsetHeight;if(!w||S.flat)return calm();const r=Math.min(parseFloat(getComputedStyle(g).borderRadius)||h/2,h/2,w/2),b=Math.min(20,h/2.4);
  const map=canvas(w,h,c=>{const im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const cx=Math.max(r,Math.min(w-r,x+.5)),cy=Math.max(r,Math.min(h-r,y+.5)),dx=x+.5-cx,dy=y+.5-cy,d=Math.hypot(dx,dy)||1,edge=Math.max(0,1-(r-d)/b),m=Math.min(1,edge)**2.2;im.data.set([128-127*dx/d*m,128-127*dy/d*m,128,255],(y*w+x)*4)}c.putImageData(im,0,0)}).toDataURL();
  document.getElementById(k)?.remove();$('defs').insertAdjacentHTML('beforeend',`<filter id="${k}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="s"/><feImage href="${map}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="s" in2="m" scale="${b*2.6}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  g.style.backdropFilter=`url(#${k}) saturate(180%)`};
 new ResizeObserver(()=>{calm();clearTimeout(t);t=setTimeout(set,150)}).observe(g);g.relens=set}
all('[data-g]').forEach(lens);
// ---- look
window.theme=()=>{const d=S.theme==='dark'||S.theme==='auto'&&(P?.dark?P.dark():matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.classList.toggle('flat',S.flat);document.documentElement.classList.toggle('dark',d);P?.bars?.(!d)};
window.insets=(t,b,k)=>{const s=document.documentElement.style;document.documentElement.classList.toggle('kb',!!k);s.setProperty('--st',t+'px');s.setProperty('--sb',b+'px')};
{const i=P?.insets?.();if(i)insets(...i.split(',').map(Number))}
let tt;function toast(t,label,fn){const e=$('toast');e.firstElementChild.textContent=t;const b=e.lastElementChild;b.hidden=!fn;b.textContent=label||'';b.onclick=()=>{fn();e.hidden=true};e.hidden=true;e.offsetWidth;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,fn?6000:3000)}
function seg(box,items,val,set){box.textContent='';for(const [v,t]of items){const b=el('button','',t);b.setAttribute('aria-pressed',v===val);b.onclick=()=>{set(v);seg(box,items,v,set)};box.append(b)}}
// ---- store
let hero,live;
function card(f){const b=el('button','card'),s=el('div','sh'),i=el('img');i.src=thumb(f.id);i.alt='';s.append(i);if(S.fav.includes(f.id)){const h=el('i');h.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20S3.8 15.2 3.8 9.400C3.800 6.600 5.800 4.800 8 4.800c1.800 0 3.200 1 4 2.500.8-1.500 2.200-2.500 4-2.500 2.200 0 4.200 1.800 4.200 4.600C20.200 15.200 12 20 12 20z"/></svg>';s.append(h)}b.append(s,el('b','',f.name),el('small','',f.cat));b.onclick=()=>openFace(f.id);return b}
const shelf=(t,l)=>{const s=$('shelves');s.append(el('h2','',t));const r=el('div','row');l.forEach(f=>r.append(card(f)));s.append(r)};
function searchFaces(){const k=$('fq').value.trim().toLowerCase(),s=$('shelves');$('hero').hidden=!!k;if(!k){shelves();return}s.textContent='';const hits=FACES.filter(f=>(f.name+' '+f.cat+' '+f.desc).toLowerCase().includes(k));const g=el('div','grid');hits.forEach(f=>g.append(card(f)));s.append(hits.length?g:el('div','empty','No faces match your search.'))}
function shelves(){if($('fq')&&$('fq').value.trim())return searchFaces();const y=$('t1').firstElementChild,k=y.scrollTop;$('shelves').textContent='';$('hi').src=thumb('pet');for(const [t,c]of[['Super wallpapers','Wallpaper'],['Signature','Signature'],['Apps','Apps'],['Just for fun','Fun'],['For every day','Everyday'],['Time and space','Data']])shelf(t,FACES.filter(f=>f.cat===c));y.scrollTop=k}
function myBand(){const id=S.mine[0]||'pet',f=F(id)||FACES[0],m=$('mine'),l=[...new Set([...S.mine,...S.fav])].map(F).filter(Boolean);$('nn').textContent=f.name;$('ns').textContent=S.mine.length?'The last face you saved. Tap to change it.':'Our favorite to start with. Tap to try it.';m.textContent='';const r=el('div','row');l.forEach(x=>r.append(card(x)));const g=el('button','ghost',l.length?'Add more from the gallery':'Faces you save or favorite appear here');g.onclick=()=>go(1);r.append(g);m.append(r)}
const openFace=async id=>{try{await ready1(id)}catch(e){return toast(e.message)}face=F(id);$('ds').scrollTop=0;if(base==='detail')detail();else location.hash='face'};
$('hero').onclick=()=>openFace('pet');$('fq').oninput=searchFaces;$('now').onclick=()=>openFace(S.mine[0]||'pet');
let when='now';function preview(){live?.stop();live=start($('live'),face.id,{notes:S.incl,loop:100,off:when==='day'?at(12):when==='night'?at(23):0})}
let pt;const refresh=()=>{clearTimeout(pt);pt=setTimeout(()=>{delete S.th[face.id];if(base==='detail')preview()},250)};
{const c=$('live'),p=k=>e=>{const r=c.getBoundingClientRect();live?.H.pointer(k,(e.clientX-r.left)*336/r.width,(e.clientY-r.top)*480/r.height,performance.now());live?.step()};c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);p('down')(e)};c.onpointermove=e=>{if(e.buttons)p('move')(e)};c.onpointerup=c.onpointercancel=p('up')}
const group=(t,...c)=>{const l=el('div','list');l.append(...c);if(t)$('opts').append(el('p','lab',t));$('opts').append(l);return l},cell=(t,...c)=>{const l=el('label','cell');if(t)l.append(el('span',c.length?'':'g',t));l.append(...c);return l};
const input=(type,val,set)=>{const i=el('input');i.type=type;i.value=val;i.oninput=()=>set(i.value);return i},hint=(t,bad)=>{const p=el('p','hint'+(bad?' bad':''),t);$('opts').append(p);return p};
function options(){const o=$('opts'),id=face.id;o.textContent='';
 if(face.opts.includes('pet')){const n=input('text',opt(id,'name','Pip'),v=>{setO(id,'name',v);refresh()});n.maxLength=10;group('Your pet',cell('Name',n));
  const hr=(k,d)=>{const i=input('number',opt(id,k,d),v=>{v=parseInt(v);if(v>=0&&v<24){setO(id,k,v);refresh()}});i.min=0;i.max=23;return i};group('Sleep',cell('Falls asleep at',hr('from',22)),cell('Wakes up at',hr('to',7)));hint('Hours from 0 to 23. It gets hungry and bored over the day, more slowly while it sleeps. Every 500 steps you walk cheer it up. It never dies.');
  const s=el('div','seg g'),w=el('div','cell');w.append(s);seg(s,[['now','Now'],['day','Day'],['night','Night']],when,v=>{when=v;preview()});group('Try it above',w);
  const d=el('div','dots line');dots(d,id);group('Fur color',d)}
 if(face.opts.includes('count')){group('Event',cell('Name',input('text',opt(id,'name','New Year'),v=>{setO(id,'name',v);refresh()})),cell('Date',input('date',opt(id,'date',nextYear()),v=>{if(/^\d{4}-\d\d-\d\d$/.test(v)){setO(id,'date',v);refresh()}})))}
 if(face.opts.includes('week')){let day=(new Date().getDay()+6)%7;const s=el('div','seg g'),c=el('div','cell'),a=el('textarea','tt');a.setAttribute('aria-label','Lessons');c.append(s);group('Your week',c,a);const h=hint('');const say=()=>{const bad=lessons(a.value)[1];h.className='hint'+(bad.length?' bad':'');h.textContent=bad.length?`Can’t read “${bad[0].slice(0,30)}”. Write it like 08:00-08:50 Math.`:'One lesson per line, like 08:00-08:50 Math.'};
  const load=v=>{day=v;a.value=week()[v];say()};seg(s,DAY.map((d,i)=>[i,d]),day,load);load(day);s.style.fontSize='13px';s.querySelectorAll('button').forEach(b=>b.style.fontSize='13px');a.oninput=()=>{const w=[...week()];w[day]=a.value;setO(id,'week',w);say();refresh()}}
 if(face.opts.includes('cities')){const v=opt(id,'cities',['London','New York','Tokyo']);group('Cities',...[0,1,2].map(i=>{const s=el('select');for(const n in CITIES){const o=el('option','',n);o.selected=n===v[i];s.append(o)}s.onchange=()=>{const w=[...v];w[i]=v[i]=s.value;setO(id,'cities',w);refresh()};return cell('City '+(i+1),s)}));hint('If the clocks change for summer or winter time, install this face again.')}
 if(face.opts.includes('level')){const s=el('div','seg g'),w=el('div','cell');w.append(s);seg(s,[[1,'Easy'],[2,'Medium'],[4,'Hard']],opt(id,'level',1),v=>{setO(id,'level',v);refresh()});group('Difficulty',w)}
 if(face.opts.includes('sync')){if(id==='weather'){const s=el('div','seg g'),w=el('div','cell');w.append(s);seg(s,[[0,'Clear'],[1,'Cloudy'],[7,'Rain'],[14,'Snow']],start.sky??0,v=>{start.sky=v;preview()});group('Try it above',w)}hint('The preview uses sample values. On the band, weather comes from Mi Fitness, so keep its weather sync turned on.')}
 if(face.opts.includes('photo')){const b=el('button','cell blue',photo?'Choose another photo':'Choose a photo');b.onclick=()=>pick('image/*',usePhoto);group('Picture',b);hint('The photo stays on your phone and band.')}
 if(face.opts.includes('motion')){const m=el('input','sw');m.type='checkbox';m.checked=opt(id,'motion',true);m.onchange=()=>{setO(id,'motion',m.checked);refresh()};group('Wallpaper',cell('Motion',m));hint('Motion uses more battery and makes a bigger file. Turn it off if the band feels slow or the face won’t install.')}
 if(face.opts.includes('accent')){const d=el('div','dots line');dots(d,id);group('Color',d)}
 const w=el('input','sw');w.type='checkbox';w.checked=S.incl;w.disabled=!used().length;w.onchange=()=>{S.incl=w.checked;soon();refresh()};const c=cell('',w),g=el('span','g','Include my notes');g.append(el('small','',used().length?`${used().length} selected in Notes`:'No notes selected'));c.prepend(g);group('Notes',c);hint(['pet','math','calculator','breathe'].includes(id)?'On the band, tap near the top of the screen three times quickly to open them.':'On the band, tap the clock three times quickly to open them.')}
function dots(d,id){d.textContent='';for(const [c,n]of COLORS){const b=el('button');b.style.background=c;b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',accent(id)===c);b.onclick=()=>{setO(id,'accent',c);dots(d,id);glow();refresh()};d.append(b)}}
const glow=()=>$('detail').style.setProperty('--glow',accent(face.id));
function detail(){$('dn').textContent=face.name;$('dd').textContent=face.desc;glow();heart();options();when='now';preview();const m=$('more');m.textContent='';FACES.filter(f=>f.cat===face.cat&&f!==face).slice(0,8).forEach(f=>m.append(card(f)));m.scrollLeft=0}
const heart=()=>{const on=S.fav.includes(face.id),b=$('fav');b.style.color=on?'var(--red)':'';b.firstElementChild.style.fill=on?'currentColor':'';b.setAttribute('aria-pressed',on)};
$('fav').onclick=()=>{S.fav=S.fav.includes(face.id)?S.fav.filter(x=>x!==face.id):[face.id,...S.fav];soon();heart()};
function readPhoto(u){return new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u})}
async function usePhoto(f){const u=URL.createObjectURL(f);try{const i=await readPhoto(u),k=Math.min(1,960/Math.max(i.width,i.height)),c=canvas(Math.round(i.width*k),Math.round(i.height*k),x=>x.drawImage(i,0,0,i.width*k,i.height*k)),d=c.toDataURL('image/jpeg',.85);photo=await readPhoto(d);(S.o.photo??={}).set=1;soon();try{localStorage.setItem('band-photo',d)}catch{toast('Photo is used now, but couldn’t be kept')}options();refresh()}catch{toast('That picture can’t be opened')}finally{URL.revokeObjectURL(u)}}
// ---- install
const bytes=async c=>new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/png'))).arrayBuffer()),b64=async b=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const wrapZip=(bin,name)=>{const n=new Uint8Array();return zip([['preview/',n],['resources/',n],['resources/manifest.xml',enc(`<?xml version="1.0" encoding="utf-8"?>\n<watchface name="${name}"/>\n`)],['uidmap.map',n],['face.bin',bin]])};
async function build(id,notes){await ready1(id);const {lua,im}=make(id,notes),files=[['lua/main.lua',enc(lua)]];for(const k in im)files.push([`lua/${k}.png`,await bytes(im[k])]);const pv=still(id).getContext('2d').getImageData(0,0,336,480).data;
 let h=0;for(const [n,b]of files){for(let i=0;i<b.length;i+=3)h=(Math.imul(h,31)+b[i])>>>0;h=(h+n.length)>>>0}return pack(files,String(167300000+h%600000),F(id).name,rle(pv,336,480))}
async function deliver(bin,name,id){let err='';try{err=P.save('band-face.zip','application/zip',await b64(wrapZip(bin,name)))}catch(e){err=String(e)}
 $('dt').textContent=err?'Couldn’t save the face':`${name} is ready`;$('dm').textContent=err||(bin.length>5e5?`It’s ${fmt(Math.round(bin.length/1024))} KB, which is large. If it won’t install, ${id&&F(id).cat==='Wallpaper'?'turn off Motion':'include fewer notes'}.`:'Mi Fitness sends it to your band.');$('dm').className=err?'err':'';$('steps').hidden=!!err;if(!err&&id){S.mine=[id,...S.mine.filter(x=>x!==id)].slice(0,12);store()}location.hash='done'}
$('get').onclick=async()=>{const b=$('get');b.disabled=true;b.textContent='Preparing…';await new Promise(r=>setTimeout(r,30));try{await deliver(await build(face.id,S.incl),face.name,face.id)}catch(e){toast('Something went wrong: '+e.message)}b.disabled=false;b.textContent='Install on band'};
$('up').onclick=()=>{if(!P.uploader()){$('dm').className='err';$('dm').textContent='The uploader couldn’t be opened directly. Open Mi Fitness and look for “Local watchface uploader”.'}};
$('mi').onclick=()=>{if(!P.openMiFitness()){$('dm').className='err';$('dm').textContent='Couldn’t open Mi Fitness. Open it from your home screen.'}};
$('c-mi').onclick=()=>{if(!P?.openMiFitness())toast('Couldn’t open Mi Fitness')};
$('c-file').onclick=()=>pick('*/*',async f=>{const u=new Uint8Array(await f.arrayBuffer()),d=new DataView(u.buffer);if(u.length<300||d.getUint32(0,true)!==0x1234a55a)return toast('That isn’t a .face file');const p=d.getUint32(32,true),w=p+8<u.length?d.getUint16(p+4,true):0,h=p+8<u.length?d.getUint16(p+6,true):0;
 if(w!==336||h!==480)return toast('That face isn’t made for Band 9 Pro');const n=new TextDecoder().decode(u.subarray(0x68,0xa8)).replace(/\0.*$/s,'').replace(/[^\w .+-]/g,'').trim()||'Watch face';deliver(u,n)});
$('c-web').onclick=()=>P?.web?.();
// ---- notes
function notes(){const l=$('notes'),k=$('q').value.trim().toLowerCase();l.textContent='';$('q').hidden=S.notes.length<4&&!k;const g=el('div','list');let n=0;
 S.notes.forEach((x,i)=>{if(k&&!(x.title+' '+x.body).toLowerCase().includes(k))return;n++;const c=el('div','cell'),b=el('button','g'),w=el('input','sw');b.style.textAlign='left';if(x.off)b.style.opacity=.5;w.type='checkbox';w.checked=!x.off;w.setAttribute('aria-label','Put on band: '+(x.title||'Untitled'));w.onchange=()=>{x.off=!w.checked;store();notes()};b.append(el('b','',x.title.trim()||'Untitled'),el('small','',x.body.trim().slice(0,90).replace(/\s+/g,' ')||'Empty'));b.onclick=()=>openNote(i);c.append(b,w);g.append(c)});
 l.append(n?g:el('div','empty',k?'No results':'No notes yet'));const u=used(),p=u.length?layout(u,+S.size,S.plain).pages:[];$('stats').textContent=S.notes.length?`${u.length} of ${S.notes.length} go on the band, ${fmt(p.length)} ${p.length===1?'page':'pages'}, ${fmt(Math.ceil(p.reduce((a,t)=>a+enc(t).length,0)/1024))} KB`:''}
const count=()=>{const n=S.notes[cur];if(n)$('count').textContent=`${fmt(n.body.length)} characters`};
function openNote(i){cur=i;const n=S.notes[i];$('title').value=n.title;$('body').value=n.body;$('body').scrollTop=0;count();$('toast').hidden=true;location.hash='edit'}
const addNote=(title,body)=>{S.notes.unshift({title,body});store();openNote(0)};
$('q').oninput=notes;$('act').onclick=()=>{$('q').value='';addNote('','');setTimeout(()=>$('title').focus(),450)};
$('title').oninput=e=>{S.notes[cur].title=e.target.value;soon()};$('body').oninput=e=>{S.notes[cur].body=e.target.value;count();soon()};
$('del').onclick=()=>{const i=cur,[n]=S.notes.splice(i,1);cur=-1;store();history.back();if(n.title||n.body)toast('Note deleted','Undo',()=>{S.notes.splice(i,0,n);store();notes()})};
const text=async f=>{const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{return new TextDecoder('windows-1250').decode(b)}};
$('imp').onclick=()=>pick('text/*',async f=>addNote(f.name.replace(/\.\w+$/,''),await text(f)));
let got;function pick(type,fn){got=fn;$('file').accept=type;$('file').value='';$('file').click()}$('file').onchange=e=>{const f=e.target.files[0];if(f)got(f)};
function page(){const [,a,c]=L.list[0];pg=Math.max(1,Math.min(c,pg));const x=$('cv').getContext('2d'),A=accent(face.id),t=(s,z,X,Y,f,al)=>{x.font=`400 ${z*.97}px UI`;x.fillStyle=f;x.textBaseline='top';x.textAlign=al||'left';x.fillText(s,X,Y+z*.16,al?90:308)};x.fillStyle='#000';x.fillRect(0,0,336,480);t(L.list[0][0],18,22,14,A);L.pages[pg-1].split('\n').forEach((s,i)=>t(s,L.size,14,46+i*L.lh,'#fff'));[[14,'Notes'],[119,pg+'/'+c],[224,'Close']].forEach(([X,s])=>{x.fillStyle='#1c1c1e';x.beginPath();x.roundRect(X,426,98,46,23);x.fill();t(s,20,X+49,437,'#fff','center')});$('pos').textContent=`${pg} of ${c}`;$('pb').disabled=pg<2;$('pn').disabled=pg>=c}
$('prev').onclick=()=>{document.activeElement?.blur();L=layout([S.notes[cur]],+S.size,S.plain);pg=1;page();location.hash='look'};$('pb').onclick=()=>{pg--;page()};$('pn').onclick=()=>{pg++;page()};
// ---- settings
seg($('size'),[['20','Small'],['24','Medium'],['30','Large']],S.size,v=>{S.size=v;store()});seg($('theme'),[['auto','Automatic'],['light','Light'],['dark','Dark']],S.theme,v=>{S.theme=v;store();theme()});
$('plain').checked=S.plain;$('plain').onchange=e=>{S.plain=e.target.checked;store()};$('flat').checked=S.flat;$('flat').onchange=e=>{S.flat=e.target.checked;store();theme();all('[data-g]').forEach(g=>g.relens())};
$('exp').onclick=async()=>{store();const e=P.save('band-studio-backup.json','application/json',await b64(new Blob([JSON.stringify({notes:S.notes,o:S.o,fav:S.fav})])));toast(e?'Couldn’t save the backup':'Backup saved to Downloads')};
$('res').onclick=()=>pick('*/*',async f=>{try{const d=JSON.parse(await text(f));if(!Array.isArray(d.notes))throw 0;const have=new Set(S.notes.map(n=>n.title+'\n'+n.body)),add=d.notes.filter(n=>typeof n.title==='string'&&typeof n.body==='string'&&!have.has(n.title+'\n'+n.body)).map(n=>({title:n.title,body:n.body,off:!!n.off}));S.notes.push(...add);if(d.o&&typeof d.o==='object')S.o={...d.o,...S.o};store();shelves();myBand();toast(add.length===1?'1 note restored':`${add.length} notes restored`)}catch{toast('That isn’t a Band Studio backup')}});
$('about').onclick=()=>{$('lic').textContent=$('lict').textContent;location.hash='lic'};
let subp='read';for(const k of['read','look','backup','about'])$('c-'+k).onclick=()=>{subp=k;$('sh').textContent={read:'Notes on Band',look:'Appearance',backup:'Backup',about:'About'}[k];all('[data-s]').forEach(e=>e.hidden=e.dataset.s!==k);$('sub').querySelector('.scroll').scrollTop=0;location.hash='sub'};
// ---- navigation
const pager=$('pager');
function mark(t){if(t===tab)return;tab=t;all('#tabs button').forEach((b,i)=>b.setAttribute('aria-current',i===t?'page':'false'));heroRun()}
const go=(t,jump)=>pager.scrollTo({left:t*pager.clientWidth,behavior:jump?'instant':'smooth'});
pager.addEventListener('scroll',()=>{const x=pager.scrollLeft/(pager.clientWidth||1);$('blob').style.transform=`translateX(${x*104}px)`;mark(Math.round(x))},{passive:true});
let pw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==pw){pw=innerWidth;go(tab,true)}});
function heroRun(){const on=tab===0&&base==='root'&&!document.hidden,id=S.mine[0]||'pet';if(hero&&(!on||hero.id!==id)){hero.stop();hero=null}if(on&&!hero&&F(id).cat==='Wallpaper'&&!FRAMES[id]){ready1(id).then(heroRun,()=>{});return}if(on&&!hero){hero=start($('hc'),id,{loop:250});hero.id=id}}
function route(){const h=location.hash.slice(1),was=base;if(h==='face')base='detail';else if(h==='edit'||h==='look')base=S.notes[cur]?'edit':'root';else if(h==='sub'||h==='lic')base='sub';else if(h!=='done')base='root';
 $('detail').classList.toggle('on',base==='detail');$('edit').classList.toggle('on',base==='edit');$('sub').classList.toggle('on',base==='sub');$('root').classList.toggle('back',base!=='root');$('look').hidden=h!=='look';$('done').hidden=h!=='done';$('licv').hidden=h!=='lic';
 if(base==='detail'&&was!=='detail')detail();if(base!=='detail'&&live){live.stop();live=null}if(base==='root'&&was!=='root'){store();notes();shelves();myBand()}heroRun()}
all('#tabs button').forEach(b=>b.onclick=()=>{const t=+b.dataset.t;if(t===tab)$('t'+t).firstElementChild.scrollTo({top:0,behavior:'smooth'});else go(t)});all('[data-back]').forEach(b=>b.onclick=()=>history.back());all('.veil').forEach(v=>v.onclick=e=>{if(e.target===v)history.back()});
addEventListener('pointerdown',e=>{if(e.target.closest?.('button,.sw,select'))P?.haptic?.()},{passive:true});
addEventListener('hashchange',route);document.addEventListener('visibilitychange',()=>{if(document.hidden)store();heroRun()});
window.takeShared=()=>{const t=P?.shared();if(t){go(2,true);addNote(t.trim().split('\n')[0].slice(0,40),t)}};
window.studio={FACES,ready1,build,still,start,make};
(async()=>{if(location.hash)history.replaceState(null,'',location.pathname);theme();await Promise.all(['300 20px UI','400 20px UI','600 20px UI','700 20px UI'].map(f=>document.fonts.load(f,f[0]==='3'?'0':'Aș0'))).catch(()=>{});try{const p=localStorage.getItem('band-photo');if(p)photo=await readPhoto(p)}catch{}tab=-1;mark(0);notes();shelves();myBand();takeShared();window.ready=1})();
