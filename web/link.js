// ---- talking to the band itself: Bluetooth packets, sign-in with its key, and its health records
const LINK=(()=>{
const u8=a=>Uint8Array.from(a),cat=(...l)=>{const o=new Uint8Array(l.reduce((n,x)=>n+x.length,0));let p=0;for(const x of l){o.set(x,p);p+=x.length}return o},
 utf=s=>new TextEncoder().encode(s),str=b=>new TextDecoder().decode(b),hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),unhex=h=>u8(h.match(/../g)?.map(x=>parseInt(x,16))||[]),same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
// SHA-256 and HMAC
const frac=(n,p)=>{const x=Math.pow(n,p);return(x-Math.floor(x))*2**32|0},PR=[];for(let n=2;PR.length<64;n++)if(!PR.some(p=>n%p===0))PR.push(n);const K=PR.map(p=>frac(p,1/3)),H0=PR.slice(0,8).map(p=>frac(p,1/2));
function sha(m){const h=[...H0],n=m.length,d=new Uint8Array((n+9+63>>6)<<6),w=new Int32Array(64),v=new DataView(d.buffer);d.set(m);d[n]=128;v.setUint32(d.length-4,n*8);v.setUint32(d.length-8,n/2**29|0);const r=(x,k)=>x>>>k|x<<32-k;
 for(let o=0;o<d.length;o+=64){for(let i=0;i<16;i++)w[i]=v.getInt32(o+i*4);for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=w[i-16]+(r(a,7)^r(a,18)^a>>>3)+w[i-7]+(r(b,17)^r(b,19)^b>>>10)|0}
  let[a,b,c,e,f,g,j,l]=h;for(let i=0;i<64;i++){const t=l+(r(f,6)^r(f,11)^r(f,25))+(f&g^~f&j)+K[i]+w[i]|0,q=(r(a,2)^r(a,13)^r(a,22))+(a&b^a&c^b&c)|0;l=j;j=g;g=f;f=e+t|0;e=c;c=b;b=a;a=t+q|0}[a,b,c,e,f,g,j,l].forEach((x,i)=>h[i]=h[i]+x|0)}
 const o=new Uint8Array(32),q=new DataView(o.buffer);h.forEach((x,i)=>q.setInt32(i*4,x));return o}
function hmac(k,m){if(k.length>64)k=sha(k);const a=new Uint8Array(64).fill(54),b=new Uint8Array(64).fill(92);k.forEach((x,i)=>{a[i]^=x;b[i]^=x});return sha(cat(b,sha(cat(a,m))))}
// AES-128, one block at a time; counter mode and CCM on top
const SB=new Uint8Array(256);{let p=1,q=1;do{p=p^p<<1^(p&128?283:0);p&=255;q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;const x=q^(q<<1|q>>7)^(q<<2|q>>6)^(q<<3|q>>5)^(q<<4|q>>4);SB[p]=(x^99)&255}while(p!==1);SB[0]=99}
function aes(key){const w=[...key];for(let i=16,rc=1;i<176;i+=4){let t=w.slice(i-4,i);if(i%16===0){t=[SB[t[1]]^rc,SB[t[2]],SB[t[3]],SB[t[0]]];rc=rc<<1^(rc&128?283:0)}for(let j=0;j<4;j++)w[i+j]=w[i-16+j]^t[j]}
 const x2=a=>(a<<1^(a&128?27:0))&255;return b=>{let s=b.map((x,i)=>x^w[i]);for(let r=1;r<11;r++){const t=new Uint8Array(16);for(let i=0;i<16;i++)t[i]=SB[s[(i+(i%4)*4)%16]];if(r<10)for(let c=0;c<16;c+=4){const[a,d,e,f]=t.slice(c,c+4),z=a^d^e^f;t[c]=a^z^x2(a^d);t[c+1]=d^z^x2(d^e);t[c+2]=e^z^x2(e^f);t[c+3]=f^z^x2(f^a)}s=t.map((x,i)=>x^w[r*16+i])}return s}}
function ctr(key,iv,m){const e=aes(key),c=Uint8Array.from(iv),o=new Uint8Array(m.length);for(let i=0;i<m.length;i+=16){const k=e(c);for(let j=0;j<16&&i+j<m.length;j++)o[i+j]=m[i+j]^k[j];for(let j=15;j>=0&&!(c[j]=c[j]+1&255);j--);}return o}
function ccm(key,nonce,m){const e=aes(key),n=m.length,pad=new Uint8Array((n+15>>4)<<4);pad.set(m);let x=e(cat([10],nonce,[n>>16&255,n>>8&255,n&255]));for(let i=0;i<pad.length;i+=16)x=e(x.map((v,j)=>v^pad[i+j]));const s=e(cat([2],nonce,[0,0,0]));return cat(ctr(key,cat([2],nonce,[0,0,1]),m),x.slice(0,4).map((v,i)=>v^s[i]))}
function open(key,nonce,m){const e=aes(key);return ctr(key,cat([2],nonce,[0,0,1]),m.slice(0,-4))}
const MK=Array.from({length:64},(_,i)=>Math.floor(Math.abs(Math.sin(i+1))*2**32)|0),MR=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
function md5(m){const n=m.length,d=new Uint8Array((n+9+63>>6)<<6),v=new DataView(d.buffer);d.set(m);d[n]=128;v.setUint32(d.length-8,n*8>>>0,true);v.setUint32(d.length-4,n/2**29|0,true);let A=0x67452301,B=0xefcdab89|0,C=0x98badcfe|0,D=0x10325476;const w=new Int32Array(16);
 for(let o=0;o<d.length;o+=64){for(let i=0;i<16;i++)w[i]=v.getInt32(o+i*4,true);let a=A,b=B,c=C,e=D;for(let i=0;i<64;i++){let f,g;if(i<16){f=b&c|~b&e;g=i}else if(i<32){f=e&b|~e&c;g=5*i+1&15}else if(i<48){f=b^c^e;g=3*i+5&15}else{f=c^(b|~e);g=7*i&15}f=f+a+MK[i]+w[g]|0;const k=MR[(i>>4)*4+(i&3)];a=e;e=c;c=b;b=b+(f<<k|f>>>32-k)|0}A=A+a|0;B=B+b|0;C=C+c|0;D=D+e|0}
 const o=new Uint8Array(16),q=new DataView(o.buffer);[A,B,C,D].forEach((x,i)=>q.setInt32(i*4,x,true));return o}
