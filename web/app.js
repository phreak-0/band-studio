const P=window.Phone,KEY='band-notes-v1',el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},fmt=n=>n.toLocaleString('en'),all=s=>document.querySelectorAll(s);
const FACES=[
 ['moonwall','The Moon','Wallpaper','Craters and seas in low sunlight, from real maps of the Moon.','#c7c7cc',['top','motion']],
 ['jupiterwall','Jupiter','Wallpaper','Storm bands and the Great Red Spot, turning slowly.','#e8a060',['top','motion']],
 ['saturnwall','Saturn','Wallpaper','A green Saturn, turning slowly behind its rings as the clouds drift by.','#b8d08a',['top','motion']],
 ['blackhole','Black Hole','Wallpaper','Light paths traced around a black hole, with hot spots always circling it.','#ff8a3d',['top','motion']],
 ['earthwall','Earth','Wallpaper','The blue marble, with city lights on the night side.','#5aa8ff',['top','motion']],
 ['marswall','Mars','Wallpaper','The vast red deserts that keep humanity in awe.','#d98a5a',['top','motion']],
 ['peakswall','Snowy Peaks','Wallpaper','A Himalayan summit at last light, built from real elevation data.','#e8a48a',['top','motion']],
 ['geowall','Geometry','Wallpaper','Solid shapes on a table that gently turns.','#f0a030',['top','motion']],
 ['neptunewall','Neptune','Wallpaper','Deep blue, at the edge of the Solar System.','#4a7dff',['top','motion']],
 ['sunwall','The Sun','Wallpaper','Our star, glowing with limb light and corona.','#ffb44a',['top','motion']],
 ['cat','Lazy Cat','Popular','A cat that swishes its tail, naps at night and purrs when you tap it.','#f2994a',['accent']],
 ['phosphor','Phosphor','Popular','A glowing green computer screen with a running heartbeat line.','#4dff88',['accent','goal','sync']],
 ['neon','Neon Sign','Popular','Glass neon tubes on a dark brick wall.','#ff4d8d',['accent']],
 ['carbon','Carbon','Popular','A sport dial on woven carbon fiber, with steps and battery.','#ff3b30',['accent','goal']],
 ['heritage','Heritage','Popular','A dress watch: ivory dial, Roman numerals, blue hands.','#1d3a66',[]],
 ['hexhud','Hex HUD','Popular','A sci-fi cockpit with tall numbers and live readouts.','#ff7a1a',['accent']],
 ['mission','Mission','Popular','Segment numbers and six stats, like a serious sport watch.','#ffb000',['accent','sync']],
 ['quad','Quick Grid','Popular','Steps, pulse, temperature and battery in four bold tiles.','#ff6a3d',['sync']],
 ['ridge','Summit Line','Popular','A real mountain in a few white lines, with a sun that moves through the day.','#ffb44a',['accent']],
 ['tictac','Tic Tac Toe','Popular','Beat the band. It makes a mistake now and then.','#30d158',['accent']],
 ['daily','Daily','Xiaomi','Big time over three tanks: steps, battery and how much of the day is gone.','#ff9f0a',['goal']],
 ['pastel','Pastel','Pixel','Chunky stacked numbers in soft tones of one color.','#a8c7fa',['accent']],
 ['cookie','Cookie','Pixel','A soft scalloped dial with chunky hands and a dot for the seconds.','#a8c7fa',['accent']],
 ['dots','Dot Matrix','Retro','Everything in dots, black and white with a touch of red.','#ff3b30',[]],
 ['flip','Flip Clock','Retro','The airport board on your wrist.','#ff9f0a',['accent']],
 ['orbits','Orbits','Retro','Three rings for steps, battery and the hour.','#ff375f',['goal']],
 ['lcd','Retro LCD','Retro','An eighties digital watch, faint segments included.','#ff9f0a',['accent']],
 ['nixie','Nixie','Retro','Glowing wire numbers inside glass tubes.','#ff8a34',[]],
 ['field','Field','Retro','A military field dial with a 24-hour inner ring.','#ff6b35',['accent']],
 ['weather','Weather','Apple','Real skies that follow your forecast: sun, stars, rain on glass, snow and lightning.','#64d2ff',['sync','goal','motion']],
 ['liquid','Liquid Glass','Apple','Clear glass numbers that bend the picture behind them.','#e8c48c',['scene','look']],
 ['glass','Frosted','Apple','Time, steps and battery on panes of frosted glass.','#e8c48c',['scene']],
 ['console','Console','Apple','Weather, battery, steps and heart rate around a big clock.','#64d2ff',['goal','sync']],
 ['instrument','Instrument','Apple','A dial with eight live readouts.','#ff9f0a',['accent','goal','sync']],
 ['rings','Rings','Apple','Three solid rings for steps, battery and the day.','#fa114f',['goal']],
 ['perimeter','Perimeter','Apple','A dial that follows the edge of the screen.','#ff9f0a',['accent']],
 ['numerals','Numerals','Apple','Soft, heavy numbers from edge to edge.','#ff9f0a',['accent']],
 ['halo','Halo','Retro','A soft ring of light, with a dot that circles once a minute.','#64d2ff',['accent']],
 ['modules','Modules','Retro','Weather, steps and battery on one tidy glass board.','#30d158',['accent','sync']],
 ['notepad','Notes','Apps','Your notes on your wrist. Write them here, then read them on the band.','#ffd60a',['notes','accent']],
 ['flapper','Sky Flap','Apps','Tap to keep the little bird between the towers. It speeds up as you score.','#ff9f43',['accent']],
 ['hopper','Moon Hop','Apps','Bounce from pad to pad, as high as you can. Press left or right to steer.','#5ddc8f',['accent']],
 ['muncher','Maze Munch','Apps','Eat every dot and stay away from the bugs. A big dot lets you chase them.','#4f7dff',['accent']],
 ['math','Math Rush','Apps','Solve sums before the bar runs out. It gets harder as you score.','#30d158',['accent','level']],
 ['pet','Pixel Pet','Apps','A pixel friend that lives on your band. Feed it, play with it, and take it for a walk.','#ff9f0a',['pet']],
 ['horizon','Horizon','Xiaomi','A landscape that moves from sunrise to starlight with your day.','#ffd08a',[]],
 ['blocks','Blocks','Xiaomi','Chunky pixel digits with a color of your choice.','#30d158',['accent']],
 ['photo','Photo','Retro','Your own picture, with the time on top.','#64d2ff',['photo']],
 ['calculator','Calculator','Apps','A full calculator with big round keys, right on your wrist.','#ff9f0a',[]],
 ['world','World Clock','Apps','Your time, and the time in three other cities.','#ff9f0a',['accent','cities']],
 ['breathe','Breathe','Apps','One calm minute. Follow the bloom as it opens and closes.','#64d2ff',['accent']],
 ['words','Words','Pixel','The time the way you’d say it, like “twenty to ten”.','#ff6482',['accent']],
 ['minimal','Minimal','Pixel','Just the time and the date.','#0a84ff',['accent']],
 ['bold','Bold','Retro','Huge numbers you can read at a glance.','#ff9f0a',['accent']],
 ['aurora','Aurora','Retro','Big numbers filled with a flowing gradient.','#64d2ff',['accent']],
 ['analog','Analog','Retro','A classic dial with smooth hands and a sweeping accent.','#ff453a',['accent']],
 ['ring','Seconds','Xiaomi','Sixty dots that light up through each minute.','#30d158',['accent']],
 ['timetable','Timetable','Apps','The class you’re in, how long is left, and what’s next.','#0a84ff',['accent','week']],
 ['countdown','Countdown','Apps','The days until something that matters to you.','#ff375f',['accent','count']],
 ['calendar','Calendar','Apps','The whole month under the time.','#ff453a',['accent']],
 ['activity','Activity','Xiaomi','Your steps and battery under a large clock.','#30d158',['accent']],
 ['moon','Moon','Retro','Tonight’s moon phase, worked out on the band.','#ffd60a',['accent']],
 ['year','Year','Retro','A dot for every day, filling in as the year goes by.','#bf5af2',['accent']],
 ['terminal','Terminal','Retro','Time, steps and power, straight from the command line.','#30d158',['accent']]
].map(([id,name,cat,desc,acc,opts])=>({id,name,cat,desc,acc,opts})),EXT=[["bonsai","Bonsai","A sakura bonsai that blossoms as you walk: twelve growth stages tied to your step goal.","167277276"],["aurora","Aurora","Northern lights over a snowy range and a mirror lake, with sunrise and sunset times.","167203029"],["koi","Koi","Two koi swim through a night pond between lily pads and a lotus.","167263396"],["fuji","Fuji","Mount Fuji and a red sun, in the style of a woodblock print.","167222385"],["abyss","Abyss","Jellyfish drift through the deep sea under shafts of light.","167224736"],["lighthouse","Lighthouse","A lighthouse sweeps its beam across a moonlit sea.","167263460"],["cabin","Cabin","A snowed-in cabin in a pine forest on a starry night.","167219731"],["firefly","Firefly","Fireflies glow in a misty forest clearing.","167221981"],["dunes","Dunes","Desert dunes and a lone caravan under a warm dusk sky.","167250620"],["sunset","Sunset","A synthwave sun setting over purple hills.","167274187"],["candle","Candle","A single candle in a dark room. Its height is your battery level.","167264468"],["rain","Rain","Soft city bokeh through a rainy night.","167260658"],["window","Window","A window onto green hills, with the weather on the sill.","167203752"],["saturn","Saturn","Saturn and its rings hanging in a quiet starfield.","167267409"],["luna","Luna","Today\u0027s moon phase, how much of it is lit, and the days until full moon.","167201265"],["vinyl","Vinyl","A record on a turntable with the time on its label.","167238448"],["cassette","Cassette","A tape deck with an LED clock, a cassette and two VU meters.","167281576"],["tape","Tape","A mixtape with your steps written on the label.","167279157"],["stained-glass","Stained Glass","The time set in a stained-glass cathedral window.","167265562"],["pcb","PCB","Gold traces and chips on a green circuit board.","167267822"],["lava","Lava","A lava lamp with your stats on either side.","167240993"],["papercut","Papercut","Layered paper-cut hills at sunset, with the time cut out of the sky.","167203066"],["marquee","Marquee","Bulb-lit cinema digits over a changeable letter board.","167224806"],["neon-script","Neon Script","Neon script and tubes glowing on a brick wall.","167204224"],["nixie-tubes","Nixie Tubes","Four tall nixie tubes on a brass stand.","167258721"],["odometer","Odometer","Rolling odometer drums for the time and your steps.","167248911"],["dashboard","Dashboard","A flip clock and step odometer between two car gauges.","167211015"],["blueprint","Blueprint","The time drafted as a technical drawing, with a title block for your stats.","167232516"],["contour","Contour","A topographic map with the time carved into the terrain.","167223068"],["chalk","Chalk","Hand-drawn chalk on a slate board in a wooden frame.","167227415"],["letterpress","Letterpress","Red wood type locked in an iron chase, printed on paper.","167233888"],["receipt","Receipt","Your day printed as a till receipt, barcode included.","167235871"],["stitch","Stitch","Cross-stitch on an embroidery hoop.","167286723"],["bauhaus","Bauhaus","A Bauhaus poster: huge geometric numerals over a red circle and a blue square.","167289559"],["calendar","Calendar","A tear-off desk calendar with the day in big serif type.","167243317"],["flap","Flap","Flip-board tiles for the date, the time and your stats.","167272164"],["scope","Scope","An oscilloscope tracing your pulse, with battery and step-goal knobs.","167269682"],["pocket","Pocket","The pixel LCD of an old handheld console.","167201966"],["hud","HUD","A fighter-jet head-up display in green phosphor.","167252911"],["cockpit","Cockpit","Four racing gauges for heart rate, steps, battery and calories.","167284965"],["monolith","Monolith","Giant two-tone digits and nothing in the way.","167263190"],["nebula","Nebula","Thin glowing digits over a purple nebula.","167282477"],["cyber","Cyber","Glitchy cyberpunk digits in neon frames.","167254520"],["bento","Bento","Bento-box tiles for the date, weather, steps, heart rate and battery.","167247038"],["silk","Silk","Flowing silk ribbons under elegant thin type.","167256936"],["zen","Zen","An enso brush circle with the date in kanji.","167269723"],["porcelain","Porcelain","A light porcelain face with serif time and three dials.","167232246"],["metro","Metro","A transit line with a stop for each of your stats.","167212391"],["ignite","Ignite","A fiery gradient clock over three progress rings.","167217295"],["chrono","Chrono","A navy dress watch with rose-gold hands and a steps sub-dial.","167275292"],["tank","Tank","An art deco tank watch with blued hands, a date window and a power reserve.","167220401"],["redline","Redline","A racing-game tachometer with your heart rate as RPM.","167266414"],["insert-coin","Insert Coin","An arcade high-score table for your stats.","167203283"],["matchday","Matchday","A football scoreboard over the pitch.","167242880"],["runner","Runner","Bold sporty type with your steps front and centre.","167237655"],["pulse","Pulse","A big heart-rate card with an ECG line and health bars.","167252231"],["monitor","Monitor","Heart and SpO2 traces like a patient monitor, plus stress and steps.","167224692"],["activity","Activity","Activity rings for steps, calories and stand, with heart rate in the middle.","167221498"],["stride","Stride","Running and walking: steps, distance, active time, live pace, and walk sessions you can pause.","167244326"]];
// ready-made faces by Hassan Shakil (MIT), sent to the band exactly as he built them; they are made for the 9 Pro's screen
for(const[id,name,desc,no]of EXT)FACES.push({id:'h-'+id,name,cat:'Hassan',desc,acc:'#ffffff',opts:[],ext:id,no});
const MY=id=>id.startsWith('my-'),KIND=id=>MY(id)?'custom':id;
const SHOWN=()=>FACES.filter(f=>f.file?!dev.zepp&&f.w===dev.w&&f.h===dev.h:!(dev.old&&PLAY.includes(f.id))&&(!f.ext||dev.id==='band9pro')),F=id=>FACES.find(f=>f.id===id);
const SHELF=[['Made by me','Mine','My own face'],['Favorites','Fav','Favorite'],['Super wallpapers','Wallpaper','Super wallpaper'],['By Hassan Shakil','Hassan','By Hassan Shakil'],['Popular','Popular','Popular'],['Apple style','Apple','Apple style'],['Xiaomi style','Xiaomi','Xiaomi style'],['Pixel style','Pixel','Pixel style'],['Apps and games','Apps','App'],['Retro and more','Retro','Face']],catName=c=>SHELF.find(x=>x[1]===c)[2];
const COLORS=[['#0a84ff','Blue'],['#64d2ff','Cyan'],['#30d158','Green'],['#ffd60a','Yellow'],['#ff9f0a','Orange'],['#ff453a','Red'],['#ff6482','Pink'],['#bf5af2','Purple'],['#ffffff','White']];
const DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
let S={notes:[{title:'Welcome',body:'This is a sample note. Tap it to edit, or make a new one.\n\nTap Install on band when you’re done.\n\nOn the band, tap a note to read it. Tap the right side for the next page and the left side to go back.'}]};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s?.notes)S=s}catch{}
S.notes=S.notes.map(n=>n.title==='Start here'&&n.body.startsWith('Tap this note to edit it, or make a new one.')?{...n,title:'Welcome',body:'On the band, tap the clock three times quickly to open your notes. Tap the right side for the next page and the left side to go back.'}:n);
S.notes=S.notes.map(n=>n.title==='Welcome'&&n.body.includes('three times')?{...n,body:'This is a sample note. Tap it to edit, or make a new one.\n\nOn the band, tap a note to read it. Tap the right side for the next page and the left side to go back.'}:n);
S={size:'20',plain:false,theme:'auto',flat:false,incl:true,fav:[],mine:[],...S,o:S.o||{},th:{}};if(!['auto','light','dark'].includes(S.theme))S.theme='auto';
const opt=(id,k,d)=>S.o[id]?.[k]??d,setO=(id,k,v)=>{(S.o[id]??={})[k]=v;soon()};
let timer,cur=-1,face=FACES[0],tab=0,base='root',L,pg=1,photo=null;
function store(){clearTimeout(timer);try{const {th,...s}=S;localStorage.setItem(KEY,JSON.stringify(s));return true}catch{toast('Storage is full, so the last change wasn’t saved');return false}}
const soon=()=>{clearTimeout(timer);timer=setTimeout(store,300)};
// ---- the bands: id, name, screen, corner radius
const ZWATCH=[["band7","Amazfit Band 7",194,368,25,[252,253,254]],["miband7","Smart Band 7",192,490,90,[260,261,262,263,264,265,266]],["active","Amazfit Active",390,450,86,[8323328]],["activeedge","Amazfit Active Edge",360,360,180,[8388864,8388865]],["active2","Amazfit Active 2",466,466,233,[]],["active2sq","Amazfit Active 2 Square",390,450,86,[]],["activemax","Amazfit Active Max",480,480,240,[]],["active3","Amazfit Active 3 Premium",466,466,233,[]],["balance","Amazfit Balance",480,480,240,[8519936,8519937,8519939]],["balance2","Amazfit Balance 2",480,480,240,[9568512,9568513,9568515]],["bip5","Amazfit Bip 5",320,380,69,[8454400,8454401]],["bip5u","Amazfit Bip 5 Unity",320,380,69,[8782081,8782088,8782089]],["bip6","Amazfit Bip 6",390,450,86,[]],["bipmax","Amazfit Bip Max",432,514,90,[]],["cheetah","Amazfit Cheetah",454,454,227,[8192256,8192257]],["cheetahsq","Amazfit Cheetah Square",390,450,86,[8257793]],["cheetahpro","Amazfit Cheetah Pro",480,480,240,[8126720,8126721]],["gtr3","Amazfit GTR 3",454,454,227,[226,227]],["gtr3pro","Amazfit GTR 3 Pro",480,480,240,[229,230,6095106]],["gtr4","Amazfit GTR 4",466,466,233,[7930112,7930113,7864576,7864577]],["gtrmini","Amazfit GTR Mini",416,416,208,[250,251]],["gts3","Amazfit GTS 3",390,450,86,[224,225]],["gts4","Amazfit GTS 4",390,450,86,[7995648,7995649]],["gts4mini","Amazfit GTS 4 Mini",336,384,80,[246,247]],["trex2","Amazfit T-Rex 2",454,454,227,[418,419]],["trexultra","Amazfit T-Rex Ultra",454,454,227,[6553856,6553857]],["trex3","Amazfit T-Rex 3",480,480,240,[]],["trex3pro","Amazfit T-Rex 3 Pro",480,480,240,[]],["falcon","Amazfit Falcon",416,416,208,[414,415]]].map(([id,name,w,h,r,src])=>({id,name,w,h,r,src,zepp:1,old:['gtr3','gtr3pro','gts3','gts4mini','trex2','band7','miband7'].includes(id)}));
// older watches: no games, and pictures that stay still. Only the weather face keeps moving
const PLAY=['tictac','math','flapper','hopper','muncher','pet','breathe'],calmed=id=>!!dev.old&&id!=='weather',SLOW='do local T=lvgl.Timer lvgl.Timer=function(q) if q.period<1000 then return {pause=function() end,resume=function() end} end return T(q) end end\n';
const BANDS=[['band9pro','Smart Band 9 Pro',336,480,56],['band10pro','Smart Band 10 Pro',336,480,56],['band8pro','Smart Band 8 Pro',336,480,56],['band10','Smart Band 10',212,520,106],['band9','Smart Band 9',192,490,90],['redmi4','Redmi Watch 4',390,450,80],['band11','Smart Band 11',212,520,106],['redmi5','Redmi Watch 5',432,514,80],['redmi6','Redmi Watch 6',432,514,80],['s3','Watch S3',466,466,233],['s4','Watch S4',466,466,233],['s5','Watch S5',480,480,240]].map(([id,name,w,h,r])=>({id,name,w,h,r})).concat(ZWATCH);
let dev=BANDS.find(b=>b.id===S.dev)||BANDS[0];const own=()=>dev.w===336&&dev.h===480,round=()=>dev.r*2===dev.w&&dev.w===dev.h,tall=()=>dev.h/dev.w>2;
// Tall bands. m: from this height down, move by this much; st: stacked clock [top, digit height]; bg: move parts of the background; panes: glass
const TALL={
 cookie:{m:[[0,192]],bg:[[0,440,192,632]]},
 orbits:{m:[[0,172]]},
 ring:{m:[[0,172]]},
 field:{m:[[0,172]],bg:[[0,480,172,652]]},
 halo:{m:[[0,172]],bg:[[0,480,172,652]]},
 analog:{m:[[0,172]],bg:[[0,480,172,652]]},
 heritage:{m:[[0,172]],bg:[[0,480,172,652]]},
 carbon:{m:[[0,172]],bg:[[0,480,172,652]]},
 lcd:{},
 cat:{st:[96,120],m:[[0,0],[120,250],[190,244]]},
 phosphor:{st:[156,108],m:[[0,76],[50,120],[205,228]],bg:[[50,200,126,422],[204,300,432,528]]},
 neon:{},
 hexhud:{},
 mission:{},
 quad:{st:[96,112],m:[[0,0],[130,228],[165,232]],bg:[[165,480,397,712]]},
 ridge:{st:[100,130],m:[[0,0],[130,268],[150,244],[440,262]]},
 tictac:{m:[[0,96],[100,146],[430,186]]},
 daily:{st:[116,120],m:[[0,0],[170,220],[230,214]]},
 pastel:{},
 dots:{},
 flip:{},
 nixie:{},
 liquid:{tiles:[[120,206],[336,206]],glass:[[20,584,140,104,34],[176,584,140,104,34]]},
 glass:{st:[156,104],m:[[0,0],[200,206],[320,180]],panes:[[20,120,296,336,44],[20,500,140,104,34],[176,500,140,104,34]]},
 console:{st:[152,104],m:[[0,70],[130,276],[340,256]]},
 instrument:{m:[[0,112],[80,172],[400,236]],bg:[[80,400,252,572]]},
 rings:{st:[152,100],m:[[0,74],[165,226]]},
 perimeter:{m:[[0,172]]},
 numerals:{},
 modules:{st:[132,84],m:[[0,60],[96,230]],bg:[[98,480,328,710]]},
 math:{m:[[0,96],[100,140],[205,156],[235,176],[340,190]]},
 pet:{m:[[0,96],[110,146],[315,184],[375,214]]},
 horizon:{},
 photo:{},
 blocks:{},
 calculator:{m:[[0,96],[30,114],[100,128],[170,146],[245,164],[320,182],[390,200]]},
 world:{st:[96,88],m:[[0,0],[90,210],[130,214]]},
 breathe:{st:[92,88],m:[[0,0],[95,200],[390,212]]},
 words:{m:[[0,120],[165,144],[240,168],[390,150]]},
 minimal:{st:[216,150],m:[[0,0],[270,306]]},
 bold:{},
 aurora:{},
 timetable:{st:[110,84],m:[[0,0],[85,222],[125,224]]},
 countdown:{st:[110,84],m:[[0,0],[120,200],[335,210]],panes:[[22,328,292,196,46],[22,550,292,52,26]]},
 calendar:{st:[110,84],m:[[0,0],[90,220]]},
 activity:{},
 moon:{st:[326,110],m:[[0,56],[340,250]]},
 year:{st:[100,84],m:[[0,0],[120,192],[390,206]]},
 terminal:{},
 weather:{st:[152,98],m:[[0,76],[370,262]]},
 notepad:{st:[100,84],m:[[0,0],[90,212],[150,216],[430,236]]}};
