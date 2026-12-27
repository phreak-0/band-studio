// ---- Amazfit watches (Zepp OS): their own packets and sign-in, behind the same calls as the Xiaomi bands
const ZEPP=(()=>{
const {cat,hex,unhex,enc}=LINK,u8=a=>Uint8Array.from(a),utf=s=>new TextEncoder().encode(s),str=b=>new TextDecoder().decode(b),z=s=>cat(utf(s||''),[0]),n16=n=>[n&255,n>>8&255],n32=n=>[n&255,n>>>8&255,n>>>16&255,n>>>24&255],r32=(b,i)=>(b[i]|b[i+1]<<8|b[i+2]<<16|b[i+3]<<24)>>>0,rs32=(b,i)=>r32(b,i)|0;
const err=(m,code)=>Object.assign(Error(m),{code}),nap=ms=>new Promise(r=>setTimeout(r,ms));
const CT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?n>>>1^0xEDB88320:n>>>1;return n>>>0}),crc=b=>{let c=-1;for(const x of b)c=c>>>8^CT[(c^x)&255];return~c>>>0};
// AES-128 both ways, whole blocks
const mulx=a=>(a<<1^(a&128?27:0))&255,SB=new Uint8Array(256),IS=new Uint8Array(256);{let p=1,q=1;do{p=(p^p<<1^(p&128?283:0))&255;q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;SB[p]=(q^(q<<1|q>>7)^(q<<2|q>>6)^(q<<3|q>>5)^(q<<4|q>>4)^99)&255}while(p!==1);SB[0]=99;SB.forEach((v,i)=>IS[v]=i)}
function keys(k){const w=[...k];for(let i=16,rc=1;i<176;i+=4){let t=w.slice(i-4,i);if(i%16===0){t=[SB[t[1]]^rc,SB[t[2]],SB[t[3]],SB[t[0]]];rc=mulx(rc)}for(let j=0;j<4;j++)w[i+j]=w[i-16+j]^t[j]}return w}
const gm=(a,b)=>{let r=0;for(;b;b>>=1,a=mulx(a))if(b&1)r^=a;return r};
function aes(key,m,back){const w=keys(key),o=new Uint8Array(m.length);for(let q=0;q<m.length;q+=16){let s=[...m.slice(q,q+16)];const add=r=>{s=s.map((x,i)=>x^w[r*16+i])},mix=(a,b,c,d)=>{for(let i=0;i<16;i+=4){const t=s.slice(i,i+4);for(let j=0;j<4;j++)s[i+j]=gm(t[j],a)^gm(t[(j+1)%4],b)^gm(t[(j+2)%4],c)^gm(t[(j+3)%4],d)}};
  if(!back){add(0);for(let r=1;r<11;r++){s=s.map((_,i)=>SB[s[(i+(i%4)*4)%16]]);if(r<10)mix(2,3,1,1);add(r)}}else{add(10);for(let r=9;r>=0;r--){s=s.map((_,i)=>IS[s[(i-(i%4)*4+16)%16]]);add(r);if(r)mix(14,11,13,9)}}o.set(s,q)}return o}