// Protocol Buffers, kept as plain field lists so unknown fields survive a round trip
const vi=n=>{const o=[];n=Math.max(0,n);do{let b=n%128;n=Math.floor(n/128);if(n)b|=128;o.push(b)}while(n);return o};
const enc=l=>{const o=[];for(const[f,v]of l){if(v==null)continue;if(typeof v==='number'||typeof v==='boolean')o.push(...vi(f*8),...vi(+v));else if(v.float!=null){const b=new Uint8Array(4);new DataView(b.buffer).setFloat32(0,v.float,true);o.push(...vi(f*8+5),...b)}else{const b=typeof v==='string'?utf(v):v.wire!=null?v.fixed:(Array.isArray(v)?enc(v):v);o.push(...vi(f*8+(v.wire??2)),...(v.wire==null?vi(b.length):[]),...b)}}return u8(o)};
const dec=b=>{const o=[];let p=0;const rd=()=>{let v=0,m=1,x;do{if(p>=b.length)throw Error('short message');x=b[p++];v+=(x&127)*m;m*=128}while(x&128);return v};while(p<b.length){const t=rd(),f=Math.floor(t/8),w=t%8;if(w===0)o.push([f,rd()]);else if(w===2){const n=rd();if(p+n>b.length)throw Error('short message');o.push([f,b.slice(p,p+=n)])}else if(w===5||w===1){const n=w===5?4:8;o.push([f,{fixed:b.slice(p,p+=n),wire:w}])}else throw Error('bad message')}return o};
const get=(b,...path)=>{for(const f of path){if(!(b instanceof Uint8Array))return;const x=dec(b).filter(q=>q[0]===f).pop();if(!x)return;b=x[1]}return b};
const list=(b,f)=>b instanceof Uint8Array?dec(b).filter(x=>x[0]===f).map(x=>x[1]):[],set=(b,p,v)=>p.length===1?put(b,p[0],v):put(b,p[0],set(b&&get(b,p[0])||null,p.slice(1),v));
const put=(b,f,v)=>{const l=b?dec(b):[],i=l.findIndex(x=>x[0]===f);if(i<0)l.push([f,v]);else l[i]=[f,v];return enc(l.sort((x,y)=>x[0]-y[0]))};
const enc32=n=>u8([n&255,n>>>8&255,n>>>16&255,n>>>24]);
const crc16=b=>{let c=0;for(const x of b){c^=x;for(let i=0;i<8;i++)c=c&1?c>>1^0xA001:c>>1}return c},crc32=b=>{let c=-1;for(const x of b){c^=x;for(let i=0;i<8;i++)c=c&1?c>>>1^0xEDB88320:c>>>1}return~c>>>0};
const frame=(t,s,p)=>{const c=crc16(p);return cat([165,165,t,s&255,p.length&255,p.length>>8,c&255,c>>8],p)};