const DIAL=['carbon','heritage','analog','halo','ring','field','orbits'];
// where a face drawn for 336x480 lands on another screen: scale, left, top (null: it fits as it is)
function place(id){if(own())return null;const {w,h}=dev;if(tall()&&TALL[id]){const k=w/336;return{k,x:0,y:Math.round((h-824*k)/2),t:TALL[id]}}const wall=F(id)?.cat==='Wallpaper';let k=round()?.838:Math.min(w/336,h/480),y;
 if(id==='notes');else if(wall){k=tall()?w*.0045:round()?.9:Math.min(w/336,h/480);y=tall()?h*.09:round()?26:0}else if(DIAL.includes(id)||id==='perimeter'&&round())k=w/336;else if(id==='cookie'&&round())k=.98;
 return{k,x:Math.round((w-336*k)/2),y:Math.round(y??(h-480*k)/2)}}
const wallBox=id=>{const {w,h}=dev;if(tall())return{k:.9,x:Math.round((w-302.4)/2),y:h-432};const k=w/336;return{k,x:0,y:Math.round(id==='blackhole'?.56*h-290*k:.585*h-272*k)}};
// redraw every picture at the size this screen needs; full-screen ones are carried out to the edges
function refit(id,im,g){const {w,h}=dev,full={},fx={},wall=F(id).cat==='Wallpaper',q=wall?wallBox(id):g,out={},R=v=>Math.max(1,Math.round(v));let fy;
 for(const n in im){const c=im[n],hi=c.hi||1,cw=c.width/hi,ch=c.height/hi,t=g.t,pre=n.match(/^([a-z]+)\d+$/)?.[1];
  if(c.tall){full[n]=1;out[n]=canvas(w,h,x=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(c,0,g.y-(c.bleed||0)*g.k,w,c.height*g.k)});continue}
  if(t?.st&&pre==='c'&&c.up){const f=t.st[1]/c.up*g.k;out[n]=canvas(R(cw*f),R(ch*f),x=>{x.imageSmoothingQuality='high';x.drawImage(c,0,0,cw*f,ch*f)});continue}
  const slices=(x,src,q)=>{x.imageSmoothingQuality='high';for(const [a,b,A,B]of t.bg)x.drawImage(src,0,a*q,336*q,(b-a)*q,0,g.y+A*g.k,w,(B-A)*g.k)};
  const spread=(x,X,Y,kk,H)=>{x.imageSmoothingQuality='high';const W=cw*kk,T=ch*kk;if(X>0){x.drawImage(c,0,0,1,ch,0,Y,X+1,T);x.drawImage(c,cw-1,0,1,ch,X+W-1,Y,w-X-W+1,T)}x.drawImage(c,X,Y,W,T);if(Y>0)x.drawImage(x.canvas,0,Math.ceil(Y)+1,w,1,0,0,w,Math.ceil(Y)+1);const b=Math.floor(Y+T);if(b<H)x.drawImage(x.canvas,0,b-2,w,1,0,b-1,w,H-b+1)};
  if(cw===336&&ch===480){full[n]=1;const cover=MY(id)||['photo','horizon','liquid','pastel'].includes(id);out[n]=canvas(w,h,x=>{if(cover){const kk=Math.max(w/336,h/480);x.imageSmoothingQuality='high';x.drawImage(c,(w-336*kk)/2,(h-480*kk)*.6,336*kk,480*kk);if(t?.glass){const b=canvas(w,h,y=>y.drawImage(x.canvas,0,0));for(const [X,Y,W,T,r]of t.glass)clearPane(x,b,X*g.k,g.y+Y*g.k,W*g.k,T*g.k,r*g.k);crush(x.canvas)}}else if(t?.bg&&!c.raw){for(let Y=0;Y<h;Y+=6)x.drawImage(c,0,0,336,6,0,Y,w,6);slices(x,c,1);crush(x.canvas)}else if(c.raw){const kk=Math.max(w/336,h/480),base=canvas(w,h,y=>{y.imageSmoothingQuality='high';y.drawImage(c.raw,(w-336*kk)/2,(h-480*kk)/2,336*kk,480*kk)});x.drawImage(base,0,0);if(t?.bg&&c.panes[0]?.[3]===480){slices(x,canvas(672,960,y=>c.fn(y,null,0,0,672,960)),2);crush(x.canvas);return}for(const [X,Y,W,T,r]of t?.panes||c.panes)(c.fn||frost)(x,base,q.x+X*q.k,q.y+Y*q.k,W*q.k,T*q.k,r*q.k);crush(x.canvas)}else spread(x,q.x,q.y,q.k,h)})}
  else if(cw===336&&!tall()){fx[n]=1;out[n]=canvas(w,R(ch*g.k),x=>spread(x,g.x,0,g.k,R(ch*g.k)))}
  else out[n]=canvas(R(cw*g.k),R(ch*g.k),x=>{x.imageSmoothingQuality='high';x.drawImage(c,0,0,cw*g.k,ch*g.k)})}
 return{im:out,full,fx,fy}}
