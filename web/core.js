const $=i=>document.getElementById(i),enc=s=>new TextEncoder().encode(s);
// Advance widths of the band's MiSans font, per 1000 units, for characters 32 to 126
const W=[287,286,373,710,584,837,724,202,329,329,439,614,284,457,284,415,637,433,577,595,601,605,614,537,636,611,284,286,614,614,614,507,829,694,678,708,749,600,580,739,734,260,508,685,576,888,737,784,641,784,647,618,613,712,695,1003,677,662,613,353,355,353,454,455,282,550,607,542,607,568,370,607,587,264,265,544,265,887,587,587,607,607,403,491,382,587,544,828,535,553,488,364,238,364,552];
const cache={},measure=c=>{const n=c.codePointAt(0);if(n>31&&n<127)return W[n-32];if(n>=0x2e80)return 1000;const b=c.normalize('NFD').codePointAt(0);return b>31&&b<127?W[b-32]:n>=0x2010&&n<=0x201f?560:n<0x250?720:n<0x530?900:1000},cw=c=>cache[c]??=measure(c);
const width=s=>{let w=0;for(const c of s)w+=cw(c);return w};
const LAY={20:[27,13],24:[32,11],30:[40,9]},MAX=308;
function clean(s,plain){s=s.normalize('NFC').replace(/\r\n?/g,'\n').replace(/[\u00a0\u2007\u202f]/g,' ').replace(/\t/g,'  ').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff]/g,'').replace(/[\u{10000}-\u{10ffff}]/gu,'');
 return plain?s.normalize('NFD').replace(/[\u0300-\u036f]/g,''):s}
function wrap(text,size){const max=MAX*1000/size,out=[];
 for(const para of text.split('\n')){let line='',w=0;
  for(const tok of para.match(/ +|[^ ]+/g)||['']){const tw=width(tok);
   if(w+tw<=max){line+=tok;w+=tw;continue}
   if(tok[0]===' '){out.push(line);line='';w=0;continue}
   if(line.trim()){out.push(line.trimEnd());line='';w=0}
   if(tw<=max){line+=tok;w+=tw;continue}
   for(const c of tok){const k=cw(c);if(w+k>max){out.push(line);line='';w=0}line+=c;w+=k}}
  out.push(line.trimEnd())}
 return out}
function fit(t,size,px){let o='',w=0;for(const c of t){w+=cw(c)*size/1000;if(w>px-size)return o.trimEnd()+'...';o+=c}return o}
function layout(notes,size,plain){const [lh,rows]=LAY[size],pages=[],list=[];
 for(const n of notes){const l=wrap(clean(n.body,plain).replace(/\n{3,}/g,'\n\n').trim(),size),at=pages.length+1;
  for(let i=0;i<l.length||i===0;i+=rows)pages.push(l.slice(i,i+rows).join('\n'));
  list.push([fit(clean(n.title,plain).replace(/\n/g,' ').trim()||'Untitled',20,230),at,pages.length-at+1])}
 return{lh,rows,size,pages,list}}
const q=s=>'"'+s.replace(/[\\"]/g,'\\$&').replace(/\n/g,'\\n')+'"';
function rle(rgba,w,h){const n=w*h,p=new Uint8Array(n*3);
 for(let i=0;i<n;i++){const v=(rgba[i*4]>>3)<<11|(rgba[i*4+1]>>2)<<5|rgba[i*4+2]>>3;p[i*3]=v&255;p[i*3+1]=v>>8;p[i*3+2]=255}
 const eq=(a,b)=>p[a*3]===p[b*3]&&p[a*3+1]===p[b*3+1],o=[];let i=0;
 while(i<n){let r=1;while(i+r<n&&r<127&&eq(i,i+r))r++;
  if(r>1){o.push(r,p[i*3],p[i*3+1],p[i*3+2]);i+=r;continue}
  const s=i;i++;while(i<n&&i-s<127&&!(i+1<n&&eq(i,i+1)))i++;
  o.push(128|(i-s));for(let k=s*3;k<i*3;k++)o.push(p[k])}
 const b=new Uint8Array(20+o.length),d=new DataView(b.buffer);d.setUint32(0,0x406,true);d.setUint16(4,w,true);d.setUint16(6,h,true);d.setUint32(8,8+o.length,true);
 b.set([0xe0,0x21,0xa5,0x5a],12);d.setUint32(16,(n*3<<4|3)>>>0,true);b.set(o,20);return b}
function pack(files,id,title,preview){files=[...files].sort((a,b)=>a[0]<b[0]?-1:1);const al=n=>n+3&~3,tab=0x110,end=tab+files.length*16;
 let off=end+16;const at=files.map(([n,d])=>{const o=off;off=al(off+20+n.length+d.length);return o});
 const pv=off,b=new Uint8Array(al(pv+preview.length)),d=new DataView(b.buffer),u=(o,v)=>d.setUint32(o,v>>>0,true);
 u(0,0x1234a55a);u(0x10,0x800);b[0x1c]=1;u(0x20,pv);b.set(enc(id),0x28);b.set(enc(title),0x68);u(0xac,pv);
 for(let s=0;s<10;s++){u(0xb0+s*8,s===0?1:s===5?files.length:0);u(0xb4+s*8,s===0?0x100:s<6?tab:end)}
 u(0x108,end);u(0x10c,16);u(end,0x05000000|files.findIndex(f=>f[0]==='lua/main.lua'));
 files.forEach(([n,c],i)=>{const r=tab+i*16,o=at[i];u(r,0x05000000|i);u(r+8,o);u(r+12,20+n.length+c.length);u(o,n.length<<24|c.length);b.set(enc(n),o+20);b.set(c,o+20+n.length)});
 b.set(preview,pv);return b}
const T=Array.from({length:256},(_,n)=>{for(let k=8;k--;)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^c>>>8;return~c>>>0};
function zip(files){const out=[],dir=[];let off=0,dl=0;
 for(const [name,data] of files){const n=enc(name),c=crc(data),h=new Uint8Array(30+n.length),d=new DataView(h.buffer);
  d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint16(12,0x5c21,true);d.setUint32(14,c,true);d.setUint32(18,data.length,true);d.setUint32(22,data.length,true);d.setUint16(26,n.length,true);h.set(n,30);
  const e=new Uint8Array(46+n.length),g=new DataView(e.buffer);g.setUint32(0,0x02014b50,true);g.setUint16(4,20,true);g.setUint16(6,20,true);g.setUint16(14,0x5c21,true);g.setUint32(16,c,true);g.setUint32(20,data.length,true);g.setUint32(24,data.length,true);g.setUint16(28,n.length,true);if(name.endsWith('/'))g.setUint32(38,16,true);g.setUint32(42,off,true);e.set(n,46);
  out.push(h,data);dir.push(e);off+=h.length+data.length;dl+=e.length}
 const z=new Uint8Array(22),d=new DataView(z.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,files.length,true);d.setUint16(10,files.length,true);d.setUint32(12,dl,true);d.setUint32(16,off,true);
 return new Blob([...out,...dir,z],{type:'application/zip'})}