const le=n=>[n&255,n>>8&255];
// kinds of line: 'spp' (classic Bluetooth, packet version 1 or 2), 'ble2' (same version 2 packets) and 'ble1' (one message at a time)
class Band{
 constructor(o){Object.assign(this,{write:o.write,on:o.on||(()=>{}),keys:o.keys,phone:o.phone||{},T:o.timeout||8000,kind:o.kind||'spp',mtu:o.mtu||244,buf:new Uint8Array(0),v2:o.kind==='ble2',v1:false,seq:0,n:o.kind==='ble1'?1:0,win:16,ready:false,wait:[],file:null,q:[],out:null,rx:{},fly:[]})}
 // the first words on the line, before any key
 async hello(){
  if(this.kind==='spp')await this.step('version',()=>this.write(u8([0xba,0xdc,0xfe,0,0xc0,3,0,0,0,0,0xef])),'The band didn’t answer');
  if(this.v2)await this.step('session',()=>this.write(frame(2,0,u8([1,1,3,0,1,0,0,2,2,0,0,0xfc,3,2,0,32,0,4,2,0,0x10,0x27]))),'The band didn’t start a session');}
 // version question, session start, then sign-in; resolves with the key that worked
 async open(){await this.hello();
  const mine=crypto.getRandomValues(new Uint8Array(16)),a=await this.ask(1,26,[[3,[[30,[[1,mine]]]]]]),err=get(a,3,3)??get(a,3,8),wn=get(a,3,31,1),mac=get(a,3,31,2);
  if(!wn)throw Object.assign(Error(err===4?'The band says it belongs to another phone':'The band refused the sign-in'),{code:'refused',err});
  let good;for(const k of this.keys){const s=derive(unhex(k),mine,wn);if(same(hmac(s.dk,cat(wn,mine)),mac)){this.k=s;good=k;break}}
  if(!good)throw Object.assign(Error('None of the keys fit this band'),{code:'key'});
  const info=enc([[1,0],[2,{float:this.phone.api||34}],[3,this.phone.model||'Android'],[4,224],[5,(this.phone.region||'EN').slice(0,2).toUpperCase()]]);
  const b=await this.ask(1,27,[[3,[[32,[[1,hmac(this.k.ek,cat(mine,wn))],[2,ccm(this.k.ek,cat(this.k.en,new Uint8Array(8)),info)]]]]]]);
  if(get(b,3,3))throw Object.assign(Error('The band refused the sign-in'),{code:'refused',err:get(b,3,3)});
  this.ready=true;return good}
 step(n,go,msg){return new Promise((ok,no)=>{const t=setTimeout(()=>{this.stepOk=null;no(Object.assign(Error(msg),{code:'silent'}))},this.T);this.stepOk=x=>{if(x!==n)return;clearTimeout(t);this.stepOk=null;ok()};this.fail=e=>{clearTimeout(t);no(e)};go()})}
 seal(b,n){return ccm(this.k.ek,cat(this.k.en,[0,0,0,0],le(n),[0,0]),b)}
 unseal(b){return open(this.k.dk,cat(this.k.dn,new Uint8Array(8)),b)}
 send(type,sub,rest=[]){const b=enc([[1,type],[2,sub],...rest]),c=type!==1;
  if(this.kind==='ble1'){this.q.push({b,c});return this.pump()}
  if(this.v1){let p=b;if(c){const n=++this.n;p=cat(le(n),this.seal(b,n))}return this.write(this.old(2,c?1:2,p))}
  this.write(frame(3,this.seq++,cat([1,c?2:1],c?ctr(this.k.ek,this.k.ek,b):b)))}
 old(ch,type,p){return cat([0xba,0xdc,0xfe,ch,0x80],le(p.length+3),[2,this.seq++&255,type],p,[0xef])}
 // one message at a time, split up when it doesn't fit
 pump(){if(this.out||!this.q.length)return;const m=this.out=this.q.shift();let n=0;if(m.c){n=this.n++;m.b=this.seal(m.b,n)}if(m.b.length+6>this.mtu){m.b=m.c?cat(le(n),m.b):m.b;m.parts=Math.ceil(m.b.length/(this.mtu-2));this.write(u8([0,0,0,m.c?1:0,...le(m.parts)]),'52')}else this.write(cat([0,0,2,m.c?1:2],m.c?le(n):[],m.b),'52')}
 ble(ch,d){if(ch==='55'){this.on55?.(d);return}const i=d[0]|d[1]<<8,R=this.rx[ch]??={};if(i){if(!R.n||i>R.n)return;R.p[i]=d.slice(2);if(Object.keys(R.p).length<R.n)return;const a=cat(...Array.from({length:R.n},(_,k)=>R.p[k+1]));R.n=0;this.write(u8([0,0,1,0]),ch);return this.got(ch,R.c&&this.k?this.unseal(a):a)}
  const t=d[2],x=d[3];if(t===0){R.n=d[4]|d[5]<<8;R.c=x;R.p={};return this.write(u8([0,0,1,1]),ch)}if(t===2){this.write(u8([0,0,3,0]),ch);const b=d.slice(4);return this.got(ch,x===1&&this.k?this.unseal(b):b)}
  const m=this.out;if(!m)return;const part=k=>this.write(cat(le(k+1),m.b.slice(k*(this.mtu-2),(k+1)*(this.mtu-2))),'52');if(t===1&&x===1){for(let k=0;k<m.parts;k++)part(k);return}if(t===1&&x===5){for(let k=4;k+1<d.length;k+=2)part((d[k]|d[k+1]<<8)-1);return}if(t===3||t===1){this.out=null;this.pump()}}
 got(ch,b){try{ch==='53'?this.chunk(b):this.reply(b)}catch(e){this.on('odd',e.message)}}
 ask(type,sub,rest,ms){if(this.dead)return Promise.reject(this.dead);return new Promise((ok,no)=>{const w={type,sub,ok,no,t:setTimeout(()=>{this.wait=this.wait.filter(x=>x!==w);no(Object.assign(Error('The band didn’t answer in time'),{code:'silent'}))},ms||this.T)};this.wait.push(w);this.send(type,sub,rest)})}
 lost(e){const x=Object.assign(e||Error('The connection closed'),{code:'closed'});this.dead=x;this.on55?.([0,0,0]);this.ready=false;this.fail?.(x);for(const w of this.wait){clearTimeout(w.t);w.no(x)}this.wait=[];this.file?.no(x);this.file=null;this.dead=x;this.more?.()}
 feed(d,ch){if(this.kind==='ble1')return this.ble(ch,d);this.buf=cat(this.buf,d);for(;;){const b=this.buf;if(!this.v2){const i=b.findIndex((x,i)=>x===0xba&&b[i+1]===0xdc&&b[i+2]===0xfe);if(i<0||b.length<i+7)return;const n=b[i+5]|b[i+6]<<8;if(b.length<i+8+n)return;const p=b.slice(i+10,i+7+n);this.buf=b.slice(i+8+n);if(b[i+3]===0){if(p[0]>=2)this.v2=true;else this.v1=true;this.stepOk?.('version')}else try{const x=b[i+9]===1&&this.k?this.unseal(p):p;if(b[i+3]===3)this.chunk(x);else if(b[i+3]<3)this.reply(x)}catch(e){this.on('odd',e.message)}continue}
   const i=b.findIndex((x,i)=>x===165&&b[i+1]===165);if(i<0){this.buf=b.length&&b[b.length-1]===165?b.slice(-1):new Uint8Array(0);return}if(i)this.buf=b.slice(i);const c=this.buf;if(c.length<8)return;const n=c[4]|c[5]<<8;if(c.length<8+n)return;const p=c.slice(8,8+n);if(crc16(p)!==(c[6]|c[7]<<8)){this.buf=c.slice(2);continue}this.buf=c.slice(8+n);
   try{this.packet(c[2]&15,c[3],p)}catch(e){this.on('odd',e.message)}}}
 packet(t,s,p){if(t===2){for(let i=1;i+3<=p.length;){const n=p[i+1]|p[i+2]<<8;if(p[i]===3&&n===2)this.win=Math.max(1,Math.min(16,p[i+3]|p[i+4]<<8));i+=3+n}this.stepOk?.('session');return}if(t===1){this.fly=this.fly.filter(x=>((s-x)&255)>127);this.more?.();return}if(t!==3)return;this.write(frame(1,s,new Uint8Array(0)));let b=p.slice(2);if(p[1]===2){if(!this.k)return;b=ctr(this.k.dk,this.k.dk,b)}
  if((p[0]&15)===5)return this.chunk(b);if((p[0]&15)!==1)return;this.reply(b)}
 reply(b){const type=get(b,1),sub=get(b,2)||0,i=this.wait.findIndex(w=>w.type===type&&w.sub===sub);if(i>=0){const[w]=this.wait.splice(i,1);clearTimeout(w.t);w.ok(b)}else this.on('msg',type,sub,b)}
 chunk(b){const f=this.file;if(!f)return;const n=b[0]|b[1]<<8,i=b[2]|b[3]<<8;if(i===1)f.parts=[];if(i!==f.parts.length+1)return;f.parts.push(b.slice(4));f.tick();if(i<n)return;const a=cat(...f.parts),v=new DataView(a.buffer);clearTimeout(f.t);this.file=null;if(a.length<13||crc32(a.slice(0,-4))!==v.getUint32(a.length-4,true))f.no(Error('damaged record'));else f.ok(a)}
 record(id){if(this.dead)return Promise.reject(this.dead);return new Promise((ok,no)=>{const f={ok,no,parts:[],tick:()=>{clearTimeout(f.t);f.t=setTimeout(()=>{this.file=null;no(Object.assign(Error('record didn’t arrive'),{code:'silent'}))},this.T)}};this.file=f;f.tick();this.send(8,3,[[10,[[2,id]]]])})}