// wallpaper layers placed for this screen; each picture is cut to what can ever show
function layers(id){const D=FRAMES[id],{w,h}=dev,q=own()?{k:1,x:0,y:0}:wallBox(id),im={},spec=[],path=[],go=opt(id,'motion',true)&&!calmed(id)?1:0;
 if(D.bg)im.bg=own()?D.bg:canvas(w,h,x=>{x.imageSmoothingQuality='high';const X=q.x,Y=q.y,W=336*q.k,T=480*q.k;x.drawImage(D.bg,X,Y,W,T);if(Y>0)x.drawImage(D.bg,0,0,336,1,X,0,W,Math.ceil(Y)+1)});
 D.layers.forEach((l,i)=>{if(l.mv==='cols'){const L=[],c=[];let X=0,Y=0,top=0,W=0;for(const [x,y,cw,ch,p,sx,sy]of l.cols){const a=Math.round(q.x+x*q.k),b=Math.round(q.x+(x+cw)*q.k),t=Math.round(q.y+y*q.k),H=Math.round(q.y+(y+ch)*q.k)-t,per=Math.round(p*q.k),w1=b-a+per;if(b<=0||a>=w||t>=h||H<1)continue;if(X+w1>640){X=0;Y+=top+1;top=0}L.push([sx,sy,cw+p,ch,X,Y,w1,H]);c.push(a,t,b-a,H,per,X,Y);X+=w1+1;W=Math.max(W,X);top=Math.max(top,H)}
   im['L'+i]=crush(canvas(W,Y+top,x=>{x.imageSmoothingQuality='high';for(const r of L)x.drawImage(l.img,...r)}));spec.push({n:'L'+i,mv:'cols',t:l.t,c,x:0,y:0});return}
  const n='L'+i,c=l.img,loop=l.mv==='loop',per=loop?Math.round(l.p*q.k):0,kx=loop?per/l.p:q.k,X=q.x+l.x*q.k,Y=Math.round(q.y+l.y*q.k),big=l.mv==='sway'&&c.width>300,full=c.width*kx,tall1=c.height*q.k;
  let sx=0,W=Math.round(full),H=Math.min(Math.round(tall1),h-Y+(big?Math.ceil((l.ay||0)*q.k):0)),px=Math.round(X);
  if(loop){sx=Math.max(0,-X);px=0;W=w+per}else if(!l.mv||big){const a=big?l.ax*q.k:0;sx=Math.max(0,-X-a);px=Math.round(X+sx);W=Math.min(Math.round(full-sx),Math.ceil(w-px+a))}
  if(l.like!=null)spec.push({n:'L'+l.like,...mv(l,q,per),x:px,y:Y});
  else{im[n]=own()&&!sx&&W===c.width&&H===c.height?c:canvas(W,Math.max(1,H),x=>{x.imageSmoothingQuality='high';x.drawImage(c,-sx,0,full,tall1)});if(loop&&W>full-sx){const t=im[n].getContext('2d');t.drawImage(im[n],0,0,per,H,per,0,per,H)}crush(im[n]);spec.push({n,...mv(l,q,per),x:px,y:Y})}});
 const P=(p,d)=>p.pts.flatMap(([x,y,v])=>[+(q.x+x*q.k-d/2).toFixed(1),+(q.y+y*q.k-d/2).toFixed(1),v]);
 for(const m of D.moons||[]){const d=Math.max(2,Math.round(m.r*2*q.k));path.push({d,c:m.c,t:m.t,ph:m.ph,pts:P(m,d),sx:D.sway.ax*q.k,sy:D.sway.ay*q.k,st:D.sway.t})}
 for(const m of go?D.sparks||[]:[]){const d=Math.round(m.s*q.k),n='k'+d;im[n]??=canvas(d,d,x=>{const g=x.createRadialGradient(d/2,d/2,0,d/2,d/2,d/2);g.addColorStop(0,'#fff1dc99');g.addColorStop(.25,'#ffdcae66');g.addColorStop(.6,'#ffb46a24');g.addColorStop(1,'#ff9a4a00');x.fillStyle=g;x.fillRect(0,0,d,d)});path.push({n,t:m.t,ph:m.ph,pts:P(m,d)})}
 return{im,c:{layers:spec,path,moving:go,...(D.bg?{back:1}:{})}}}
const mv=(l,q,per)=>!l.mv?{}:l.mv==='loop'?{mv:'loop',p:per,v:+(l.v*q.k).toFixed(2),ph:(l.ph||0)*q.k}:{mv:'sway',ax:+((l.ax||0)*q.k).toFixed(2),ay:+((l.ay||0)*q.k).toFixed(2),t:l.t,ph:l.ph||0};
const CORE=()=>`-- this screen is ${dev.w}x${dev.h}: positions stay in 336x480 units and are scaled here
local function mk(k,x,y,m) return { k=k, x=x, y=y, m=m } end
local CLOCK, NOTES_G, STACK = mk(@C), mk(@N), @S
local function YM(g,y) if not g.m then return y end local d=0 for _,s in ipairs(g.m) do if y>=s[1] then d=s[2] end end return y+d end
local G, TOP = {}, {}
local function R(v,g) return math.floor(v*g.k+0.5) end
local function fitted(o, t, g, top)
  if t.x then t.x=R(t.x,g)+(top and g.x or 0) end if t.y then t.y=R(top and YM(g,t.y) or t.y,g)+(top and g.y or 0) end
  if t.w then t.w=math.max(1,R(t.w,g)) end if t.h then t.h=math.max(1,R(t.h,g)) end
  if t.radius then t.radius=R(t.radius,g) end return t
end
local function keep(o, p) G[o]=G[p] TOP[o]=nil return o end
local function SET(o, t) o:set(fitted(o, t, G[o], TOP[o]=="child")) end
local function whole(p) local o=lvgl.Object(p, { x=0, y=0, w=${dev.w}, h=${dev.h}, bg_color=0, bg_opa=lvgl.OPA(0), border_width=0, pad_all=0, radius=0 })
  o:clear_flag(lvgl.FLAG.SCROLLABLE) o:clear_flag(CLICKABLE) o:add_flag(lvgl.FLAG.EVENT_BUBBLE) TOP[o]="screen" return o end
local function geom(p) return G[p], TOP[p]=="screen" end
`;
const sets=t=>{let o='',i=0;const re=/([\w.]+(?:\[[^\]\n]*\])*(?:\.\w+)*):set \{/g;for(let m;(m=re.exec(t));){let d=1,j=re.lastIndex;while(d){const c=t[j++];if(c==='"'){while(t[j]!=='"')j++;j++}else if(c==='{')d++;else if(c==='}')d--}o+=t.slice(i,m.index)+`SET(${m[1]}, {`+sets(t.slice(re.lastIndex,j))+')';i=re.lastIndex=j}return o+t.slice(i)};
function adapt(code,g,f){const n=place('notes'),L=o=>'{'+Object.keys(o).map(k=>k+'=1').join(',')+'}',rep=(a,b)=>{if(!code.includes(a))throw Error('adapt: '+a);code=code.replace(a,()=>b)};
 rep('local W = {',CORE().replace('@C',[g.k,g.x,g.y,...(g.t?.m?[lu(g.t.m)]:[])].join()).replace('@S',()=>g.t?.st?lu({y:g.t.st[0],c:g.t.st[1]}):'nil').replace('@N',[n.k,n.x,n.y].join())+'local W = {');
 rep('  local o = lvgl.Object(parent, { x=x, y=y, w=w, h=h,','  local g, top = geom(parent)\n  local o = lvgl.Object(parent, { x=R(x,g)+(top and g.x or 0), y=R(top and YM(g,y) or y,g)+(top and g.y or 0), w=math.max(1,R(w,g)), h=math.max(1,R(h,g)),');
 rep('radius=r or (color and 16 or 0) })','radius=R(r or (color and 16 or 0),g) })\n  G[o]=g if top then TOP[o]="child" end');
 rep('  return lvgl.Label(parent, { x=x, y=y, text=text or "", text_color=color, text_font=font(size, thin) })','  local g, top = geom(parent)\n  local o = lvgl.Label(parent, { x=R(x,g)+(top and g.x or 0), y=R(top and YM(g,y) or y,g)+(top and g.y or 0), text=text or "", text_color=color, text_font=font(R(size,g), thin) })\n  G[o]=g if top then TOP[o]="child" end return o');
 rep('  local o = p:Image { x=x, y=y, src=src(name) }',`  local g, top = geom(p)
  local X, Y = R(x,g)+(top and g.x or 0), R(top and YM(g,y) or y,g)+(top and g.y or 0)
  if FULL[name] then X,Y = 0,0 elseif WIDE[name] then X=0 end
  local o = p:Image { x=X, y=Y, src=src(name) }
  G[o]=g if top then TOP[o]="child" end`);
 rep('  return function(s, x, y, align)\n',`  return function(s, x, y, align)
    if STACK and set=="c" and #s==5 and s:sub(3,3)==":" then -- hours over minutes
      local g = CLOCK local f = STACK.c/CFG.up local cell = (gw.k48 or 0)*f
      local at = { 168-cell, 168, nil, 168-cell, 168 }
      for i=1,n do if i==3 or i>5 then show(o[i],false) else local b=s:byte(i)
        if name[i]~=b then name[i]=b o[i]:set({ src=src(set..b) }) end
        o[i]:set({ x=R(at[i],g)+g.x, y=R(STACK.y+(i>3 and STACK.c*1.17 or 0),g)+g.y }) show(o[i],true) end end
      return
    end
`);
 rep('local root = box(nil, 0, 0, 336, 480) root:set { bg_opa=lvgl.OPA(100) }',`local FULL, WIDE = ${L(f.full)}, ${L(f.fx)}\nlocal root = whole(nil) G[root]=NOTES_G root:set({ bg_opa=lvgl.OPA(100) })`);
 rep('local clockv = box(root, 0, 0, 336, 480)','local clockv = whole(root) G[clockv]=CLOCK');
 rep('local PX, PW = 0, 336',`local PX, PW = ${Math.ceil(-g.x/g.k)}, ${Math.floor(dev.w/g.k)}`);return sets(code)}
const nsize=()=>{if(own())return+S.size;const z=+S.size/place('notes').k;LAY[z]??=[Math.ceil(z*1.34),Math.floor(372/Math.ceil(z*1.34))];return z};
// ---- building a face: Lua settings + the parts of band.lua it needs + pictures
const PART={};$('band').textContent.split(/^--@(\w+)\n/m).slice(1).forEach((v,i,a)=>{if(i%2===0)PART[v]=a[i+1]});
const lu=v=>Array.isArray(v)?'{'+v.map(lu).join(',')+'}':typeof v==='string'?q(v):typeof v==='object'?'{'+Object.entries(v).map(([k,x])=>k+'='+lu(x)).join(',')+'}':String(v);
const accent=id=>opt(id,'accent',F(id).acc),used=()=>S.notes.filter(n=>!n.off&&(n.title||n.body)),line=(s,px,z)=>fit(clean(s,S.plain).replace(/\n/g,' ').trim(),z,px);
const SAMPLE='08:00-08:50 Math\n09:00-09:50 English\n10:00-10:50 Physics\n11:10-12:00 History\n12:10-13:00 PE';
const lessons=t=>{const out=[],bad=[];for(const l of t.split('\n')){if(!l.trim())continue;const m=l.match(/^\s*(\d{1,2})[:.](\d\d)\s*[-–]\s*(\d{1,2})[:.](\d\d)\s+(.+)$/),a=m&&+m[1]*60+ +m[2],b=m&&+m[3]*60+ +m[4];if(m&&b>a&&b<=1440&&+m[2]<60&&+m[4]<60)out.push([a,b,line(m[5],225,20)]);else bad.push(l.trim())}return[out.sort((x,y)=>x[0]-y[0]),bad]};
const nextYear=()=>new Date().getFullYear()+1+'-01-01',week=()=>opt('timetable','week',[...Array(5).fill(SAMPLE),'','']);
const CITIES={'London':'Europe/London','Bucharest':'Europe/Bucharest','Madrid':'Europe/Madrid','Paris':'Europe/Paris','Berlin':'Europe/Berlin','Istanbul':'Europe/Istanbul','Dubai':'Asia/Dubai','Delhi':'Asia/Kolkata','Bangkok':'Asia/Bangkok','Beijing':'Asia/Shanghai','Seoul':'Asia/Seoul','Tokyo':'Asia/Tokyo','Sydney':'Australia/Sydney','Los Angeles':'America/Los_Angeles','Chicago':'America/Chicago','New York':'America/New_York','Mexico City':'America/Mexico_City','São Paulo':'America/Sao_Paulo','Cairo':'Africa/Cairo','Cape Town':'Africa/Johannesburg'};
const zone=n=>{const d=new Date(),w=z=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:z,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)/6e4};return w(CITIES[n])-w(undefined)};
// what a self-made face starts with, and what can be changed
const OWN={style:'line',font:'bold',pos:'middle',bg:'color',fill:'#0b1f4b',scene:0,date:true,info:['steps','battery','heart']},ownO=id=>({...OWN,...S.o[id],id});
function config(id){const c={},f=F(id);if(MY(id)){const q=ownO(id);c.bold=1;c.o=q;c.top=q.info.slice(0,3);c.tc=parseInt((q.bg==='color'?inkOn(q.fill):'#ffffff').slice(1),16);return c}if(id==='pet')Object.assign(c,{name:line(opt(id,'name','Pip'),110,20)||'Pip',from:opt(id,'from',22),to:opt(id,'to',7)});
 if(id==='countdown'){const [y,m,d]=opt(id,'date',nextYear()).split('-').map(Number);Object.assign(c,{name:line(opt(id,'name','New Year'),310,24)||'The big day',y,m,d})}
 if(id==='world')c.cities=opt(id,'cities',['London','New York','Tokyo']).map(n=>[n,zone(n)]);
  if(['Wallpaper','Apple','Popular'].includes(f.cat))c.bold=1;if(id==='cat')c.shelf=0x2c241e;if(id==='phosphor')c.soft=parseInt(mix(accent(id),'#000000',.35).slice(1),16);if(id==='neon')c.soft=parseInt(mix(accent(id),'#ffffff',.55).slice(1),16);if(id==='mission')c.dim=parseInt(mix(accent(id),'#000000',.45).slice(1),16);if(f.cat==='Wallpaper'){const l=[opt(id,'top1','date'),opt(id,'top2','none')].filter(x=>x!=='none');c.top=[...new Set(l)]}
 if(['daily','orbits','console','instrument','rings','weather','phosphor','carbon'].includes(id))c.goal=opt(id,'goal',8000);
 if(id==='cookie')c.dot=parseInt(mix(accent(id),'#ff6b4a',.75).slice(1),16);if(id==='pastel'||id==='cookie'){const a=accent(id);c.tone=parseInt(mix(a,'#000000',.62).slice(1),16);c.ink=parseInt(mix(a,'#ffffff',.7).slice(1),16)}
 if(id==='math')c.level=opt(id,'level',1);
 if(id==='timetable')c.week=week().map(t=>lessons(t)[0]);return c}