// key exchange on the NIST curve B-163: numbers are polynomials over GF(2)
const B1=1n,P=(1n<<163n)|0xc9n,CB=0x20a601907b8c953ca1481eb10512f78744a3205fdn,GX=0x3f0eba16286a2d57ea0991168d4994637e8343e36n,GY=0x0d51fbc6c71a0094fa2cdd545b11c5c0c797324f1n,N=0x40000000000000000000292fe77e70c12a4234c33n;
const deg=a=>a.toString(2).length-1,red=a=>{for(let d=deg(a);d>=163;d=deg(a))a^=P<<BigInt(d-163);return a},mul=(a,b)=>{let r=0n;while(b){if(b&B1)r^=a;b>>=B1;a<<=B1;if(a>>163n)a^=P}return r},inv=a=>{let u=red(a),v=P,g=1n,h=0n;while(u!==1n){let d=deg(u)-deg(v);if(d<0){[u,v]=[v,u];[g,h]=[h,g];d=-d}u^=v<<BigInt(d);g^=h<<BigInt(d)}return red(g)};
const dbl=p=>{if(!p||!p[0])return null;const[x,y]=p,l=x^mul(y,inv(x)),X=mul(l,l)^l^1n;return[X,mul(x,x)^mul(l^1n,X)]},addP=(p,q)=>{if(!p)return q;if(!q)return p;if(p[0]===q[0])return p[1]===q[1]?dbl(p):null;const l=mul(p[1]^q[1],inv(p[0]^q[0])),X=mul(l,l)^l^p[0]^q[0]^1n;return[X,mul(l,p[0]^X)^X^p[1]]},times=(k,p)=>{let r=null;for(let i=deg(k);i>=0;i--){r=dbl(r);if(k>>BigInt(i)&1n)r=addP(r,p)}return r};
const big=b=>[...b].reduceRight((a,x)=>a<<8n|BigInt(x),0n),bytes=(v,n)=>u8(Array.from({length:n},(_,i)=>Number(v>>BigInt(i*8)&255n)));
const priv=b=>{const k=big(b)&((1n<<162n)-1n);return k|1n<<161n},pub=k=>{const p=times(k,[GX,GY]);return cat(bytes(p[0],24),bytes(p[1],24))},onCurve=([x,y])=>(mul(y,y)^mul(x,y))===(mul(mul(x,x),x)^mul(x,x)^CB),share=(k,b)=>{const p=[big(b.slice(0,24)),big(b.slice(24,48))];if(!onCurve(p))throw err('The watch sent a wrong key','refused');return bytes(times(k,p)[0],24)};
// services on the watch, by number; these are sent encrypted unless the watch says otherwise
const S={list:0,http:1,weather:14,link:21,steps:22,find:26,heart:29,note:30,face:35,battery:41,auth:130,apps:160},LOCK=new Set([S.http,S.find,S.note,S.face,S.apps]);
const MINE=[8600000,8699999],isMine=c=>c>=MINE[0]&&c<=MINE[1];
const when=(d,sec)=>u8([...n16(d.getFullYear()),d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes(),...(sec?[d.getSeconds(),d.getDay()||7,0,0]:[]),0,-d.getTimezoneOffset()/15&255]);
const two=n=>String(n).padStart(2,0),wall=s=>{const d=new Date(s*1000);return`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`},iso=s=>{const o=-new Date(s*1000).getTimezoneOffset(),a=Math.abs(o);return wall(s).replace(' ','T')+(o<0?'-':'+')+two(a/60|0)+two(a%60)};
class Watch{
 constructor(o){Object.assign(this,{write:o.write,on:o.on||(()=>{}),keys:o.keys,name:o.name||'Amazfit',T:o.timeout||8000,max:o.mtu||20,part:20,kind:'zepp',h:0,rx:null,wait:[],lock:new Map(),nv:4,ready:false,w:null})}
 // one message, cut into pieces; the locked kind is padded and encrypted with a key that changes every time
 send(ep,body,lock=this.lock.get(ep)??LOCK.has(ep)){body=u8(body);const n=body.length,h=this.h=this.h+1&255;let d=body;if(lock){const len=Math.ceil((n+8)/16)*16,p=new Uint8Array(len);p.set(body);p.set(n32(this.seq),n);this.seq=this.seq+1>>>0;p.set(n32(crc(p.slice(0,n+4))),n+4);d=aes(this.key.map(x=>x^h),p)}
  let i=0,c=0;do{const head=c?5:11,k=Math.min(d.length-i,this.part-head),end=i+k>=d.length;this.write(cat([3,(lock?8:0)|(c?0:1)|(end?6:0),0,h,c&255],c?[]:[...n32(n),...n16(ep)],d.slice(i,i+k)),'16');i+=k;c++}while(i<d.length)}
 feed(d,ch){try{if(ch==='17')this.piece(d);else if(ch==='31')this.fw?.(d);else if(ch==='04')this.meta?.(d);else if(ch==='05')this.data?.(d);else if(ch==='37')this.beat(d)}catch(e){this.on('odd',e.message)}}
 piece(d){if(d[0]!==3)return;const f=d[1],h=d[3],c=d[4];let i=5;if(f&1){const n=r32(d,5);this.rx={h,n,ep:d[9]|d[10]<<8,lock:!!(f&8),b:[]};i=11}const r=this.rx;if(!r||r.h!==h)return;r.b.push(d.slice(i));if(f&4)this.write(u8([4,0,h,1,c]),'17');if(!(f&2))return;this.rx=null;let b=cat(...r.b);if(r.lock){if(!this.key)return;b=aes(this.key.map(x=>x^h),b.slice(0,b.length>>4<<4),true)}this.got(r.ep,b.slice(0,r.n))}
 got(ep,b){const i=this.wait.findIndex(w=>w.ep===ep&&w.ok1(b));if(i>=0){const[w]=this.wait.splice(i,1);clearTimeout(w.t);w.ok(b);return}
  if(ep===S.link&&b[0]===3)this.send(ep,[4]);else if(ep===S.steps&&b[0]===7)this.walk(b.slice(1));else if(ep===S.http&&b[0]===1)this.http(b);else if(ep===S.face&&b[0]===255)this.on('msg',4);
  else if(ep===S.find){if(b[0]===0x11){this.send(ep,[0x12,1]);this.on('msg',2,17,enc([[4,[[5,0]]]]))}else if(b[0]===0x13)this.on('msg',2,17,enc([[4,[[5,1]]]]))}
  else if(ep===S.note&&b[0]===5){if(b[1]===3)this.on('msg',7,1,enc([[9,[[4,[[1,[[1,r32(b,2)]]]]]]]]));else if(b[1]===1)this.on('msg',7,2,u8([]));else if(b[1]===2)this.on('msg',7,5,u8([]))}else if(ep===S.battery&&b[0]===4)this.on('state',this.level(b))}
 ask(ep,body,ok1=()=>true,ms=this.T){if(this.dead)return Promise.reject(this.dead);return new Promise((ok,no)=>{const w={ep,ok1,ok,no,t:setTimeout(()=>{this.wait=this.wait.filter(x=>x!==w);no(err('The watch didn’t answer in time','silent'))},ms)};this.wait.push(w);this.send(ep,body)})}
 lost(e){const x=Object.assign(e||Error('The connection closed'),{code:'closed'});this.dead=x;this.ready=false;clearInterval(this.beatT);for(const w of this.wait){clearTimeout(w.t);w.no(x)}this.wait=[];this.stop?.(x)}
 // sign-in: both sides mix a fresh key with the one from the Zepp account
 async open(){let last;for(const k of this.keys)try{return await this.sign(k)}catch(e){last=e;if(e.code!=='key')throw e}throw last||err('No key','key')}
 async sign(k){const secret=unhex(k.replace(/^0x/i,'')),me=priv(crypto.getRandomValues(new Uint8Array(24)));if(secret.length!==16)throw err('That key has the wrong length','key');
  const a=await this.ask(S.auth,cat([4,2,0,2],pub(me)),b=>b[0]===16&&b[1]===4);if(a[2]!==1)throw err('The watch refused the sign-in','refused');const rnd=a.slice(3,19),sh=share(me,a.slice(19,67));this.seq=r32(sh,0);this.key=sh.slice(8,24).map((x,i)=>x^secret[i]);
  const b=await this.ask(S.auth,cat([5],aes(secret,rnd),aes(this.key,rnd)),b=>b[0]===16&&b[1]===5);if(b[2]===0x25)throw err('The key doesn’t fit this watch','key');if(b[2]!==1)throw err('The watch refused the sign-in','refused');
  this.clock();try{const m=await this.ask(S.link,[1],b=>b[0]===2,3000);this.part=Math.max(20,Math.min(this.max,m[1]|m[2]<<8))}catch(e){if(e.code==='closed')throw e}
  try{const l=await this.ask(S.list,[3],b=>b[0]===4);for(let i=0,p=3;i<(l[1]|l[2]<<8)&&p+2<l.length;i++,p+=3)if(l[p+2]<2)this.lock.set(l[p]|l[p+1]<<8,!!l[p+2])}catch(e){if(e.code==='closed')throw e}
  try{const c=await this.ask(S.note,[1],b=>b[0]===2,4000);this.nv=c[1];if(this.nv>=5){const n=c[6]|c[7]<<8;this.pics=!!c[8+n];this.nkey=!!c[9+n]}}catch(e){if(e.code==='closed')throw e}
  this.ready=true;return k}
 clock(d=new Date()){this.write(when(d,true),'2b')}
 level(b){return{level:b[2],charging:b[3]===1}}
 async battery(){return this.level(await this.ask(S.battery,[3],b=>b[0]===4))}
 state(){return this.battery()}
 async info(){return{model:this.name,firmware:'',serial:''}}
 walk(b){if(b.length>=13)this.on('live',{steps:r32(b,1),metres:r32(b,5),kcal:r32(b,9)})}
 beat(d){if(d[1]>30&&d[1]<240)this.on('live',{heart:d[1]})}
 live(on){clearInterval(this.beatT);this.send(S.steps,[5,on?1:0]);this.send(S.heart,[4,on?1:0]);if(on){this.beatT=setInterval(()=>this.send(S.heart,[4,2]),10000);this.ask(S.steps,[3],b=>b[0]===4,4000).then(b=>this.walk(b.slice(2)),()=>{})}}
 find(on){this.send(S.find,[on?3:6])}
 foundPhone(){this.send(S.find,[0x14])}
 // records: ask from a moment on, collect the numbered pieces, check them. They stay on the watch, so the Zepp app gets them too
 fetch(type,since){if(this.dead)return Promise.reject(this.dead);return new Promise((ok,no)=>{let t,buf=[],n=-1,from=0,size=0,out=null;const end=(f,x)=>{clearTimeout(t);this.meta=this.data=this.stop=null;f(x)},tick=()=>{clearTimeout(t);t=setTimeout(()=>end(no,err('A record didn’t arrive','silent')),this.T)};this.stop=e=>end(no,e);
  this.data=d=>{tick();if(d[0]!==(n+1&255)){n=NaN;return}n=d[0];buf.push(d.slice(1))};
  this.meta=d=>{if(d[0]!==16)return;tick();if(d[1]===1){if(d[2]!==1)return end(ok,null);size=r32(d,3);const y=d[7]|d[8]<<8;from=y>2000?new Date(y,d[9]-1,d[10],d[11],d[12]).getTime()/1000:0;if(!size){this.write(u8([3,9]),'04');return}this.write(u8([2]),'04')}
   else if(d[1]===2){const b=cat(...buf);if(d[2]===1&&n===n&&(d.length<7||crc(b)===r32(d,3)))out={from,b};this.write(u8([3,9]),'04')}else if(d[1]===3)end(ok,out)};
  tick();this.write(cat([1,type],when(new Date(since*1000))),'04')})}
 async all(type,since,step){const l=[];for(let i=0,t=since;i<6;i++){const r=await this.fetch(type,t);if(!r||!r.b.length)break;l.push(r);const e=r.from+Math.floor(r.b.length/step)*60;if(e<=t||e>Date.now()/1000-60)break;t=e}return l}
 async health(){const since=new Date().setHours(0,0,0,0)/1000-6*3600,o={kind:'minutes',start:since,steps:[],heart:[],spo2:[],stress:[],metres:0,kcal:0},zz=[],go=async f=>{try{await f()}catch(e){if(e.code==='closed')throw e}};
  await go(async()=>{for(const r of await this.all(1,since,8))for(let i=0;i+8<=r.b.length;i+=8){const t=r.from+i/8*60,[k,,st,hr,,,deep,rem]=r.b.slice(i,i+8);if(st)o.steps.push([t,st]);if(hr>30&&hr<250)o.heart.push([t,hr]);if(k===120)zz.push([t,(rem&127)>55?'rem':(deep&127)>42?'deep':'light'])}});
  await go(async()=>{for(const r of await this.all(0x13,since,1))r.b.forEach((v,i)=>{if(v<=100)o.stress.push([r.from+i*60,v])})});
  await go(async()=>{const r=await this.fetch(0x25,since);if(r&&r.b[0]===2)for(let i=1;i+65<=r.b.length;i+=65){const v=r.b[i+4]&127;if(v>50&&v<=100)o.spo2.push([r32(r.b,i),v])}});
  o.start=new Date().setHours(0,0,0,0)/1000;const out=[o];
  // minutes asleep, joined into nights; short breaks count as awake
  let g=null;const nights=[];for(const[t,k]of zz){if(!g||t-g.end>3600)nights.push(g={start:t,end:t,seg:[]});const s=g.seg[g.seg.length-1];if(s&&t-s[1]>0)g.seg.push([s[1],t,'awake']);const q=g.seg[g.seg.length-1];if(q&&q[2]===k&&q[1]===t)q[1]=t+60;else g.seg.push([t,t+60,k]);g.end=t+60}
  for(const q of nights){const m=k=>Math.round(q.seg.filter(x=>x[2]===k).reduce((a,x)=>a+x[1]-x[0],0)/60),r={kind:'sleep',start:q.start,end:q.end,seg:q.seg,deep:m('deep'),light:m('light'),rem:m('rem'),awake:m('awake')};r.total=r.deep+r.light+r.rem;if(r.total>=30)out.push(r)}return out}
 async workouts(){return[]}async alarms(){return null}async setting(){return u8([])}async change(){throw err('Not on this watch','no')}
 // faces: numbers only, the watch keeps the names to itself
 async faces(){const l=await this.ask(S.face,[5],b=>b[0]===6),c=await this.ask(S.face,[9],b=>b[0]===10),now=r32(c,1);if(l[1]!==1)return[];return Array.from({length:l[2]},(_,i)=>r32(l,3+i*4)).map(v=>({id:String(v),name:'',on:v===now,own:isMine(v),color:'',show:[]}))}
 async show(id){for(let i=0;i<3;i++){await this.ask(S.face,cat([7],n32(+id)),b=>b[0]===8,4000).catch(e=>{if(e.code==='closed')throw e});if((await this.faces()).some(f=>f.id===String(id)&&f.on))return true;await nap(this.T/10)}return false}
 async remove(id){this.send(S.apps,cat([2,1,3],new Uint8Array(13),n32(+id)));await nap(this.T/8)}
 async flash(id,bin,tell=()=>{}){let left=0;const step=(ok1,go,ms=this.T*2)=>new Promise((ok,no)=>{let t;const end=(f,x)=>{clearTimeout(t);this.stop=null;f(x)},tick=()=>{clearTimeout(t);t=setTimeout(()=>end(no,err('The watch stopped answering during the transfer','silent')),ms)};this.stop=e=>end(no,e);this.fw=d=>{if(d[0]!==16)return;tick();if(d[1]===0xd4&&d.length>=6){const r=ok1(d,true);if(r)end(ok,d);return}if(d[2]!==1)return end(no,err(d[1]===0xd3&&d[2]===0x47?'Your watch is full. Remove a face and try again.':d[1]===0xd2&&d[2]===0x22?'The watch’s battery is too low for this. Charge it first.':'The watch didn’t want the face (code '+d[1].toString(16)+'/'+d[2].toString(16)+')','no'));if(ok1(d))end(ok,d)};tick();go()});
  const put=(b,ch='31')=>this.write(u8(b),ch),is=c=>d=>d[1]===c;try{
  const p=await step(is(0xd0),()=>put([0xd0])),size=p[4]|p[5]<<8;if(!size)throw err('The watch didn’t start the transfer','no');
  await step(is(0xd2),()=>put([0xd2,8,...n32(bin.length),...n32(crc(bin)),...n16(size),0,255]));
  const chunk=at=>{if(at>=bin.length)return put([0xd5]);for(let i=at,e=Math.min(bin.length,at+size);i<e;i+=this.max)this.write(bin.slice(i,Math.min(e,i+this.max)),'32')};
  await step(d=>{if(d[1]===0xd3){chunk(0);return false}if(d[1]===0xd4){const at=r32(d,2);left=at;tell(Math.min(1,at/bin.length));chunk(at);return false}return d[1]===0xd5},()=>put([0xd3,1]),this.T*5);
  await step(is(0xd6),()=>put([0xd6]),this.T*5)}finally{this.fw=null}tell(1);
  for(let i=0;i<20;i++){await nap(this.T/16);let l=[];try{l=await this.faces()}catch(e){if(e.code==='closed')throw e}if(l.some(f=>f.id===String(id)))return this.show(id)}throw err('The face was sent, but the watch didn’t keep it. It may be full.','lost')}
 async upload(){}
 // ---- from the phone
 note(n){this.send(S.note,cat([3],n32(n.id),[250,0],z(n.pkg||'app.bandnotes'),z(n.title),z(cutTo(n.text,500)),z(n.app||''),[0],this.nv>=5?[0]:[],this.pics?[0]:[],this.nkey?z(n.key||''):[]))}
 unnote(l){for(const n of l)this.send(S.note,cat([3],n32(n.id),[250,2,0,0,0,0,0]))}
 call(name,number){this.send(S.note,cat([3,0,0,0,0,3,0,0],z(name||'Incoming call'),[0,0],z(number||''),[0]))}
 callEnd(){this.send(S.note,cat([3,0,0,0,0,3,2,0],z(''),[0,0],z(''),[0]))}
 iconOk(){}music(){}cities(){}dropCities(){}
 // the watch asks for the weather page by page, as if from the internet; the phone answers from its own forecast
 weather(w){this.w=w;this.send(S.weather,cat([9,2,0,0,0],z('1.234,-5.678,xiaomi_accu:'+w.key.replace(/\D/g,'')),z(w.place)))}
 http(b){const id=b[1],e1=b.indexOf(0,2),e2=b.indexOf(0,e1+1);let u;try{u=new URL(str(b.slice(e1+1,e2)))}catch{}const w=this.w,q=(k,d)=>+(u?.searchParams.get(k)||d),j=u&&w&&str(b.slice(2,e1))==='GET'?page(u.pathname,w,q):null;if(!j)return this.send(S.http,[2,id,2,0,0,0,0]);const t=utf(JSON.stringify(j));this.send(S.http,cat([2,id,1,200],n32(t.length),t))}
 async sport(){return-1}sportOk(){}sportShow(){}gps(){}at(){}
}
const cutTo=(s,n)=>{s=String(s||'');while(utf(s).length>n)s=s.slice(0,-8);return s};
function page(p,w,q){const v=(value,unit)=>({unit,value:String(value)}),r=(a,b)=>({from:String(a),to:String(b)}),at=iso(w.at),air={aqi:String(w.aqi||''),co:'',no2:'',o3:'',pm10:'',pm25:'',pubTime:at,so2:''};
 if(p==='/weather/current')return{currentWeatherModel:{humidity:v(Math.round(w.hum),'%'),pressure:v(Math.round(w.hpa||1013),'mb'),pubTime:at,temperature:v(Math.round(w.temp),'℃'),uvIndex:String(Math.round(w.uv||0)),visibility:v('',''),weather:String(w.code),wind:{direction:v(w.dir||0,'°'),speed:v(w.wind||0,'km/h')}},aqiModel:air};
 if(p==='/weather/v2/forecast'){const d=w.days.slice(0,q('days',10));return{pubTime:at,humidity:[],temperature:d.map(x=>r(Math.round(x.min),Math.round(x.max))),weather:d.map((x,i)=>r(i?x.code:w.code,i?x.code:w.code)),windDirection:d.map(()=>r(w.dir||0,w.dir||0)),sunRiseSet:d.map(x=>r(wall(x.rise),wall(x.set))),windSpeed:d.map(()=>r(w.wind||0,w.wind||0)),moonRiseSet:{moonPhaseValue:[],moonRise:[]},airQualities:[]}}
 if(p==='/weather/forecast/hourly'){const h=w.hours.slice(0,q('hours',72)),m=f=>h.map(x=>String(f(x)));return{pubTime:at,weather:m(x=>x.code),temperature:m(x=>Math.round(x.temp)),humidity:m(x=>Math.round(x.hum??w.hum)),fxTime:h.map(x=>iso(x.t)),windDirection:m(x=>x.dir||0),windSpeed:m(x=>x.wind||0),windScale:h.map(x=>`${x.wind||0}-${x.wind||0}`)}}
 if(p==='/weather/alerts')return{alerts:[]};if(p==='/weather/index')return{pubTime:at,dataList:[]};return null}
// a face's number on the watch: one per face, always the same
const faceId=id=>{let h=0;for(const c of id)h=Math.imul(h,31)+c.charCodeAt(0)>>>0;return MINE[0]+h%(MINE[1]-MINE[0])};
return{Watch,aes,crc,priv,pub,share,times,big,onCurve,G:[GX,GY],faceId,isMine}})();