 async battery(){const b=get(await this.ask(2,1),4,2,1);return{level:get(b,1),charging:get(b,2)===1}}
 async info(){const b=get(await this.ask(2,2),4,3);return{serial:str(get(b,1)||u8([])),firmware:str(get(b,2)||u8([])),model:str(get(b,4)||u8([]))}}
 async state(){const b=get(await this.ask(2,78),4,48);return{charging:!!get(b,1),level:get(b,2),worn:!!get(b,3),asleep:!!get(b,4)}}
 live(on){this.send(8,on?45:46)}
 static live(b){const s=get(b,10,39);return s&&{steps:get(s,1),kcal:get(s,2),heart:get(s,4),standing:get(s,6)}}
 find(on){this.send(2,18,[[4,[[5,on?0:1]]]])}
 foundPhone(){this.send(2,17,[[4,[[5,1]]]])}
 // settings are read, one field is changed, and the rest goes back exactly as it came
 static SET={heart:[8,10,11,10,8],spo2:[8,8,9,10,7],stress:[8,14,15,10,10],stand:[8,12,13,10,9],goal:[8,21,22,10,13],vital:[8,35,36,10,14],night:[17,8,9,19,9]};
 async setting(k){const[t,g,,a,f]=Band.SET[k];return get(await this.ask(t,g),a,f)||new Uint8Array(0)}
 // seen(raw) picks out what was changed, to compare with what the band reports afterwards
 async change(k,edit,seen=x=>hex(x)){const[t,,s,a,f]=Band.SET[k],raw=edit(await this.setting(k));let e=0;try{e=get(await this.ask(t,s,[[a,[[f,raw]]]],4000),100)}catch(x){if(x.code!=='silent')throw x}const now=await this.setting(k);if(e||String(seen(now))!==String(seen(raw)))throw Error('The band didn’t accept the change');return now}

 async alarms(){const a=get(await this.ask(17,0),19,1),hm=t=>[get(t,1)||0,get(t,2)||0];return{max:get(a,2)||10,list:list(a,1).map(x=>{const d=get(x,2);return{id:get(x,1),raw:d,time:hm(get(d,2)||new Uint8Array(0)),mode:get(d,3)||0,days:get(d,4)||0,on:!!get(d,5)}})}}
 async alarm(x){const d=set(set(set(set(x.raw||enc([[7,2]]),[2],enc([[1,x.time[0]],[2,x.time[1]]])),[3],x.mode),[4],x.mode===5?x.days:0),[5],!!x.on);await this.ask(17,x.id?2:1,[[19,[x.id?[3,[[1,x.id],[2,d]]]:[2,d]]]],4000).catch(e=>{if(e.code!=='silent')throw e})}
 async noAlarm(id){await this.ask(17,4,[[19,[[5,[[1,id]]]]]],4000).catch(e=>{if(e.code!=='silent')throw e})}