function make(id,notes){const f=F(id),a=accent(id),c=config(id),g=place(id);let im={};HI=g?.t?.st?3:1;const gw=ART[KIND(id)]?.(im,a,c,photo);if(c.top)topIcons(im,c.top,c.tc!=null?'#'+c.tc.toString(16).padStart(6,'0'):undefined);if(gw){if(gw.off){c.off=gw.off;delete gw.off}c.gw=gw}let fit1;const tl=g?.t&&PART[KIND(id)+'_tall'];if(tl){TALLART[id]?.(im,a,c,photo);tallIcons(im,TINT[id]||a)}if(g){if(g.t?.st)c.up=im.c48.up;if(id==='perimeter'&&(round()||tall()))c.near=1;fit1=refit(id,im,g);im=fit1.im}if(id==='liquid')glassTiles(im,g);if(id==='weather')weatherPics(im,c);if(f.cat==='Wallpaper'){const l=layers(id);Object.assign(im,l.im);Object.assign(c,l.c)}let s=`local CFG=${lu(c).replace(/\}$/,(Object.keys(c).length?',':'')+`accent=0x${a.slice(1)}}`)}\n`,n=0;
 notes=id==='notepad';if(notes&&used().length){L=layout(used(),nsize(),S.plain);n=1;let h=0;for(const x of L.pages.join('\f')+L.size)h=(Math.imul(h,31)+x.charCodeAt(0))>>>0;
  s+=`local IDX={id="${h}",size=${L.size},lh=${L.lh},rows=${L.rows},total=${L.pages.length},fill=0x${mix(a,'#000000',.4).slice(1)},notes=${lu(L.list)}}\nlocal PAGES={\n${L.pages.map(q).join(',\n')}}\n`}
 let body=PART.core+(n?PART.notes:'')+(tl?(tl.includes('face0')?PART[id]+'local face0 = face\n':'')+PART.tallkit+tl:PART[KIND(id)])+PART.main+PART.tick;if(calmed(id))body=body.replace(/(local lvgl = require\("lvgl"\)\n)/,'$1'+SLOW);s+=g?adapt(body,g,fit1):body;return{lua:s,im}}
// ---- running that same Lua here (fengari + the Band Face Viewer layer), so previews are the real thing
// his faces show their own clip, frame by frame
function clip(cv,id,loop){const n=F(id).ext,c=cv.getContext('2d');let dead=false,t,dec;cv.width=336;cv.height=480;const put=x=>{if(!dead)c.drawImage(x,0,0,336,480)},i=new Image();i.onload=()=>{put(i);if(loop&&P?.asset&&window.ImageDecoder)play()};i.src=`h/${n}.webp`;
 const play=async()=>{try{const b=asset(`h/${n}-live.webp`);if(!b.length||dead)return;dec=new ImageDecoder({data:b,type:'image/webp'});await dec.tracks.ready;const N=dec.tracks.selectedTrack.frameCount;for(let k=0;N>1&&!dead;k=(k+1)%N){const{image}=await dec.decode({frameIndex:k});put(image);const w=Math.max(40,(image.duration||12e4)/1000);image.close();await new Promise(r=>t=setTimeout(r,w))}}catch{}};
 return{H:{pointer(){},tick(){},render(){}},step(){},stop(){dead=true;clearTimeout(t);try{dec?.close()}catch{}}}}
function start(cv,id,{notes=false,off=0,loop=0,real=null}={}){if(F(id).ext)return clip(cv,id,loop);if(F(id).file)return shot(cv,F(id));const {w:SW,h:SH}=dev;if(cv.width!==SW||cv.height!==SH){cv.width=SW;cv.height=SH}const c=cv.getContext('2d',{willReadFrequently:true}),{lua:src,im}=make(id,notes),mem=new Map(),hex=v=>'#'+(v>>>0&0xffffff).toString(16).padStart(6,'0'),get=s=>typeof s==='string'?im[s.split('/').pop().replace(/\.png$/,'')]:undefined,fnt=(s,w)=>`${w} ${s*.97}px UI`,box=(x,y,w,h,r)=>{r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.roundRect(x,y,w,h,r)};
 const H={scriptPath:'/f/',screenW:SW,screenH:SH,log:(l,m)=>{if(l==='error'||l==='print')(start.errors??=[]).push(id+': '+m)},hasImg:s=>!!get(s),imgW:s=>get(s)?.width??0,imgH:s=>get(s)?.height??0,measure:(s,z,w)=>{c.font=fnt(z,w);return c.measureText(s).width},
  clear(){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,SW,SH)},rect(x,y,w,h,f,a,r){if(a>0){c.globalAlpha=a;c.fillStyle=hex(f);box(x,y,w,h,r);c.fill();c.globalAlpha=1}},
  text(s,x,y,w,f,z,wt,al,a){c.globalAlpha=a;c.fillStyle=hex(f);c.font=fnt(z,wt);c.textBaseline='top';c.textAlign='left';s.split('\n').forEach((l,i)=>c.fillText(l,x,y+i*z*1.2+z*.16));c.globalAlpha=1},
  img(s,x,y){const m=get(s);if(m)c.drawImage(m,x,y)},clip(x,y,w,h,r){c.save();box(x,y,w,h,r);c.clip()},unclip:()=>c.restore(),mark(){},longpress(){},
  data:n=>real?real[n]:({...start.sun,healthStepCount:6240,healthHeartRate:72,systemStatusBattery:76,weatherCurrentTemperature:18,weatherTodayTemperatureMax:21,weatherTodayTemperatureMin:12,weatherCurrentWeather:start.sky??0,weatherCurrentHumidity:55,weatherCurrentUVIndex:3,weatherCurrentAirQualityIndex:42})[n],load:p=>mem.get(p),store(p,d){mem.set(p,d)}};
 const {lua,lauxlib,lualib,interop,to_luastring:u}=fengari,S1=lauxlib.luaL_newstate();lualib.luaL_openlibs(S1);lauxlib.luaL_requiref(S1,u('js'),interop.luaopen_js,1);lua.lua_pop(S1,1);window.__band=H;
 if(lauxlib.luaL_loadbuffer(S1,u($('shim').textContent),null,u('=shim'))||lua.lua_pcall(S1,0,0,0))throw Error(lua.lua_tojsstring(S1,-1));
 H.run(`local _d=os.date os.date=function(f,t) return _d(f,(t or os.time())+${Math.round(off)}) end `+src,id);
 const step=()=>{H.tick(performance.now());H.render(false)};step();const t=loop&&setInterval(step,loop);
 return{H,step,stop(){clearInterval(t);try{lua.lua_close(S1)}catch{}}}}
// wallpaper frames load the first time they’re needed
const HEAVY=id=>F(id).cat==='Wallpaper'||['liquid','glass','numerals','weather'].includes(id),loads={},ready1=id=>!HEAVY(id)||FRAMES[id]?Promise.resolve():loads[id]??=load(id).catch(e=>{delete loads[id];throw e}),load=async id=>{await new Promise((r,x)=>{const s=el('script');s.src=`w/${id}.js`;s.onload=r;s.onerror=()=>x(Error('Missing picture'));document.head.append(s)});const D=WALL[id],get=async u=>{const i=await readPhoto(u);return canvas(i.width,i.height,c=>c.drawImage(i,0,0))};
 if(D.layers){await Promise.all(D.layers.map(async l=>{if(l.src)l.img=await get(l.src);delete l.src}));for(const l of D.layers)if(l.like!=null)l.img=D.layers[l.like].img;if(D.bg)D.bg=await get(D.bg)}else await Promise.all(Object.keys(D).map(async k=>D[k]=await get(D[k])));FRAMES[id]=D;delete WALL[id]};
const at=(h,m=9)=>{const n=new Date(),d=new Date(n);d.setHours(h,m,30,0);return(d-n)/1000};
function still(id,w){const c=canvas(dev.w,dev.h,()=>{});const r=start(c,id,{off:at(10)}),n=performance.now();r.H.tick(n+1100);if(id==='tictac'){const g=place(id)||{k:1,x:0,y:0};let t=n+1100;for(const [x,y]of[[168,265],[68,372],[268,160]]){r.H.pointer('down',g.x+x*g.k,g.y+y*g.k,t);r.H.pointer('up',g.x+x*g.k,g.y+y*g.k,t+40);for(let i=0;i<14;i++)r.H.tick(t+=60)}}r.H.render(false);r.stop();return w?canvas(w,Math.round(w*dev.h/dev.w),x=>{x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,Math.round(w*dev.h/dev.w))}):c}
const asset=n=>{const b=atob(P.asset(n)||'');return Uint8Array.from(b,c=>c.charCodeAt(0))};
const thumb=id=>F(id).file?F(id).pic:MY(id)?S.th[id]??=still(id,204).toDataURL('image/png'):F(id).ext?`h/${F(id).ext}.webp`:S.th[id]||(S.o[id]&&F(id).cat!=='Wallpaper'&&(!HEAVY(id)||FRAMES[id])?S.th[id]=still(id,204).toDataURL('image/png'):`t/${dev.r*2>=dev.w-1&&dev.w===dev.h?'466x466':/^3(20|36)x38/.test(dev.w+'x'+dev.h)?'390x450':dev.w+'x'+dev.h}/${id}.webp`);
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
window.insets=(t,b,k,l,r)=>{const s=document.documentElement.style;document.documentElement.classList.toggle('kb',!!k);s.setProperty('--st',t+'px');s.setProperty('--sb',b+'px');s.setProperty('--sl',(l||0)+'px');s.setProperty('--sr',(r||0)+'px')};
{const i=P?.insets?.();if(i)insets(...i.split(',').map(Number))}
// short messages: a black island around the camera that stretches open and shrinks back
let tt,isl;const ISL={ok:['#30d158','<path d="m5 12.500 4.500 4.500L19 7.500"/>'],no:['#ff9f0a','<path d="M12 5.500v8M12 18v.1"/>'],ring:['#0a84ff','<path d="M8.500 7.500h7v9h-7zM4.500 9.500v5M19.500 9.500v5"/>']};
// the same sentences for a watch: “your watch”, and the Zepp app in place of Mi Fitness
const sayW=t=>dev.zepp?t.replace(/\b([Yy]our|[Tt]he|[Tt]his|[Aa]|[Mm]y|from|real|on|No) band\b(?! studio)/g,'$1 watch').replace(/Mi Fitness/g,'Zepp'):t;
function words(root){const w=document.createTreeWalker(root,4);for(let n;n=w.nextNode();){if(n.parentNode.closest('script,style,textarea,#notes'))continue;const b=n._w!==undefined&&n._w===n.data?n._o:n.data,o=sayW(b);if(o!==n.data){n._o=b;n._w=o;n.data=o}}}
function toast(t,label,fn,stay){const e=$('toast'),r=e.firstElementChild,[m,x,b]=r.children,k=/buzzing|looking/i.test(t)?'ring':/\bnot\b|n’t|disconnect|too short|has 32|\boff\b/i.test(t)?'no':'ok';m.innerHTML=`<svg viewBox="0 0 24 24">${ISL[k][1]}</svg>`;m.style.color=ISL[k][0];x.textContent=sayW(t);b.hidden=!fn;b.textContent=label||'';b.onclick=()=>{fn();shutIsl()};r.onclick=q=>{if(!b.contains(q.target))shutIsl()};
 isl?.cancel();const open=!e.hidden;e.hidden=false;e.style.width=r.style.width='';const w=Math.max(230,Math.ceil(e.getBoundingClientRect().width)+1);r.style.width=e.style.width=w+'px';const h=e.offsetHeight;P?.island?.(true);if(!calm.matches){if(!open)isl=e.animate([{width:'108px',height:'32px',borderRadius:'16px'},{width:w+'px',height:h+'px',borderRadius:'36px'}],{duration:620,easing:'cubic-bezier(.22,1.38,.36,1)'});for(const c of r.children)c.animate([{opacity:0,filter:'blur(8px)',transform:'scale(.86)'},{opacity:0,filter:'blur(8px)',transform:'scale(.86)',offset:open?0:.22},{opacity:1,filter:'none',transform:'none'}],{duration:460,easing:'ease-out'})}
 clearTimeout(tt);if(!stay)tt=setTimeout(shutIsl,fn?6000:2600)}
