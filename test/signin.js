// the wait for Xiaomi's sign-in: slow people, lost lines, tickets that run out
const fs=require('fs'),assert=require('assert'),R=f=>fs.readFileSync(__dirname+'/../web/'+f,'utf8');
const run=async(name,lp,check,o={})=>{const log=[],P={},st={n:0,polls:0};let now=1e12;class D extends Date{static now(){return now}}
 const T=(f,ms)=>setTimeout(()=>{now+=ms;f()},1);let E,stopped=()=>{};P.signIn=u=>{log.push('show '+u.split('=').pop());o.shown?.(E,st)};P.signOut=()=>log.push('out');P.netStop=()=>stopped();
 P.net=(id,j)=>{const q=JSON.parse(j),u=new URL(q.url),ans=(b,x={})=>setTimeout(()=>E.event('net',id,JSON.stringify(b.error?b:{status:200,cookies:[],location:null,body:'&&&START&&&'+(typeof b==='string'?b:JSON.stringify(b)),...x})),1);
  if(u.pathname==='/longPolling/loginUrl')return o.dead?ans({error:'net'}):ans({code:0,loginUrl:'https://sgp.account.xiaomi.com/longPolling/login?ticket='+ ++st.n,lp:'https://sgp.lp.account.xiaomi.com/lp/s?k='+st.n,timeout:300});
  if(u.pathname==='/lp/s'){st.polls++;const r=lp(st,+u.searchParams.get('k'));if(r==='hang'){stopped=()=>ans({error:'stopped'});return}if(r.takes)now+=r.takes;return ans(r.r??r)}
  if(u.hostname==='sts.io.mi.com')return ans('ok',{cookies:['miothealth_serviceToken=TOK; Path=/; Domain=.io.mi.com']});throw Error(q.url)};
 E=new Function('P','LINK','Date','setTimeout',R('pair.js')+';return PAIR')(P,new Function(R('link.js')+';return LINK')(),D,T);let r;try{r=await E.login()}catch(e){r=e}check(r,log,st);assert.equal(log.at(-1),'out');console.log('ok  ',name)};
const yes={code:0,nonce:1,ssecurity:'MDEyMzQ1Njc4OWFiY2RlZg==',userId:1,cUserId:'c',location:'https://sts.io.mi.com/sts?a=1'},good=r=>assert.equal(r.tok,'TOK');
(async()=>{
await run('signed in at once',()=>yes,(r,l)=>{good(r);assert.deepEqual(l,['show 1','out'])});
await run('line drops ten times in the background',s=>s.polls<=10?{error:'net'}:yes,(r,l,s)=>{good(r);assert.equal(s.n,1)});
await run('"not yet" answers',s=>s.polls<5?{code:70016}:yes,(r,l,s)=>{good(r);assert.equal(s.n,1)});
await run('ticket runs out, a new one follows',(s,k)=>k<3?{takes:301e3,r:{error:'net'}}:yes,(r,l)=>{good(r);assert.deepEqual(l,['show 1','show 2','show 3','out'])});
await run('ticket ends with an error code',(s,k)=>k<2?{takes:290e3,r:{code:70036}}:yes,(r,l,s)=>{good(r);assert.equal(s.n,2)});
await run('garbled answer',s=>s.polls<3?'<html>':yes,good);
await run('nobody signs in',()=>({takes:301e3,r:{error:'net'}}),(r,l,s)=>{assert.match(r.message,/too long/);assert(s.n<=4)});
await run('Xiaomi refuses right away',()=>({code:5}),(r,l,s)=>{assert.match(r.message,/didn’t accept/);assert.equal(s.n,3)});
await run('cancelled',()=>'hang',r=>assert.equal(r.code,'stopped'),{shown:E=>setTimeout(()=>E.event('signin','closed',''),20)});
await run('no internet',()=>yes,r=>assert.equal(r.code,'net'),{dead:true}).catch(e=>{throw e});
})().catch(e=>{console.error('BAD',e);process.exit(1)});