 // faces: what is on the band, switching, removing, and sending a new one
 async faces(){const l=get(await this.ask(4,0),6,1);return list(l,1).map(x=>({id:str(get(x,1)||u8([])),name:str(get(x,2)||u8([])),on:!!get(x,3),own:!!get(x,4),color:str(get(x,7)instanceof Uint8Array?get(x,7):u8([])),show:list(x,10).flatMap(v=>typeof v==='number'?[v]:[...v])}))}
 async show(id){for(let i=0;i<4;i++){await this.ask(4,1,[[6,[[2,id]]]],4000).catch(e=>{if(e.code!=='silent')throw e});if((await this.faces()).some(f=>f.id===id&&f.on))return true;await new Promise(r=>setTimeout(r,this.T/10))}return false}
 async remove(id){await this.ask(4,2,[[6,[[2,id]]]],4000).catch(e=>{if(e.code!=='silent')throw e})}
 async flash(id,bin,tell=()=>{}){if(this.kind==='ble2')throw Object.assign(Error('Faces can’t be sent to this watch'),{code:'no'});
  const s=get(await this.ask(4,4,[[6,[[6,[[1,id],[2,bin.length]]]]]]),6,5)||0;if(s)throw Object.assign(Error(s===2?'That face is already on the band':'The band didn’t want the face (code '+s+'). It may be full: remove a face and try again.'),{code:s===2?'dup':'no'});
  await this.upload(16,bin,tell);
  for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,this.T/16));let l=[];try{l=await this.faces()}catch(e){if(e.code==='closed')throw e}if(l.some(f=>f.id===id))return this.show(id)}throw Object.assign(Error('The face was sent, but the band didn’t keep it. It may be full.'),{code:'lost'})}
 async upload(type,bin,tell=()=>{}){if(this.up)throw Object.assign(Error('The band is still receiving something else'),{code:'busy'});this.up=true;try{
  const sum=md5(bin),a=get(await this.ask(22,0,[[24,[[1,[[1,type],[2,sum],[3,bin.length]]]]]],15000),24,2),no=get(a,2)||0,from=get(a,4)||0,size=Math.min(get(a,5)||2048,60000);if(!a||no||from>bin.length)throw Object.assign(Error('The band didn’t start the transfer (code '+no+')'),{code:'no'});
  const body=cat([0,type],sum,enc32(bin.length),bin.slice(from)),all=cat(body,enc32(crc32(body))),P=size-4,N=Math.ceil(all.length/P);
  for(let i=0;i<N;i++){if(this.dead)throw this.dead;const part=cat(le(N),le(i+1),all.slice(i*P,(i+1)*P));
   if(this.kind==='ble1')await this.big(part);
   else if(this.v1){this.write(this.old(5,1,this.seal(part,0)));await new Promise(r=>setTimeout(r,i%4?0:25))}
   else{while(this.fly.length>=this.win)await this.room();const q=this.seq++;this.fly.push(q&255);this.write(frame(3,q,cat([2,1],part)))}
   tell((i+1-this.fly.length)/N)}
  while(this.fly.length)await this.room();tell(1)}finally{this.up=false}}
 // a system update from Xiaomi. It's announced first, then sent in pieces read from the phone's storage, so the whole file is never in memory.
 // f: {version, md5 (text), size, crc (of the header and the file), read(from, length)}. The watch checks it, installs it and restarts by itself
 async system(f,tell=()=>{}){const no=(m,code='no')=>Object.assign(Error(m),{code});if(this.kind!=='spp'||!this.v2)throw no('This watch can only be updated in Mi Fitness.','unfit');if(this.up)throw no('The band is still receiving something else','busy');
  if(!/^[0-9a-f]{32}$/.test(f.md5)||!(f.size>1e5))throw no('That isn’t a complete update file.');this.up=true;try{
  const st=get(await this.ask(2,5,[[4,[[16,[[1,0],[2,0],[3,f.version],[4,f.md5]]]]]],20000),4,17,1);if(st===2)return'have';if(st!==0)throw no(st===4?'The band needs more battery first. Charge it to at least 30%.':'The band didn’t want the update'+(st==null?'.':` (code ${st}).`));
  const sum=unhex(f.md5),a=get(await this.ask(22,0,[[24,[[1,[[1,32],[2,sum],[3,f.size]]]]]],15000),24,2),e=get(a,2)||0,P=Math.min(get(a,5)||2048,60000)-4;if(!a||e)throw no('The band didn’t start the transfer (code '+e+').');if(get(a,4))throw no('The band still holds a part of an earlier try. Restart it, then try again.');
  const head=cat([0,32],sum,enc32(f.size)),end=enc32(f.crc),all=26+f.size,N=Math.ceil(all/P);if(N>65535)throw no('The update is too big for this connection.');
  const at=async(p,q)=>{const o=[];if(p<22)o.push(head.slice(p,Math.min(q,22)));const x=Math.max(p,22)-22,y=Math.min(q-22,f.size);if(y>x){const d=await f.read(x,y-x);if(d.length!==y-x)throw no('The update file couldn’t be read. Download it again.');o.push(d)}if(q>22+f.size)o.push(end.slice(Math.max(0,p-22-f.size),q-22-f.size));return cat(...o)};
  for(let i=0;i<N;i++){const d=await at(i*P,Math.min(all,(i+1)*P));while(this.fly.length>=this.win)await this.room(40000);if(this.dead)throw this.dead;const q=this.seq++;this.fly.push(q&255);this.write(frame(3,q,cat([2,1],le(N),le(i+1),d)));tell((i+1-this.fly.length)/N)}
  try{while(this.fly.length)await this.room(40000)}catch(e){if(e.code!=='closed')throw e;return'maybe'}tell(1);return'sent'}finally{this.up=false}}
 // the small bands take each part on a line of its own: how many pieces, the pieces when asked, then a yes
 big(part){return new Promise((ok,no)=>{const b=this.seal(part,0),P=this.mtu-2,n=Math.ceil(b.length/P),end=(f,x)=>{clearTimeout(t);this.on55=null;f(x)},arm=()=>{clearTimeout(t);t=setTimeout(()=>end(no,Object.assign(Error('The band stopped answering during the transfer'),{code:'silent'})),this.T*2)};let t;arm();const piece=k=>{if(k>=0&&k<n)this.write(cat(le(k+1),b.slice(k*P,(k+1)*P)),'55')};this.on55=d=>{if(this.dead)return end(no,this.dead);if(d[0]|d[1]<<8)return;arm();if(d[2]===3)return d[3]===0?end(ok):end(no,Error('The band refused a part'));if(d[2]!==1)return;if(d[3]===0)end(ok);else if(d[3]===1)for(let k=0;k<n;k++)piece(k);else if(d[3]===5)for(let k=4;k+1<d.length;k+=2)piece((d[k]|d[k+1]<<8)-1);else end(no,Error('The band refused a part'))};if(b.length+6>this.mtu)this.write(cat([0,0,0,1],le(n)),'55');else this.write(cat([0,0,2,1,0,0],b),'55')})}
 room(ms){return new Promise((ok,no)=>{const n=this.fly.length,t=setTimeout(()=>{this.more=null;no(Object.assign(Error('The band stopped answering during the transfer'),{code:'silent'}))},ms||this.T*2);this.more=()=>{if(this.dead){clearTimeout(t);this.more=null;return no(this.dead)}if(this.fly.length<n){clearTimeout(t);this.more=null;ok()}}})}
 // ---- from the phone: notifications, calls, music, weather, time and place
 note(n){this.send(7,0,[[9,[[3,[[1,[[1,n.pkg],[2,n.app||n.pkg],[3,cut(n.title,120)],[4,''],[5,cut(n.text,600)],[6,stamp(n.when)],[7,n.id],[8,n.call?1:null],[11,n.call?0:null],[12,n.key||null]]]]]]]])}
 unnote(l){this.send(7,1,[[9,[[4,l.map(n=>[1,[[1,n.id],[2,n.pkg],[4,n.key??null]]])]]]])}
 call(name,number){this.note({pkg:'phone',app:'phone',title:name||'Incoming call',text:number||' ',id:0,call:true})}
 callEnd(){this.unnote([{id:0,pkg:'phone'}])}
 iconOk(pkg){this.send(7,15,[[9,[[14,[[1,pkg]]]]]])}
 music(m){this.send(18,1,[[20,[[1,m.state?[[1,m.state],[2,m.vol],[4,cut(m.track,160)],[5,cut(m.artist,120)],[6,Math.round(m.pos)||0],[7,Math.round(m.dur)||0]]:[[1,0],[2,m.vol||0]]]]]])}
 clock(d,zone,h12){const jan=new Date(d.getFullYear(),0,1).getTimezoneOffset(),jul=new Date(d.getFullYear(),6,1).getTimezoneOffset(),std=Math.max(jan,jul),now=d.getTimezoneOffset();this.send(2,3,[[4,[[4,[[1,[[1,d.getFullYear()],[2,d.getMonth()+1],[3,d.getDate()]]],[2,[[1,d.getHours()],[2,d.getMinutes()],[3,d.getSeconds()],[4,d.getMilliseconds()]]],[3,[[1,zig(-std/15)],[2,zig((std-now)/15)],[3,zone]]],[4,h12?1:0]]]]]])}
 weather(w){const meta=[[1,iso(w.at)],[2,''],[3,w.place],[4,w.key],[5,1]],u=(v,n)=>[[1,n],[2,zig(v)]],air=u(w.aqi||0,'Unknown'),rg=(a,b)=>[[1,zig(a)],[2,zig(b)]],send=(s,x)=>this.send(10,s,[[12,x]]);
  this.send(10,10,[[12,[[6,[[1,w.f?2:1]]]]]]);const city=[[1,w.key],[2,w.place]];send(7,[[5,city]]);send(6,[[4,[[1,city]]]]); // ours is the only city on the list, or the band keeps showing an older one
  send(0,[[1,[[1,meta],[2,w.code],[3,u(w.temp,'℃')],[4,u(w.hum,'%')],[5,u(w.wind,String(w.dir))],[6,u(w.uv,'')],[7,air],[8,u8([])],[9,{float:(w.hpa||1013)*100}]]]]);
  send(1,[[2,[[1,meta],[2,w.days.map((x,i)=>[1,[[1,air],[2,rg(i?x.code:w.code,i?x.code:w.code)],[3,rg(x.max,x.min)],[4,'℃'],[5,[[1,iso(x.rise)],[2,iso(x.set)]]]]])]]]]);
  send(2,[[2,[[1,meta],[2,w.hours.map(x=>[1,[[1,u(0,'Unknown')],[2,rg(0,x.code)],[3,rg(0,x.temp)],[4,'℃'],[6,u(x.wind,String(x.dir))]]])]]]])}
 cities(){this.send(10,5)}
 dropCities(l){this.send(10,8,[[12,[[4,l.map(c=>[1,c])]]]])}
 // a workout led by the phone: 0 start, 1 pause, 2 resume, 3 stop. Resolves with the band's answer, 0 means yes
 static MAIN={2:22,15:22,1:null,6:23};
 sportMsg(state,w,ids,main){const d=new Date(),now=d.getTimezoneOffset(),std=Math.max(new Date(d.getFullYear(),0,1).getTimezoneOffset(),new Date(d.getFullYear(),6,1).getTimezoneOffset());return[[10,[[20,[[1,w.start],[2,[[1,zig(-std/15)],[2,zig((std-now)/15)],[3,w.zone],[4,'']]],[3,w.sport],[4,state],[5,ids],[6,2],[9,main||null]]]]]]}
 async sport(state,w){const none=u8([]),id=cat(enc32(w.start),[-new Date().getTimezoneOffset()/15&255,0,128|w.sport<<2&127]);const go=async(ids,main)=>{const m=await this.ask(8,26,this.sportMsg(state,w,ids,main),5000),r=get(m,10,21);if(!r){this.on('msg',8,26,m);return 0}const got=get(r,2);if(got?.length)w.ids=got;return get(r,1)||0};
  if(state)return go(w.ids||none,w.main).catch(e=>{if(e.code==='closed')throw e;return-1});
  let c;try{c=await go(none)}catch(e){if(e.code==='closed')throw e;if(await this.running())return 0;await this.ask(8,30,[[10,[[25,[[1,w.sport],[2,2]]]]]],3000).catch(x=>{if(x.code==='closed')throw x});try{c=await go(id)}catch(x){if(x.code==='closed')throw x;return await this.running()?0:-1}}
  if(c===4&&Band.MAIN[w.sport]){w.main=Band.MAIN[w.sport];try{c=await go(none,w.main)}catch(e){if(e.code==='closed')throw e;c=-1}}return c}
 async running(){try{return!!get(await this.ask(8,29,[],3000),10,24,1)}catch(e){if(e.code==='closed')throw e;return false}}
 sportOk(ids){this.send(8,26,[[10,[[21,[[1,0],[2,ids||u8([])],[4,2],[5,2]]]]]])}
 // the numbers for the band's own workout screen
 sportShow(n){const v=k=>n[k]?Math.round(n[k]):null;this.send(8,49,[[10,[[41,[[1,Math.round(n.sec)||0],[2,v('heart')||0],[3,v('kcal')||0],[4,Math.round(n.metres)||0],[5,v('pace')],[6,v('avg')],[7,v('steps')]]]]]])}
 // 0: position found, 3: not allowed on this phone
 gps(state,x){this.send(8,30,[[10,[[26,[[1,state],[2,2],[3,x]]]]]])}
 at(p){this.send(8,48,[[10,[[40,[[1,2],[2,Math.round(p.t)],[3,dbl(p.lon)],[4,dbl(p.lat)],[5,dbl(p.alt||0)],[6,{float:p.speed||0}],[7,{float:p.bear||0}]]]]]])}
 // everything the band still holds from the last two days; records stay on the band, so Mi Fitness gets them too
 // sleep comes first and every record is handed over as it arrives, so a dropped line doesn't lose what was already read
 async health(now=Date.now()/1000,tell=()=>{},each=()=>{}){const ids=new Map(),add=b=>{const l=get(b,10,2);if(l)for(let i=0;i+7<=l.length;i+=7){const x=l.slice(i,i+7);ids.set(hex(x),x)}},ok=q=>!q.sport&&q.ts>now-14*86400&&q.ts<now+86400,zz=q=>q.sub===3||q.sub===8,rank=q=>(zz(q)?0:q.det===1?1:2)+(q.ts<now-60*3600?3:0),fresh=q=>zz(q)&&q.ts>now-40*3600;
  const list=async(sub,rest)=>{for(let i=0;;i++)try{add(await this.ask(8,sub,rest));return true}catch(e){if(e.code==='closed')throw e;if(i)return false}},day=n=>[[10,[[5,[[1,n]]]]]],one=await list(1,day(0)),two=await list(2);if(!one&&!two)throw Object.assign(Error('The band didn’t answer in time'),{code:'silent'});
  if(![...ids.values()].map(idOf).some(q=>ok(q)&&fresh(q)))try{add(await this.ask(8,1,day(1)))}catch(e){if(e.code==='closed')throw e}
  this.ids=[...ids.values()].map(idOf);const all=this.ids.filter(ok),old=this.read??=new Set(),todo=all.filter(q=>!(q.ts<now-26*3600&&old.has(hex(q.raw)))).sort((a,b)=>rank(a)-rank(b)||b.ts-a.ts),out=[],R=this.report={found:all.length,sleep:all.filter(fresh).length,unread:[],lost:0},again=new Set();let n=0,quiet=0;
  for(const q of todo){tell(n++,todo.length);const id=hex(q.raw);try{const r=parse(await this.record(q.raw));quiet=0;if(r){old.add(id);out.push(r);each(r)}else R.unread.push(`${q.sub}.${q.det} v${q.ver}`)}catch(e){if(e.code==='closed')throw e;if(e.code==='silent'&&++quiet>3){R.lost++;break}if(again.has(id))R.lost++;else{again.add(id);todo.push(q)}}}
  return out.sort((a,b)=>(a.start??a.ts)-(b.start??b.ts))}
 // workouts of the last month: the summary and, when the band recorded it, the route
 async workouts(have=new Set(),now=Date.now()/1000){const out=[],bad=[];for(const q of(this.ids||[]).filter(q=>q.sport&&(q.det===1||q.det===2)&&q.ts>now-30*86400&&!have.has(hex(q.raw))).sort((a,b)=>a.ts-b.ts||a.det-b.det))try{const b=await this.record(q.raw);out.push({id:hex(q.raw),ts:q.ts,sport:q.sub,...(q.det===2?{route:route(q,b)}:summary(q,b))})}catch(e){if(e.code==='closed')break;bad.push(e)}return out}
}
const cut=(s,n)=>{s=String(s??'');let b=utf(s);while(b.length>n){s=[...s].slice(0,-Math.max(1,b.length-n>>2)).join('');b=utf(s)}return s},two=n=>String(n).padStart(2,0),zig=n=>{n=Math.round(n)||0;return n<0?-2*n-1:2*n},dbl=v=>{const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,v,true);return{wire:1,fixed:b}};
const stamp=ms=>{const d=new Date(ms||Date.now());return d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+'T'+two(d.getHours())+two(d.getMinutes())+two(d.getSeconds())};
const iso=s=>{if(!s)return'';const d=new Date(s*1000),o=-d.getTimezoneOffset(),a=Math.abs(o);return`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}${o<0?'-':'+'}${two(a/60|0)}:${two(a%60)}`};
function derive(key,mine,wn){const h=hmac(cat(mine,wn),key),l=utf('miwear-auth'),a=hmac(h,cat(l,[1])),b=hmac(h,cat(a,l,[2]));return{dk:a.slice(0,16),ek:a.slice(16,32),dn:b.slice(0,4),en:b.slice(4,8)}}
const idOf=raw=>{const v=new DataView(raw.buffer,raw.byteOffset);return{raw,ts:v.getUint32(0,true),tz:v.getInt8(4),ver:raw[5],sport:raw[6]>>7,sub:raw[6]>>2&31,det:raw[6]&3}};