function shutIsl(){const e=$('toast');clearTimeout(tt);if(e.hidden)return;const end=()=>{e.hidden=true;isl=null;P?.island?.(false)};if(calm.matches||gone())return end();const w=e.offsetWidth,h=e.offsetHeight;for(const c of e.firstElementChild.children)c.animate([{opacity:1,filter:'none'},{opacity:0,filter:'blur(8px)'}],{duration:150,fill:'forwards'}).finished.then(a=>setTimeout(()=>a.cancel(),260)).catch(()=>{});isl?.cancel();isl=e.animate([{width:w+'px',height:h+'px',borderRadius:'36px'},{width:'108px',height:'32px',borderRadius:'16px',opacity:1,offset:.85},{width:'96px',height:'28px',borderRadius:'14px',opacity:0}],{duration:360,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});const me=isl;me.onfinish=()=>{end();me.cancel()}}
function seg(box,items,val,set){box.textContent='';for(const [v,t]of items){const b=el('button','',t);b.setAttribute('aria-pressed',v===val);b.onclick=()=>{set(v);seg(box,items,v,set)};box.append(b)}}
// ---- store
let live;
function card(f){const b=el('button','card'),s=el('div','sh'),i=el('img');i.src=thumb(f.id);i.alt='';s.append(i);if(S.fav.includes(f.id)){const h=el('i');h.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20S3.8 15.2 3.8 9.400C3.800 6.600 5.800 4.800 8 4.800c1.800 0 3.200 1 4 2.500.8-1.500 2.200-2.500 4-2.500 2.200 0 4.200 1.800 4.200 4.600C20.200 15.200 12 20 12 20z"/></svg>';s.append(h)}b.append(s,el('b','',f.name),el('small','',['math','pet','tictac','flapper','hopper','muncher'].includes(f.id)?'Game':f.file?'From a file':catName(f.cat)));b.onclick=()=>openFace(f.id);return b}
const CARDS=new Map(),kard=f=>{const k=[thumb(f.id),S.fav.includes(f.id),f.name].join(),c=CARDS.get(f.id);if(c?.k===k)return c.n;const n=card(f);CARDS.set(f.id,{k,n});return n},sigOf=l=>l.map(f=>f.id+CARDS.get(f.id)?.k).join('|'),swapIn=()=>{if(!calm.matches)$('shelves').animate([{opacity:.25},{opacity:1}],{duration:200,easing:'ease-out'})};let shown='';
const IN=(f,c)=>c==='Fav'?S.fav.includes(f.id):f.cat===c,shelf=(t,l,k)=>{if(!l.length)return;const s=$('shelves'),hd=el('div','shead');hd.append(el('h2','',t));if(l.length>3){const b=el('button','','Show all '+l.length);b.onclick=()=>setCat(k);hd.append(b)}s.append(hd);const r=el('div','row');l.forEach(f=>r.append(k==='Fav'?card(f):kard(f)));s.append(r)};
function searchFaces(){const k=$('fq').value.trim().toLowerCase(),s=$('shelves');if(!k){shelves();return}const first=!shown.startsWith('q:');$('hero').hidden=$('newface').hidden=$('c-file').hidden=true;const hits=SHOWN().filter(f=>(f.name+' '+f.cat+' '+catName(f.cat)+' '+f.desc).toLowerCase().includes(k)),n='q:'+hits.map(f=>f.id).join();if(n===shown)return;shown=n;
 if(hits.length){let g=s.firstElementChild;if(first||!g?.classList.contains('grid')){g=el('div','grid');s.replaceChildren(g)}g.replaceChildren(...hits.map(kard))}else s.replaceChildren(el('div','empty','No faces match your search.'));if(first){$('t1').firstElementChild.scrollTop=0;swapIn()}}
let cat='';function setCat(k){cat=k;const c=$('cats');for(const x of c.children)x.setAttribute('aria-pressed',x.dataset.k===k);const b=[...c.children].find(x=>x.dataset.k===k);c.scrollTo({left:b.offsetLeft-c.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});$('fq').value='';shelves(true);$('t1').firstElementChild.scrollTop=0}
function chips(){const c=$('cats');c.textContent='';for(const [t,k]of[['All',''],...SHELF]){const b=el('button','',t);b.setAttribute('aria-pressed',k===cat);b.dataset.k=k;b.onclick=()=>setCat(k);c.append(b)}}
function shelves(fresh){if($('fq')&&$('fq').value.trim()){shown='';return searchFaces()}$('hero').hidden=!!cat;$('newface').hidden=$('c-file').hidden=cat!=='Mine';const L=cat?SHOWN().filter(f=>IN(f,cat)):SHOWN();L.forEach(kard);const n='s:'+cat+dev.id+sigOf(L);if(n===shown&&fresh!==true)return;const other=!shown.startsWith('s:'+cat+dev.id);shown=n;const s=$('shelves'),y=$('t1').firstElementChild,k=y.scrollTop,xs=Object.fromEntries([...s.querySelectorAll('.row')].map(r=>[r.dataset.k,r.scrollLeft]));s.textContent='';
 if(cat){const put=l=>{const g=el('div','grid');g.append(...l.map(kard));s.append(g)},fl=L.filter(f=>f.file),mk=L.filter(f=>!f.file);if(cat==='Mine'&&fl.length){for(const[t,l]of[['Made by me',mk],['From files',fl]])if(l.length){s.append(el('h2','',t));put(l)}}else if(L.length)put(L);else s.append(el('div','empty',cat==='Fav'?'Tap the heart on a face to keep it here.':'Nothing here yet.'))}else{for(const [t,c]of SHELF){if(c==='Mine'){shelf(t,L.filter(f=>f.cat===c&&!f.file),c);shelf('From files',L.filter(f=>f.file),c)}else shelf(t,L.filter(f=>IN(f,c)),c);const q=s.lastElementChild;if(q?.classList.contains('row')&&!q.dataset.k){q.dataset.k=t;if(xs[t])q.scrollLeft=xs[t]}}y.scrollTop=k}if(other)swapIn()}
const openFace=async id=>{try{await ready1(id)}catch(e){return toast(e.message)}face=F(id);$('ds').scrollTop=0;if(base==='detail')detail();else location.hash='face'};
// the big panel shows another face every few seconds, while it's on screen
const HEROES=['jupiterwall','weather','saturnwall','h-bonsai','phosphor','peakswall','liquid','cat','earthwall','h-fuji','heritage','sunwall','h-koi','bold','marswall','pet','blackhole','h-aurora','glass','moonwall'];let heroId='',heroAt=0;
const heroes=()=>HEROES.filter(id=>SHOWN().some(f=>f.id===id));
async function heroShow(id){const f=F(id),h=$('hero'),c=h.querySelector('.case'),i=el('img');i.alt='';i.src=thumb(id);try{await i.decode()}catch{if(heroId)return}const was=c.querySelector('img'),t=h.querySelector('.t:not(.old)'),first=!heroId;heroId=id;const put=()=>{t.children[0].textContent=f.name;t.children[1].textContent=f.desc.split(/(?<=[.!?]) /)[0]};
 if(first||calm.matches||!h.offsetParent){was?.replaceWith(i);put();return}
 c.append(i);i.animate([{opacity:0,transform:'scale(1.08)'},{opacity:1,transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'});setTimeout(()=>{for(const o of [...c.querySelectorAll('img')])if(o!==i&&c.lastElementChild===i)o.remove()},950);
 // the new name is in place at once; a copy of the old one floats away, so nothing can leave the text hidden
 h.querySelectorAll('.t.old').forEach(x=>x.remove());const o=t.cloneNode(true);o.classList.add('old');o.setAttribute('aria-hidden','true');h.append(o);put();o.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-10px)'}],{duration:240,easing:'ease-in',fill:'forwards'});setTimeout(()=>o.remove(),230);
 t.animate([{opacity:0,transform:'translateY(14px)'},{opacity:0,transform:'translateY(14px)',offset:.3},{opacity:1,transform:'none'}],{duration:740,easing:'cubic-bezier(.2,.8,.2,1)'})}
function heroStart(){const l=heroes();heroId='';heroAt=Math.floor(Date.now()/864e5)%l.length;heroShow(l[heroAt])}
setInterval(()=>{const h=$('hero');if(tab!==1||base!=='root'||gone()||h.hidden||calm.matches||h.matches(':active'))return;const r=h.getBoundingClientRect();if(r.bottom<80)return;const l=heroes();heroAt=(heroAt+1)%l.length;if(l[heroAt]!==heroId)heroShow(l[heroAt])},2800);
$('hero').onclick=()=>openFace(heroId||'jupiterwall');$('fq').oninput=searchFaces;
let when='now';function preview(){DEVICE.button();live?.stop();live=start($('live'),face.id,{notes:S.incl,loop:face.cat==='Wallpaper'||['flapper','hopper','muncher'].includes(face.id)||face.id==='weather'||face.id==='phosphor'?33:100,off:face.id==='weather'&&start.hr!=null?at(Math.floor(start.hr),Math.round(start.hr%1*60)):when==='day'?at(12):when==='night'?at(23):0})}
let pt;const refresh=()=>{clearTimeout(pt);pt=setTimeout(()=>{delete S.th[face.id];if(base==='detail')preview()},250)};
{const c=$('live'),p=k=>e=>{const r=c.getBoundingClientRect();live?.H.pointer(k,(e.clientX-r.left)*dev.w/r.width,(e.clientY-r.top)*dev.h/r.height,performance.now());live?.step()};c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);p('down')(e)};c.onpointermove=e=>{if(e.buttons)p('move')(e)};c.onpointerup=c.onpointercancel=p('up')}
const group=(t,...c)=>{const l=el('div','list');l.append(...c);if(t)$('opts').append(el('p','lab',t));$('opts').append(l);return l},cell=(t,...c)=>{const l=el('label','cell');if(t)l.append(el('span',c.length?'':'g',t));l.append(...c);return l};
const input=(type,val,set)=>{const i=el('input');i.type=type;i.value=val;i.oninput=()=>set(i.value);return i},hint=(t,bad)=>{const p=el('p','hint'+(bad?' bad':''),t);$('opts').append(p);return p};
function options(){const o=$('opts'),id=face.id;o.textContent='';if(face.file){const b=el('button','cell blue','Remove from Band Studio');b.style.color='var(--red)';b.onclick=()=>{const y=el('button','cta','Remove'),k=el('button','link','Keep it');y.style.background='var(--red)';y.onclick=()=>shut(()=>{history.back();setTimeout(()=>dropFile(id),425)});k.onclick=()=>shut();sheet('Remove this face?',el('p','','It leaves the gallery in this app. A copy on your band stays there.'),y,k)};group('',b);return}if(MY(id)){builder(id);return}
 if(face.opts.includes('pet')){const n=input('text',opt(id,'name','Pip'),v=>{setO(id,'name',v);refresh()});n.maxLength=10;group('Your pet',cell('Name',n));
  const hr=(k,d)=>{const i=input('number',opt(id,k,d),v=>{v=parseInt(v);if(v>=0&&v<24){setO(id,k,v);refresh()}});i.min=0;i.max=23;return i};group('Sleep',cell('Falls asleep at',hr('from',22)),cell('Wakes up at',hr('to',7)));hint('Hours from 0 to 23. It gets hungry and bored over the day, more slowly while it sleeps. Every 500 steps you walk cheer it up. It never dies.');
  const s=el('div','seg g'),w=el('div','cell');w.append(s);seg(s,[['now','Now'],['day','Day'],['night','Night']],when,v=>{when=v;preview()});group('Try it above',w);
  const d=el('div','dots line');dots(d,id);group('Fur color',d)}
 if(face.opts.includes('count')){group('Event',cell('Name',input('text',opt(id,'name','New Year'),v=>{setO(id,'name',v);refresh()})),cell('Date',input('date',opt(id,'date',nextYear()),v=>{if(/^\d{4}-\d\d-\d\d$/.test(v)){setO(id,'date',v);refresh()}})))}
 if(face.opts.includes('week')){let day=(new Date().getDay()+6)%7;const s=el('div','seg g'),c=el('div','cell'),a=el('textarea','tt');a.setAttribute('aria-label','Lessons');c.append(s);group('Your week',c,a);const h=hint('');const say=()=>{const bad=lessons(a.value)[1];h.className='hint'+(bad.length?' bad':'');h.textContent=bad.length?`Can’t read “${bad[0].slice(0,30)}”. Write it like 08:00-08:50 Math.`:'One lesson per line, like 08:00-08:50 Math.'};
  const load=v=>{day=v;a.value=week()[v];say()};seg(s,DAY.map((d,i)=>[i,d]),day,load);load(day);s.style.fontSize='13px';s.querySelectorAll('button').forEach(b=>b.style.fontSize='13px');a.oninput=()=>{const w=[...week()];w[day]=a.value;setO(id,'week',w);say();refresh()}}
 if(face.opts.includes('cities')){const v=opt(id,'cities',['London','New York','Tokyo']);group('Cities',...[0,1,2].map(i=>{const s=el('select');for(const n in CITIES){const o=el('option','',n);o.selected=n===v[i];s.append(o)}s.onchange=()=>{const w=[...v];w[i]=v[i]=s.value;setO(id,'cities',w);refresh()};return cell('City '+(i+1),s)}));hint('If the clocks change for summer or winter time, install this face again.')}
 if(face.opts.includes('notes')){const l=el('div');l.id='notes';o.append(el('p','lab','Notes'),l);const st=hint('');st.id='stats';const n=el('button','cell blue','New note');n.onclick=()=>{addNote('','');setTimeout(()=>$('title').focus(),450)};const m=el('button','cell blue','Import a text file');m.onclick=()=>pick('text/*',async f=>addNote(f.name.replace(/\.\w+$/,''),await text(f)));group('',n,m);
  const z=el('div','seg g'),w=el('div','cell');w.append(z);seg(z,[['20','Small'],['24','Medium'],['30','Large']],S.size,v=>{S.size=v;store();notes();refresh()});group('Text size',w);const c=el('input','sw');c.type='checkbox';c.checked=S.plain;c.onchange=()=>{S.plain=c.checked;store();refresh()};group('',cell('Remove accents',c));hint('Turn this on if ș, ț or ă look wrong on the band. After changing your notes, install this face again.');notes()}
 if(face.opts.includes('goal')){const s=el('div','seg g'),w=el('div','cell');w.append(s);seg(s,[[5000,'5,000'],[8000,'8,000'],[10000,'10,000']],opt(id,'goal',8000),v=>{setO(id,'goal',v);refresh()});group('Daily steps',w)}
 if(face.opts.includes('level')){const s=el('div','seg g'),w=el('div','cell');w.append(s);seg(s,[[1,'Easy'],[2,'Medium'],[4,'Hard']],opt(id,'level',1),v=>{setO(id,'level',v);refresh()});group('Difficulty',w)}
 if(face.opts.includes('sync')){if(id==='weather'){const L=[['Sunny',0,13],['Sunset',0,17.6],['Clear night',0,23],['Partly cloudy',1,13],['Cloudy night',1,23],['Overcast',2,13],['Rain',8,13],['Rainy night',8,23],['Thunderstorm',4,18],['Snow',14,13],['Snowy night',14,23],['Fog',18,9],['Dust',30,14]],s=el('select');s.append(...L.map(([t],i)=>{const o=el('option','',t);o.value=i;o.selected=i===(start.pick??0);return o}));s.onchange=()=>{start.pick=+s.value;[,start.sky,start.hr]=L[start.pick];preview()};group('Try it above',cell('Weather',s))}hint('The preview uses sample values. On the band, weather comes from this app, so keep Weather turned on in My Device.')}
 if(face.opts.includes('photo')){const b=el('button','cell blue',photo?'Choose another photo':'Choose a photo');b.onclick=()=>pick('image/*',usePhoto);group('Picture',b);hint('The photo stays on your phone and band.')}
 if(face.opts.includes('top')){const T=[['date','Date'],['steps','Steps'],['battery','Battery'],['heart','Heart rate'],['temp','Temperature'],['none','Nothing']],pickr=(k,d)=>{const s=el('select');for(const [v,t]of T){const o=el('option','',t);o.value=v;o.selected=v===opt(id,k,d);s.append(o)}s.onchange=()=>{setO(id,k,s.value);refresh()};return s};group('Above the time',cell('First',pickr('top1','date')),cell('Second',pickr('top2','none')))}
 for(const [key,title,list,d]of[['scene','Behind the glass',[['dunes','Dunes'],['storm','Storm'],['canyon','Canyon'],['own','Photo']],'dunes'],['look','Glass',[['clear','Clear'],['frosted','Frosted']],'clear']])if(face.opts.includes(key)){const s=el('div','seg g'),w=el('div','cell');w.append(s);seg(s,list,opt(id,key,d),v=>{setO(id,key,v);refresh();if(key==='scene')options()});const l=group(title,w);if(key==='scene'&&opt(id,'scene','dunes')==='own'){const b=el('button','cell blue',photo?'Choose another photo':'Choose a photo');b.onclick=()=>pick('image/*',usePhoto);l.append(b)}}
 if(face.opts.includes('motion')&&!calmed(id)){const m=el('input','sw');m.type='checkbox';m.checked=opt(id,'motion',true);m.onchange=()=>{setO(id,'motion',m.checked);refresh()};group('Wallpaper',cell('Motion',m));hint('Motion uses more battery. It stops when the screen is off.')}
 if(face.opts.includes('accent')){const d=el('div','dots line');dots(d,id);group('Color',d)}}
// ---- make your own face
const ownFaces=()=>{for(let i=FACES.length;i--;)if(MY(FACES[i].id))FACES.splice(i,1);FACES.unshift(...(S.own||[]).map(o=>({id:o.id,name:o.name,cat:'Mine',desc:'Made by you. Change anything below, then install it.',acc:'#ffffff',opts:[]})))};
function newFace(){if((S.own||[]).length>=20)return toast('You can keep 20 faces. Delete one that you don’t use.');const n=(S.own||[]).length+1,id='my-'+Date.now().toString(36);S.own=[{id,name:'My face '+n},...(S.own||[])];S.o[id]={fill:['#0b1f4b','#000000','#0f3d2e','#4a1020'][n%4]};ownFaces();store();shelves();openFace(id)}
const FILLS=['#000000','#1c1c1e','#0b1f4b','#0f3d2e','#4a1020','#2d1457','#c4441c','#ffb300','#8ecbff','#f3ead8','#ffffff'];
function builder(id){const o=$('opts'),q=ownO(id),set=(k,v)=>{setO(id,k,v);q[k]=v;delete S.th[id];preview()},list=(t,...n)=>{const l=el('div','list');l.append(...n);if(t)o.append(el('p','lab',t));o.append(l);return l},pickr=(k,l,after)=>{const w=el('div','cell'),b=el('div','seg g');w.append(b);seg(b,l,q[k],v=>{set(k,v);after?.()});return w},paints=(l,cur,f,name)=>{const d=el('div','dots line');const draw=()=>{d.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cur()))};for(const c of l){const b=el('button');b.dataset.c=c;b.style.background=c;b.setAttribute('aria-label',name+' '+c);b.onclick=()=>{f(c);draw()};d.append(b)}draw();return d};
 list('Clock',pickr('style',[['line','One line'],['stack','Stacked']]),pickr('font',[['bold','Bold'],['thin','Thin'],['serif','Serif'],['mono','Code'],['script','Script']]),pickr('pos',[['top','Top'],['middle','Middle'],['bottom','Bottom']]),paints([...COLORS.map(c=>c[0]),'#000000'],()=>accent(id),c=>{set('accent',c);glow()},'Clock color'));
 const back=list('Background',pickr('bg',[['color','Color'],['scene','Scene'],['photo','Photo']],()=>{kind();if(q.bg==='photo'&&!MYPIC[id])choose()})),slot=el('div');back.append(slot);const choose=()=>pick('image/*',f=>ownPhoto(id,f).then(()=>{delete S.th[id];preview();kind()},()=>toast('That picture can’t be opened')));
 const kind=()=>{slot.textContent='';if(q.bg==='color')slot.append(paints(FILLS,()=>q.fill,c=>set('fill',c),'Background'));else if(q.bg==='scene')slot.append(pickr('scene',[[0,'Sunrise'],[1,'Day'],[2,'Sunset'],[3,'Night']]));else{const b=el('button','cell blue',MYPIC[id]?'Choose another photo':'Choose a photo');b.onclick=choose;slot.append(b)}};kind();
 const row=(n,on,f)=>{const r=el('label','cell'),w=el('input','sw');w.type='checkbox';w.checked=on;w.onchange=()=>f(w);r.append(el('span','g',n),w);return r};list('Show',row('Date',q.date,w=>set('date',w.checked)),...[['steps','Steps'],['battery','Battery'],['heart','Heart rate'],['temp','Temperature']].map(([k,n])=>row(n,q.info.includes(k),w=>{const l=q.info.filter(x=>x!==k);if(w.checked){if(l.length>=3){w.checked=false;return toast('Three fit on one line. Turn one off first.')}l.push(k)}set('info',l)})));
 const n=el('input');n.type='text';n.maxLength=20;n.value=face.name;n.oninput=()=>{const v=n.value.trim()||'My face';face.name=v;S.own.find(x=>x.id===id).name=v;$('dn').textContent=v;soon()};const nr=el('label','cell');nr.append(el('span','','Name'),n);const del=el('button','cell blue','Delete this face');del.style.color='var(--red)';del.onclick=()=>{const b=el('button','cta','Delete'),k=el('button','link','Keep it');b.style.background='var(--red)';b.onclick=()=>shut(()=>{history.back();setTimeout(()=>{S.own=S.own.filter(x=>x.id!==id);S.mine=S.mine.filter(x=>x!==id);S.fav=S.fav.filter(x=>x!==id);delete S.o[id];delete S.th[id];delete MYPIC[id];CARDS.delete(id);try{localStorage.removeItem('pic-'+id)}catch{}ownFaces();face=FACES[0];store();shelves()},425)});k.onclick=()=>shut();sheet('Delete this face?',el('p','','If it’s on your band, it stays there until you remove it in My Device.'),b,k)};list('',nr,del)}