// ---- the band's record files
function reader(b,p,end){const v=new DataView(b.buffer,b.byteOffset),n=k=>{if(p+k>end)throw RangeError('end');p+=k;return p-k};return{left:()=>end-p,u8:()=>v.getUint8(n(1)),u16:()=>v.getUint16(n(2),true),be:()=>v.getUint16(n(2)),u32:()=>v.getUint32(n(4),true),u64:()=>{const q=n(8);return v.getUint32(q+4,true)*2**32+v.getUint32(q,true)},take:k=>b.slice(n(k),p),skip:k=>{n(k)},back:k=>{p-=k}}}
const bit=(h,i)=>h[i>>3]>>7-(i&7)&1,okHr=v=>v>0&&v<255,okPc=v=>v>0&&v<=100;
function parse(b){const q=idOf(b.slice(0,7)),r=reader(b,8,b.length-4),k=q.sub+'/'+q.det;try{return k==='0/0'?minutes(q,r):k==='0/1'?day(q,r):q.sub===3?stages(q,r):q.sub===8?sleep(q,r):q.sub===6?manual(q,r):null}catch(e){if(e instanceof RangeError)return null;throw e}}
function minutes(q,r){const hl=[0,4,4,5,6][q.ver];if(!hl)return null;const h=r.take(hl),o={kind:'minutes',start:q.ts,steps:[],heart:[],spo2:[],stress:[],metres:0,kcal:0};let t=q.ts;
 try{while(r.left()>0){let g=-1,nib=0,val=0;const next=n=>{g++;nib=h[g>>1]>>(g&1?0:4)&15;if(!(nib&8))return false;val=n===8?r.u8():r.u16();return true},has=i=>nib>>2-i&1;let extra=0,row=0;
  if(next(16)){if(has(1))extra=val>>14&1;if(has(2))row=val&16383}if(next(8)&&has(1))o.kcal+=val&63;next(8);if(next(16)&&has(0))o.metres+=val;if(next(8)&&has(0)&&okHr(val))o.heart.push([t,val]);next(8);next(16);
  if(q.ver>=3){if(next(8)&&has(0)&&okPc(val))o.spo2.push([t,val]);if(next(8)&&has(0)&&okPc(val))o.stress.push([t,val])}if(extra)r.u8();if(q.ver>=4){next(16);next(16)}if(row)o.steps.push([t,row]);t+=60}}catch(e){if(!(e instanceof RangeError))throw e}return o}