async function ownPhoto(id,f){const u=URL.createObjectURL(f);try{const i=await readPhoto(u),k=Math.max(480/i.width,686/i.height),K=Math.min(1,k),d=canvas(Math.round(i.width*K),Math.round(i.height*K),x=>{x.imageSmoothingQuality='high';x.drawImage(i,0,0,i.width*K,i.height*K)}).toDataURL('image/jpeg',.82);MYPIC[id]=await readPhoto(d);try{localStorage.setItem('pic-'+id,d)}catch{toast('Not enough space to keep this photo after you close the app')}}finally{URL.revokeObjectURL(u)}}
const ownPics=()=>Promise.all((S.own||[]).map(async o=>{try{const p=localStorage.getItem('pic-'+o.id);if(p)MYPIC[o.id]=await readPhoto(p)}catch{}}));
function dots(d,id){d.textContent='';for(const [c,n]of COLORS){const b=el('button');b.style.background=c;b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',accent(id)===c);b.onclick=()=>{setO(id,'accent',c);dots(d,id);glow();refresh()};d.append(b)}}
const glow=()=>$('detail').style.setProperty('--glow',accent(face.id));
function detail(){$('ds').classList.toggle('making',MY(face.id));DEVICE.button();$('dn').textContent=face.name;$('dd').textContent=face.desc+(calmed(face.id)&&(face.opts.includes('motion')||['cat','phosphor'].includes(face.id))?' On this watch it stays still.':'');glow();heart();options();when='now';preview();detailMore();replay($('live').closest('.band'),'swap')}
function detailMore(){const m=$('more');m.textContent='';SHOWN().filter(f=>f.cat===face.cat&&f!==face).slice(0,8).forEach(f=>m.append(card(f)));m.scrollLeft=0;m.previousElementSibling.hidden=!m.children.length}
// ---- choosing the band
function shape(){const s=document.documentElement.style,f=Math.min(1.24,dev.w/dev.h*480/336);s.setProperty('--ar',dev.w+'/'+dev.h);s.setProperty('--wf',f);s.setProperty('--cr',own()?.19:Math.min(.5,dev.r/dev.w));document.documentElement.classList.toggle('round',round())}
function pickers(){all('[data-dev]').forEach(e=>e.textContent=dev.name);const d=$('devs');d.textContent='';for(const b of BANDS.filter(b=>!b.zepp===!dev.zepp)){const e=el('button','',b.name);e.setAttribute('aria-pressed',b===dev);e.onclick=()=>setDev(b);d.append(e)}
 const l=$('devlist');l.textContent='';l.className='';for(const b of BANDS){if(b.id==='band9pro'||b===ZWATCH[0]){l.append(el('p','lab',b.zepp?'Amazfit':'Xiaomi'));l.append(el('div','list'))}const c=el('button','cell'),i=el('i','mini'),t=el('span','g',b.name),k=el('span','tick');i.style.cssText=`width:${Math.round(34*b.w/b.h)}px;border-radius:${Math.round(34*b.r/b.h)}px`;t.append(el('small','',b.id==='band9pro'?'Tried on a real band':`${b.w} × ${b.h}, not tried on a real one yet`));k.innerHTML=b===dev?'<svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>':'';c.append(i,t,k);c.setAttribute('aria-pressed',b===dev);c.onclick=()=>setDev(b);l.lastChild.append(c)}}
function setDev(b){if(!b||b===dev)return;dev=b;S.dev=b.id;S.th={};soon();shape();pickers();shelves();heroStart();DEVICE.paint();if(base==='detail'){preview();options();detailMore();replay($('live').closest('.band'),'swap')}
 requestAnimationFrame(()=>{const p=$('devs').querySelector('[aria-pressed=true]');if(p)$('devs').scrollTo({left:p.offsetLeft-$('devs').clientWidth/2+p.offsetWidth/2,behavior:'smooth'})})}
const replay=(e,c)=>{if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};
const heart=()=>{const on=S.fav.includes(face.id),b=$('fav');b.style.color=on?'var(--red)':'';b.firstElementChild.style.fill=on?'currentColor':'';b.setAttribute('aria-pressed',on)};
$('fav').onclick=()=>{S.fav=S.fav.includes(face.id)?S.fav.filter(x=>x!==face.id):[face.id,...S.fav];soon();heart();replay($('fav'),'pop')};
function readPhoto(u){return new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u})}
async function usePhoto(f){const u=URL.createObjectURL(f);try{const i=await readPhoto(u),k=Math.min(1,960/Math.max(i.width,i.height)),c=canvas(Math.round(i.width*k),Math.round(i.height*k),x=>x.drawImage(i,0,0,i.width*k,i.height*k)),d=c.toDataURL('image/jpeg',.85);photo=await readPhoto(d);(S.o.photo??={}).set=1;soon();try{localStorage.setItem('band-photo',d)}catch{toast('Photo is used now, but couldn’t be kept')}options();refresh()}catch{toast('That picture can’t be opened')}finally{URL.revokeObjectURL(u)}}
// ---- install
const bytes=async c=>new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/png'))).arrayBuffer()),b64=async b=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const wrapZip=(bin,name)=>{const n=new Uint8Array();return zip([['preview/',n],['resources/',n],['resources/manifest.xml',enc(`<?xml version="1.0" encoding="utf-8"?>\n<watchface name="${name}"/>\n`)],['uidmap.map',n],['face.bin',bin]])};
const faceNo=id=>{let h=7;for(const c of id)h=h*31+c.charCodeAt(0)>>>0;return 167910000+h%8900*10};
// The picture shown in the band's own face picker. Bands only draw it in the format and size their model uses; anything else stays black and can't be tapped.
const PREVIEW={'336x480':[230,328],'192x490':[122,310],'466x466':[326,326],'480x480':[480,480],'390x450':[234,270],'432x514':[432,514]};
function pickerPic(c){const size=PREVIEW[dev.w+'x'+dev.h];if(!size)return rle(c.getContext('2d').getImageData(0,0,dev.w,dev.h).data,dev.w,dev.h);const[w,h]=size,p=crush(canvas(w,h,x=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h)})).getContext('2d').getImageData(0,0,w,h).data,n=w*h,v=new Uint32Array(p.buffer),o=[],put=i=>o.push(p[i*4+2],p[i*4+1],p[i*4],255);
 for(let i=0;i<n;){let k=1;while(i+k<n&&k<127&&v[i+k]===v[i])k++;if(k>1){o.push(k);put(i);i+=k;continue}const a=i++;while(i<n&&i-a<127&&!(i+1<n&&v[i]===v[i+1]))i++;o.push(128|i-a);for(let j=a;j<i;j++)put(j)}
 const b=new Uint8Array(20+o.length),d=new DataView(b.buffer);d.setUint32(0,0x400,true);d.setUint16(4,w,true);d.setUint16(6,h,true);d.setUint32(8,8+o.length,true);b.set([0xe0,0x21,0xa5,0x5a],12);d.setUint32(16,(n*4<<4|4)>>>0,true);b.set(o,20);return b}