function day(q,r){const L={3:[3,21],4:[3,21],5:[4,32]}[q.ver];if(!L)return null;const h=r.take(L[0]),o={kind:'day',ts:q.ts,tz:q.tz},S=[[4,'steps'],[2,'kcal'],[1],[1,'rest'],[1,'hrMax'],[4],[1,'hrMin'],[4],[1,'hrAvg'],[1,'stress'],[1],[1],[3,'standing'],[2],[2],[1],[1,'spo2Max'],[4],[1,'spo2Min'],[4],[1,'spo2'],[2],[2],[1],[1],[1],[1],[2],[1],[1],[2],[2]];
 for(let i=0;i<L[1];i++){const[n,k]=S[i],v=n===1?r.u8():n===2?r.u16():n===3?r.u8()|r.u8()<<8|r.u8()<<16:r.u32();if(k&&bit(h,i))o[k]=k==='standing'?v.toString(2).replace(/0/g,'').length:v}return o}
function stages(q,r){if(q.ver!==2)return null;r.skip(7);const total=r.u16(),bed=r.u32(),wake=r.u32();r.skip(3);const deep=r.u16(),light=r.u16(),rem=r.u16(),awake=r.u16();if(!bed||!wake||!total)return null;r.u8();const s=[];while(r.left()>=5)s.push([r.u32(),{2:'deep',3:'light',4:'rem',5:'awake'}[r.u8()]||'light']);return{kind:'sleep',start:bed,end:wake,total,deep,light,rem,awake,stages:s}}
function sleep(q,r){if(q.ver<1||q.ver>5)return null;const h=r.take(q.ver===5?2:1);let i=3;r.u8();const o={kind:'sleep',start:r.u32(),end:r.u32(),stages:[],heart:[],spo2:[]};if(!o.start||o.end<=o.start)return null;if(q.ver>=4){if(bit(h,i))o.score=r.u8();i++}if(q.ver>=5){r.skip(17);i+=5}
 const run=(n,put)=>{const step=r.u16(),c=r.u16();if(!c)return;const t=q.ver>=2?r.u32():o.start;for(let j=0;j<c;j++){const v=n===1?r.u8():(r.u32(),0);put?.(t+step*j,v)}};try{if(bit(h,i))run(1,(t,v)=>okHr(v)&&o.heart.push([t,v]));i++;if(bit(h,i))run(1,(t,v)=>okPc(v)&&o.spo2.push([t,v]));i++;if(q.ver>=3&&bit(h,i))run(4);
  while(r.left()>=17){if(r.u32()!==0xfffcfafb){r.back(3);continue}r.u8();let t=r.u64();r.u8();const type=r.u8(),n=r.be();t=t>1e17?t/1e9:t>1e14?t/1e6:t>1e11?t/1e3:t;if([2,3,9,12,13,14,15,18].includes(type))continue;const d=r.take(n),be=j=>d[j]<<8|d[j+1];if(type===16&&n>=11)Object.assign(o,{total:be(1),awake:be(3),light:be(5),rem:be(7),deep:be(9)});else if(type===17)for(let j=0;j+1<n;j+=2){const v=be(j);o.stages.push([Math.round(t),['awake','light','deep','rem'][v>>12]||'awake']);t+=(v&4095)*60}}}catch(e){if(!(e instanceof RangeError))throw e}
 if(o.total==null)o.total=Math.round((o.end-o.start)/60);return o}