async function build(id,notes,no){if(F(id).file)return kept(id);if(F(id).ext)return asset(`h/${F(id).ext}.face`);await ready1(id);if(dev.zepp){const k=dev.w===320?.625:dev.w<200?1:.675;return ZPK.build(id,F(id).name,+no,make(id,notes),still(id,Math.round(dev.w*k)),dev)}const {lua,im}=make(id,notes),files=[['lua/main.lua',enc(lua)]];for(const k in im)files.push([`lua/${k}.png`,await bytes(im[k])]);const pv=pickerPic(still(id));
 let h=0;for(const [n,b]of files){for(let i=0;i<b.length;i+=3)h=(Math.imul(h,31)+b[i])>>>0;h=(h+n.length)>>>0}return pack(files,no||String(167300000+h%600000),F(id).name,pv)}
let last;$('raw').onclick=async()=>{const e=P.save(last[1].replace(/[^\w]+/g,'-').toLowerCase()+'-'+dev.id+'.face','application/octet-stream',await b64(new Blob([last[0]])));$('dm').className=e?'err':'';$('dm').textContent=e||'Saved to Downloads. Open it with Gadgetbridge and tap Install.'};
const mine=id=>{S.mine=[id,...S.mine.filter(x=>x!==id)].slice(0,12);store()};
function done(title,text,o={}){$('dt').textContent=title;$('dm').textContent=text;$('dm').className=o.err?'err':'';$('steps').hidden=!o.steps;$('dstop').hidden=!o.stop;$('dagain').hidden=!o.again;$('dother').hidden=!o.other;$('dok').hidden=!!(o.err||o.steps);$('dagain').onclick=()=>{history.back();setTimeout(o.again,350)};$('dother').onclick=o.other;words($('done'));if(location.hash!=='#done')location.hash='done'}
// the long way round, for when the band can't be reached directly
async function deliver(bin,name,id){last=[bin,name];$('rawb').hidden=dev.id==='band9pro';let err='';try{err=P.save('band-face.zip','application/zip',await b64(wrapZip(bin,name)))}catch(e){err=String(e)}
 if(!err&&id)mine(id);done(err?'Couldn’t save the face':'Install with Mi Fitness',err||'The face is saved in Downloads as band-face.zip.',{err,steps:!err})}
const getText=t=>{$('get').firstElementChild.textContent=t},getBar=p=>$('get').style.setProperty('--done',p);
async function install(id,name,file){const b=$('get');if(b.disabled)return;b.disabled=true;b.classList.add('busy');getText('Preparing…');await new Promise(r=>setTimeout(r,30));let bin=file;
 try{if(!P?.link){await deliver(bin||await build(id),name,id);return}
  const r=await DEVICE.send(id,file,(p,t)=>{getText(t||`Sending ${Math.round(p*100)}%`);getBar(p)});if(r==='setup')return;if(id)mine(id);done(`${name} is on your band`,r?'You can switch faces any time on My Device.':'It’s installed. Hold the screen on your band to choose it.')}
 catch(e){const other=async()=>{try{await deliver(bin||await build(id),name,id)}catch(x){toast(x.message)}};done('Not installed',e.message,{err:1,stop:e.busy,again:()=>install(id,name,file),...(dev.zepp?{}:{other})})}
 finally{b.disabled=false;b.classList.remove('busy');getBar(0);DEVICE.button()}}
$('get').onclick=()=>$('get').classList.contains('undo')?unput():install(face.id,face.name);$('getbin').onclick=()=>unput();
function unput(){const f=face,p=el('p','',f.file||MY(f.id)?'It stays in Made by me, so you can install it again.':'It stays in the gallery, so you can install it again.'),y=el('button','cta','Delete'),k=el('button','link','Keep it');y.style.background='var(--red)';k.onclick=()=>shut();y.onclick=()=>shut(async()=>{const b=$('get');b.disabled=true;b.classList.add('busy');getText('Deleting…');try{const r=await DEVICE.take(f.id);if(r!=='setup')toast(`${f.name} deleted from your band`)}catch(e){toast(e.message)}b.disabled=false;b.classList.remove('busy');DEVICE.button()});sheet(`Delete ${f.name} from your band?`,p,y,k)}$('dok').onclick=()=>history.back();$('dstop').onclick=()=>P.settings(dev.zepp?'zepp':'mi');
$('up').onclick=()=>{DEVICE.hangUp();if(!P.uploader()){$('dm').className='err';$('dm').textContent='The uploader couldn’t be opened directly. Open Mi Fitness and look for “Local watchface uploader”.'}};
$('mi').onclick=()=>{if(!P.openMiFitness()){$('dm').className='err';$('dm').textContent='Couldn’t open Mi Fitness. Open it from your home screen.'}};
// ---- faces from files: kept inside the app, and shown beside the ones made here
const HELD={},kept=id=>P?.kept?un(P.kept(id)):HELD[id]||new Uint8Array(),un=s=>Uint8Array.from(atob(s||''),c=>c.charCodeAt(0));
const fileFaces=()=>{for(let i=FACES.length;i--;)if(FACES[i].file)FACES.splice(i,1);FACES.unshift(...(S.files||[]).map(f=>({...f,cat:'Mine',file:1,desc:'You opened this one from a file.',acc:'#ffffff',opts:[]})))};
function dropFile(id){S.files=S.files.filter(f=>f.id!==id);S.fav=S.fav.filter(x=>x!==id);CARDS.delete(id);delete HELD[id];P?.drop?.(id);fileFaces();face=FACES.find(f=>!f.file);store();shelves()}
function shot(cv,f){let dead=false;cv.width=f.w;cv.height=f.h;const i=new Image();i.onload=()=>{if(!dead)cv.getContext('2d').drawImage(i,0,0,f.w,f.h)};i.src=f.pic;return{H:{pointer(){},tick(){},render(){}},step(){},stop(){dead=true}}}
// the picture a face carries for the band's own chooser: runs of 4-byte (BGRA) or 3-byte (565 + alpha) pixels
function facePic(u){const d=new DataView(u.buffer,u.byteOffset,u.length),p=d.getUint32(32,true),w=d.getUint16(p+4,true),h=d.getUint16(p+6,true),n=w*h,B=(d.getUint32(p+16,true)>>>4)/n;if(!n||n>4e5||d.getUint32(p+12,true)!==0x5aa521e0||B!==3&&B!==4)return null;const o=new Uint8ClampedArray(n*4);let i=p+20,k=0;
 const px=at=>{if(B===4){o[k++]=u[at+2];o[k++]=u[at+1];o[k++]=u[at]}else{const v=u[at]|u[at+1]<<8;o[k++]=(v>>11)*255/31;o[k++]=(v>>5&63)*255/63;o[k++]=(v&31)*255/31}o[k++]=255};
 while(k<n*4&&i<u.length){const c=u[i++],m=c&127;if(!m)break;if(c&128){for(let j=0;j<m&&k<n*4;j++,i+=B)px(i)}else{for(let j=0;j<m&&k<n*4;j++)px(i);i+=B}}
 return canvas(w,h,c=>c.putImageData(new ImageData(o,w,h),0,0))}
async function unzip(u){const d=new DataView(u.buffer,u.byteOffset,u.length),out=[];let e=u.length-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('That zip file is damaged');let c=d.getUint32(e+16,true);const N=d.getUint16(e+10,true);let sum=0;
 for(let i=0;i<N&&c+46<=u.length&&d.getUint32(c,true)===0x02014b50;i++){const how=d.getUint16(c+10,true),z=d.getUint32(c+20,true),full=d.getUint32(c+24,true),nl=d.getUint16(c+28,true),at=d.getUint32(c+42,true),name=new TextDecoder().decode(u.subarray(c+46,c+46+nl));c+=46+nl+d.getUint16(c+30,true)+d.getUint16(c+32,true);if(full<300||!/\.(face|bin|zip)$/i.test(name)||full>3e7||(sum+=full)>1.5e8)continue;
  const s=at+30+d.getUint16(at+26,true)+d.getUint16(at+28,true),raw=u.subarray(s,s+z);let b=raw;if(how===8)b=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else if(how)continue;out.push([name,b])}return out}