function route(q,b){const v=new DataView(b.buffer,b.byteOffset),step={1:12,2:18}[q.ver],o=[];if(step)for(let p=9;p+step<=b.length-4;p+=step){const lon=v.getFloat32(p+4,true),lat=v.getFloat32(p+8,true);if(Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat||lon))o.push([v.getUint32(p,true),+lat.toFixed(6),+lon.toFixed(6)])}return o}
// a workout's summary: which numbers come first differs per sport and version, given as [bytes of flags, fields]
const HEADS={8:[{5:3,7:5,8:6,9:6,10:6},'t s2 h'],16:[{5:4,6:4},'t s2 h'],14:[{3:5,5:5},'t s2 h'],13:[{4:4,6:5,7:5,8:6},'t s2 h'],11:[{3:4,4:4,5:4,6:4},'t s2 n'],7:[{8:7,9:8},'t _4 s2 _4 h'],1:[{3:4,4:4}],2:[{3:4,4:4}],6:[{3:4,4:5},'t d s2 _12 h'],22:[{1:5,2:6,4:7,5:9,6:9,9:13},'y t _4 d _2 s2'],23:[{4:6,5:6,6:7,8:8},'y t _4 d _2 s2'],9:[{6:4,7:5,8:8},'t d s2'],3:[{5:4,9:6,10:8,11:9},'t d s2']};
function summary(q,b){const[H,F]=HEADS[q.sub]||[],n=H?.[q.ver],o={start:q.ts};if(!n)return o;try{const r=reader(b,8,b.length-4);r.skip(n);for(const f of(F||(q.ver===3?'t d s2 _12 n _2 h':'t d s4 _12 n _2 h')).split(' ')){if(f==='t'){const s=r.u32(),e=r.u32(),a=r.u32();if(Math.abs(s-q.ts)>86400||e<=s||e-s>172800)return o;Object.assign(o,{start:s,end:e,sec:Math.min(a,e-s)||e-s})}else if(f==='d'){const v=r.u32();if(v<1e6)o.metres=v}else if(f[0]==='s'){const v=f==='s2'?r.u16():r.u32();if(v<20000)o.kcal=v}else if(f==='n'){const v=r.u32();if(v<5e5)o.steps=v}else if(f==='h'){const a=r.u8(),m=r.u8();if(a>30&&a<=m&&m<250){o.hr=a;o.hrMax=m}}else if(f==='y')r.u16();else r.skip(+f.slice(1))}}catch(e){if(!(e instanceof RangeError))throw e}return o}
function manual(q,r){const o={kind:'minutes',start:q.ts,steps:[],heart:[],spo2:[],stress:[],metres:0,kcal:0},A={17:'heart',18:'spo2',19:'stress'},B={2:'spo2',3:'stress'};if(q.ver===1&&r.u8()!==255||q.ver>2)return null;try{for(;;){const t=r.u32(),k=(q.ver===1?B:A)[r.u8()];if(!k)break;const v=r.u8();if(v&&v<255)o[k].push([t,v])}}catch(e){if(!(e instanceof RangeError))throw e}return o}
return{Band,sha,hmac,ccm,ctr,open,md5,enc,dec,get,put,set,list,hex,unhex,parse,cat}})();