const isFace=u=>u.length>300&&new DataView(u.buffer,u.byteOffset,u.length).getUint32(0,true)===0x1234a55a,isZip=u=>u.length>22&&u[0]===0x50&&u[1]===0x4b;
function addFace(u,name){const d=new DataView(u.buffer,u.byteOffset,u.length),p=d.getUint32(32,true),w=p+8<u.length?d.getUint16(p+4,true):0,h=p+8<u.length?d.getUint16(p+6,true):0,T=(a,b)=>new TextDecoder().decode(u.subarray(a,b)).replace(/\0.*$/s,''),B=BANDS.find(b=>b.w===w&&b.h===h&&(b===dev||dev.w!==w||dev.h!==h))||BANDS.find(b=>String([w,h])===String(PREVIEW[b.w+'x'+b.h]));
 const fit=w===dev.w&&h===dev.h||String([w,h])===String(PREVIEW[dev.w+'x'+dev.h]);if(!fit)return{bad:B?`made for ${B.name}, not ${dev.name}`:`not made for ${dev.name}`};
 const no=T(0x28,0x68).trim(),was=FACES.find(f=>f.no&&f.no===no);if(was&&!was.file)return{f:was};const id=was?.id||'im-'+Date.now().toString(36)+(S.files||[]).length;if(!was&&(S.files||[]).length>=40)return{bad:'too many: you can keep 40 faces from files. Remove one first'};
 let pv=null;try{pv=facePic(u)}catch{}const pic=canvas(204,Math.round(204*dev.h/dev.w),c=>{c.fillStyle='#000';c.fillRect(0,0,204,600);c.imageSmoothingQuality='high';if(pv)c.drawImage(pv,0,0,204,Math.round(204*dev.h/dev.w));else{c.fillStyle='#fff';c.textAlign='center';c.font='700 78px UI';c.fillText('10',102,130);c.fillText('09',102,206)}}).toDataURL('image/jpeg',.88);
 if(P?.keepFace){let s='';for(let i=0;i<u.length;i+=32766)s+=btoa(String.fromCharCode(...u.subarray(i,i+32766)));if(!P.keepFace(id,s))return{bad:'too big for the space left on your phone'}}else HELD[id]=u;
 const nice=T(0x68,0xa8).replace(/[^\p{L}\p{N} .+'’&()-]/gu,'').trim()||name.split('/').pop().replace(/\.\w+$/,'').replace(/[_-]+/g,' ')||'Watch face',f={id,name:nice.slice(0,30),no,w:dev.w,h:dev.h,pic};S.files=[f,...(S.files||[]).filter(x=>x.id!==id)];CARDS.delete(id);fileFaces();return{f:F(id)}}
$('c-file').onclick=()=>pick('*/*',async file=>{try{const u=new Uint8Array(await file.arrayBuffer());let L=[];if(isFace(u))L=[[file.name,u]];else if(isZip(u)){for(const [n,b]of await unzip(u)){if(isFace(b))L.push([n,b]);else if(isZip(b))L.push(...(await unzip(b)).filter(x=>isFace(x[1])).map(x=>[n,x[1]]))}if(!L.length)return toast('There isn’t a watch face in that zip')}else return toast('That isn’t a .face or .zip file');
  const got=[];let bad='';for(const[n,b]of L){const r=addFace(b,/^(.*\/)?(face|main|watchface|resource)\.\w+$/i.test(n)?file.name:n);if(r.f)got.push(r.f);else bad=r.bad}store();shelves();if(!got.length)return toast((L.length>1?'These faces aren’t added: ':'That face isn’t added: ')+bad);if(got.length===1)openFace(got[0].id);else{setCat('Mine');toast(got.length+' faces added')}}catch(e){toast(e.message||'That file can’t be opened')}});
$('devpill').onclick=()=>$('c-band').click();shape();pickers();chips();

// ---- notes
function notes(){const l=$('notes');if(!l)return;l.textContent='';const g=el('div','list');
 S.notes.forEach((x,i)=>{const c=el('div','cell'),b=el('button','g'),w=el('input','sw');b.style.textAlign='left';if(x.off)b.style.opacity=.5;w.type='checkbox';w.checked=!x.off;w.setAttribute('aria-label','Put on band: '+(x.title||'Untitled'));w.onchange=()=>{x.off=!w.checked;store();notes();refresh()};b.append(el('b','',x.title.trim()||'Untitled'),el('small','',x.body.trim().slice(0,60).replace(/\s+/g,' ')||'Empty'));b.onclick=()=>openNote(i);c.append(b,w);g.append(c)});
 l.append(S.notes.length?g:el('div','empty','No notes yet'));const u=used(),p=u.length?layout(u,nsize(),S.plain).pages:[];$('stats').textContent=S.notes.length?`${u.length} of ${S.notes.length} go on the band, ${fmt(p.length)} ${p.length===1?'page':'pages'}`:''}
const count=()=>{const n=S.notes[cur];if(n)$('count').textContent=`${fmt(n.body.length)} characters`};
function openNote(i){cur=i;const n=S.notes[i];$('title').value=n.title;$('body').value=n.body;$('body').scrollTop=0;count();shutIsl();location.hash='edit'}
const addNote=(title,body)=>{S.notes.unshift({title,body});store();openNote(0)};
$('title').oninput=e=>{S.notes[cur].title=e.target.value;soon()};$('body').oninput=e=>{S.notes[cur].body=e.target.value;count();soon()};
$('del').onclick=()=>{const i=cur,[n]=S.notes.splice(i,1);cur=-1;store();history.back();if(n.title||n.body)toast('Note deleted','Undo',()=>{S.notes.splice(i,0,n);store();notes()})};
const text=async f=>{const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{return new TextDecoder('windows-1250').decode(b)}};
let got;function pick(type,fn){got=fn;$('file').accept=type;$('file').value='';$('file').click()}$('file').onchange=e=>{const f=e.target.files[0];if(f)got(f)};
function page(){const [,a,c]=L.list[0];pg=Math.max(1,Math.min(c,pg));const cv=$('cv');cv.width=dev.w;cv.height=dev.h;const x=cv.getContext('2d'),G=place('notes')||{k:1,x:0,y:0},A=accent(face.id),t=(s,z,X,Y,f,al)=>{x.font=`400 ${z*.97}px UI`;x.fillStyle=f;x.textBaseline='top';x.textAlign=al||'left';x.fillText(s,X,Y+z*.16,al?90:308)};x.fillStyle='#000';x.fillRect(0,0,dev.w,dev.h);x.setTransform(G.k,0,0,G.k,G.x,G.y);t(L.list[0][0],18,22,14,A);L.pages[pg-1].split('\n').forEach((s,i)=>t(s,L.size,14,46+i*L.lh,'#fff'));[[14,'Notes'],[119,pg+'/'+c],[224,'Close']].forEach(([X,s])=>{x.fillStyle='#1c1c1e';x.beginPath();x.roundRect(X,426,98,46,23);x.fill();t(s,20,X+49,437,'#fff','center')});$('pos').textContent=`${pg} of ${c}`;$('pb').disabled=pg<2;$('pn').disabled=pg>=c}
$('prev').onclick=()=>{document.activeElement?.blur();L=layout([S.notes[cur]],nsize(),S.plain);pg=1;page();location.hash='look'};$('pb').onclick=()=>{pg--;page()};$('pn').onclick=()=>{pg++;page()};
// ---- settings
seg($('theme'),[['auto','Automatic'],['light','Light'],['dark','Dark']],S.theme,v=>{S.theme=v;store();theme()});
$('flat').checked=S.flat;$('flat').onchange=e=>{S.flat=e.target.checked;store();theme();all('[data-g]').forEach(g=>g.relens())};
$('exp').onclick=async()=>{store();const e=P.save('band-studio-backup.json','application/json',await b64(new Blob([JSON.stringify({notes:S.notes,o:S.o,fav:S.fav,own:S.own||[]})])));toast(e?'Couldn’t save the backup':'Backup saved to Downloads')};
$('res').onclick=()=>pick('*/*',async f=>{try{const d=JSON.parse(await text(f));if(!Array.isArray(d.notes))throw 0;const have=new Set(S.notes.map(n=>n.title+'\n'+n.body)),add=d.notes.filter(n=>typeof n.title==='string'&&typeof n.body==='string'&&!have.has(n.title+'\n'+n.body)).map(n=>({title:n.title,body:n.body,off:!!n.off}));S.notes.push(...add);if(d.o&&typeof d.o==='object')S.o={...d.o,...S.o};if(Array.isArray(d.own)){const h=new Set((S.own||[]).map(o=>o.id));S.own=[...(S.own||[]),...d.own.filter(o=>/^my-[a-z0-9]+$/.test(o?.id)&&typeof o.name==='string'&&!h.has(o.id)).map(o=>({id:o.id,name:o.name.slice(0,20)}))];ownFaces()}store();shelves();toast(add.length===1?'1 note restored':`${add.length} notes restored`)}catch{toast('That isn’t a Band Studio backup')}});
// each part of the list is a card; lines that were cut by hand in the source flow again
$('about').onclick=()=>{const o=$('lic');if(!o.children.length)for(const part of $('lict').textContent.trim().split(/\n(?=# )/)){const [h,...r]=part.split('\n'),c=el('div','list licc');for(const t of r.join('\n').trim().split(/\n\s*\n/))c.append(el('p','',t.replace(/\s*\n\s*/g,' ')));o.append(el('p','lab',h.replace(/^# /,'')),c)}$('sub').querySelector('.scroll').dataset.y=$('sub').querySelector('.scroll').scrollTop;location.hash='lic'};
let subp='read';for(const k of['band','more'])$('c-'+k).onclick=()=>openSub(k,{band:'Your Band',more:'More'}[k]);function openSub(k,t){{subp=k;$('sh').textContent=t;all('[data-s]').forEach(e=>e.hidden=e.dataset.s!==k);$('sub').querySelector('.scroll').scrollTop=0;location.hash='sub'}}
// ---- choices open in the app's own sheet, so they always match its look
let after,isle=false;const islandSheet=(...a)=>{isle=true;shutIsl();sheet(...a)};function sheet(title,...nodes){$('pick').classList.toggle('isle',isle);isle=false;$('pt').textContent=title;const b=$('pbd');b.textContent='';b.append(...nodes);words($('pick'));location.hash='pick'}
let gone1=false;const shut=f=>{after=f;gone1=!!f;history.back()};
function choose(title,list,val,set){const l=el('div','list');for(const[v,t]of list){const c=el('button','cell'),k=el('span','tick');c.append(el('span','g',t),k);if(String(v)===String(val))k.innerHTML='<svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';c.setAttribute('aria-pressed',String(v)===String(val));c.onclick=()=>shut(()=>set(v));l.append(c)}sheet(title,l);requestAnimationFrame(()=>l.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'}))}
document.addEventListener('click',e=>{const c=e.target.closest?.('.cell'),q=c?.querySelector('select');if(!q||q.disabled)return;e.preventDefault();choose(c.firstElementChild.firstChild?.textContent||'',[...q.options].map(o=>[o.value,o.textContent]),q.value,v=>{q.value=v;q.dispatchEvent(new Event('change'))})});
// ---- navigation
const pager=$('pager');
const ORDER=[0,3,1,2];// left to right: Home, Workouts, Face Gallery, My Device
function mark(t){if(t===tab)return;const was=tab,x=ORDER.indexOf(t);tab=t;for(const n of ORDER)$('t'+n).classList.toggle('on',n===t);$('blob').style.setProperty('--i',x);for(const n of ORDER)$('t'+n).getAnimations().forEach(a=>a.id==='tab'&&a.cancel());if(was>=0&&!calm.matches){const d=x>ORDER.indexOf(was)?1:-1;$('t'+was).animate([{visibility:'visible',opacity:1,transform:'none'},{visibility:'visible',opacity:0,transform:`translateX(${-46*d}px) scale(.985)`}],{duration:190,easing:'cubic-bezier(.4,0,.9,.6)',id:'tab'});$('t'+t).animate([{opacity:0,transform:`translateX(${64*d}px) scale(.985)`},{opacity:1,transform:'none'}],{duration:480,delay:190,easing:'cubic-bezier(.16,.84,.24,1)',fill:'backwards',id:'tab'})}DEVICE.seen(t===2);all('#tabs button').forEach(b=>b.setAttribute('aria-current',+b.dataset.t===t?'page':'false'))}
const go=mark;
function route(){const h=location.hash.slice(1),was=base;if(h==='lic'||h==='sub'&&!$('lic').hidden&&subp){const L=h==='lic',c=$('sub').querySelector('.scroll');$('sh').textContent=L?'Licenses':{more:'More',band:'Your Band'}[subp]||$('sh').textContent;all('[data-s]').forEach(e=>e.hidden=e.dataset.s!==(L?'lic':subp));c.scrollTop=L?0:+c.dataset.y||0;if(!calm.matches)c.animate([{opacity:0,transform:`translateX(${L?60:-60}px)`},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,.84,.24,1)'})}if(h==='pick'){$('pick').hidden=false;return}if(!$('pick').hidden){$('pick').hidden=true;const f=after;after=null;f?.()}if(h==='setup')base='setup';else if(h==='workout')base='wo';else if(h==='picture')base='pic';else if(h==='face')base='detail';else if(h==='edit'||h==='look')base=S.notes[cur]?'edit':'root';else if(h==='sub'||h==='lic')base='sub';else if(h!=='done')base='root';
 $('detail').classList.toggle('on',base==='detail');$('edit').classList.toggle('on',base==='edit');$('sub').classList.toggle('on',base==='sub');$('setup').classList.toggle('on',base==='setup');{const a=/^(wo|pic)$/.test(base),b=/^(wo|pic)$/.test(was);$('wo').classList.toggle('on',a);$('pic').classList.toggle('on',base==='pic');if(a!==b)PHONE.page(a);if(base==='pic'&&was!=='pic')PHONE.picPage()}$('root').classList.toggle('back',base!=='root');$('look').hidden=h!=='look';$('done').hidden=h!=='done';
 if(base==='detail'&&(was!=='detail'||!live)&&!gone())detail();if((base!=='detail'||gone())&&live){live.stop();live=null}if(base==='root'&&was!=='root'){store();setTimeout(()=>{if(base==='root'){notes();shelves()}},was==='boot'?0:440)}}
all('#tabs button').forEach(b=>b.onclick=()=>{const t=+b.dataset.t;if(t===tab)$('t'+t).firstElementChild.scrollTo({top:0,behavior:'smooth'});else go(t)});all('[data-back]').forEach(b=>b.onclick=()=>history.back());all('.veil').forEach(v=>v.onclick=e=>{if(e.target===v)history.back()});
addEventListener('pointerdown',e=>{if(e.target.closest?.('button,.sw,select'))P?.haptic?.()},{passive:true});
// popups grow out of the button that opened them, land in the middle, and shrink back into it
let tap=null;addEventListener('click',e=>{const b=e.target.closest?.('button,.cell,label,.sw');if(b){const r=b.getBoundingClientRect();tap={x:r.left,y:r.top,w:r.width,h:r.height,t:performance.now()}}},true);
const calm=matchMedia('(prefers-reduced-motion:reduce)'),SPRING='cubic-bezier(.3,1.32,.42,1)';
function morph(box,from,out){const r=box.getBoundingClientRect(),o=from||{x:r.left+r.width*.09,y:r.top+r.height*.09,w:r.width*.82,h:r.height*.82},a={transform:`translate(${o.x+o.w/2-r.left-r.width/2}px,${o.y+o.h/2-r.top-r.height/2}px) scale(${Math.max(.04,o.w/r.width)},${Math.max(.04,o.h/r.height)})`,opacity:from?.6:0},b={transform:'none',opacity:1};
 for(const k of box.children)k.animate(out?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:out?110:380,fill:out?'forwards':'none'});return box.animate(out?[b,{...a,opacity:0}]:[a,{opacity:1,offset:.3},b],{duration:out?240:480,easing:out?'cubic-bezier(.5,0,.8,.4)':SPRING,fill:out?'forwards':'none'})}
// a sheet that is the island itself: the black pill at the top stretches down into it, and shrinks back
function grow(box,out){const r=box.getBoundingClientRect(),x=(r.width-112)/2,pill=`inset(0px ${x}px ${Math.max(0,r.height-34)}px ${x}px round 17px)`,mid=`inset(0px ${x*.42}px ${r.height*.55}px ${x*.42}px round 34px)`,full='inset(0px 0px 0px 0px round 44px)',L=[...box.children].flatMap(c=>c.id==='pbd'||c.classList.contains('g-pbd')?[...c.children]:[c]);
 if(out){for(const k of L)k.animate([{opacity:1,filter:'none'},{opacity:0,filter:'blur(8px)'}],{duration:200,fill:'forwards'});return box.animate([{clipPath:full},{clipPath:mid,offset:.5},{clipPath:pill,opacity:1,offset:.88},{clipPath:pill,opacity:0}],{duration:480,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'})}
 L.forEach((k,i)=>k.animate([{opacity:0,filter:'blur(12px)',transform:'translateY(-18px) scale(.92)'},{opacity:1,filter:'none',transform:'none'}],{duration:520,delay:190+i*70,easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards'}));
 box.animate([{transform:'none'},{transform:'none',offset:.45},{transform:'scale(1.018,1.035)',offset:.68},{transform:'none'}],{duration:780,easing:'ease-in-out'});return box.animate([{clipPath:pill},{clipPath:mid,offset:.3},{clipPath:full}],{duration:640,easing:'cubic-bezier(.3,.1,.2,1)'})}
for(const v of all('.veil')){let was=false,from=null;const box=v=>v.querySelector('.sheet');new MutationObserver(()=>{const now=!v.hidden;if(now===was)return;was=now;const isl1=v.classList.contains('isle');if(isl1&&(now||$('toast').hidden))setTimeout(()=>P?.island?.(now),now?0:calm.matches?0:460);if(calm.matches)return;if(now){if(isl1){grow(box(v));v.animate([{backgroundColor:'#0000'},{}],{duration:420});return}from=tap&&performance.now()-tap.t<900?tap:null;morph(box(v),from);v.animate([{backgroundColor:'#0000'},{}],{duration:260})}
 else{const to=gone1?null:from;gone1=false;if(v.id==='look'||gone())return;const g=v.cloneNode(true);g.querySelectorAll('[id]').forEach(e=>e.classList.add('g-'+e.id));g.classList.add('leaving');g.hidden=false;g.setAttribute('aria-hidden','true');g.inert=true;document.body.append(g);(isl1?grow(box(g),true):morph(box(g),to,true)).onfinish=()=>g.remove();g.animate([{},{backgroundColor:'#0000'}],{duration:isl1?440:240,fill:'forwards'});setTimeout(()=>g.remove(),600)}}).observe(v,{attributes:true,attributeFilter:['hidden']})}
addEventListener('hashchange',route);document.addEventListener('visibilitychange',()=>{if(document.hidden)store()});
window.takeShared=()=>{const t=P?.shared();if(t){face=F('notepad');location.hash='face';addNote(t.trim().split('\n')[0].slice(0,40),t)}};
window.studio={FACES,BANDS,setDev,ready1,build,still,start,make};
(async()=>{if(location.hash)history.replaceState(null,'',location.pathname);theme();await Promise.all(['300 20px UI','400 20px UI','600 20px UI','700 20px UI','800 20px UI','900 20px UI'].map(f=>document.fonts.load(f,'389'.includes(f[0])?'0':'Aș0'))).catch(()=>{});try{const p=localStorage.getItem('band-photo');if(p)photo=await readPhoto(p)}catch{}ownFaces();fileFaces();await ownPics();$('newface').onclick=newFace;tab=-1;mark(0);notes();shelves();heroStart();takeShared();DEVICE.start();window.ready=1})();
