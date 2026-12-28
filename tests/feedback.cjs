const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8'),lang=fs.readFileSync('i18n.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
function part(s,a,b){const start=s.indexOf(a),end=s.indexOf(b,start);assert.ok(start>=0&&end>start,a);return s.slice(start,end)}
const ctx={};
vm.runInNewContext(part(src,'  function publicPlayEntries','  function playBadge'),ctx);
function change(from,to,k){return ctx.playDeltas({heart:from},{heart:to},k?{k}:null)[0]?.type;}
for(const [from,to,k,type] of [
  ['','healthy','organ','place'],['healthy','infected','infect','infect'],['infected','healthy','heal','cure'],
  ['healthy','vaccinated','vaccinate','vaccinate'],['vaccinated','immune','immunize','immune'],
  ['healthy','healthy!','barrier','barrier'],['healthy!','healthy',null,undefined],
  ['immune','vaccinated','weaken','weaken'],['vaccinated','healthy','unvaccinate','weaken'],
  ['infected','','destroy','destroy'],['infected','healthy','hydra','revive']
])assert.equal(change(from,to,k),type);
const log=[{k:'discard',p:{ai:'human',n:1}},{k:'start'}],prior=log.map(x=>JSON.stringify(x));
assert.equal(ctx.publicPlayEntries(prior,log).entries.length,0);
const repeat=[log[0],...log];assert.equal(ctx.publicPlayEntries(prior,repeat).entries.length,1);
const cap=Array.from({length:40},(_,i)=>({k:'organ',p:{seq:i}})),capped=[{k:'heal'},...cap.slice(0,39)];
assert.equal(ctx.publicPlayEntries(cap.map(x=>JSON.stringify(x)),capped).entries.length,1);
assert.equal(ctx.primaryPlay([{k:'power'},{k:'deckRecycled'},{k:'infect'}]).k,'infect');
assert.equal(ctx.playCue({k:'recover.wild.organ'},null),'recover');
assert.equal(ctx.primaryPlay([{k:'recover.wild.organ'}]).k,'recover.wild.organ');
for(const k of ['anesthesia','epidemic','adrenaline','campaign','barrier','weaken','recover','power'])assert.equal(lang.split("'fx."+k+"':").length,3,k);
for(const [k,cue] of [['regen','revive'],['anesthesia','anesthesia'],['adrenaline','adrenaline'],['campaign','campaign'],['epidemic','epidemic'],['discard','discard']])assert.equal(ctx.playCue({k},null),cue);
const sounds=new Set([...src.matchAll(/^\s+(\w+):\s+function\(\)\{/gm)].map(m=>m[1]));
for(const name of ['weaken','barrier','revive','epidemic','anesthesia','adrenaline','recover','campaign','power'])assert.ok(sounds.has(name),name);
const saved=new Map(),audio=[];
const mediaCtx={localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},document:{hidden:false,getElementById:()=>mediaCtx.game},game:{hidden:true},state:{over:false},Sfx:{isOn:()=>mediaCtx.on},on:true,refreshSoundUI(){},Audio:function(url){this.url=url;this.paused=true;this.play=()=>{this.paused=false;return Promise.resolve()};this.pause=()=>{this.paused=true};this.addEventListener=()=>{};audio.push(this)}};
vm.runInNewContext(part(src,'  var Music=','  function refreshSoundUI'),mediaCtx);
(async()=>{
  assert.equal(mediaCtx.Music.isOn(),false);mediaCtx.Music.sync();assert.equal(audio.length,0);
  mediaCtx.Music.set(true);assert.equal(audio.length,0);
  mediaCtx.game.hidden=false;mediaCtx.Music.sync();await Promise.resolve();
  assert.equal(audio.length,1);assert.equal(audio[0].paused,false);assert.equal(audio[0].loop,true);
  mediaCtx.document.hidden=true;mediaCtx.Music.sync();assert.equal(audio[0].paused,true);
  mediaCtx.document.hidden=false;mediaCtx.Music.sync();await Promise.resolve();assert.equal(audio[0].paused,false);
  mediaCtx.on=false;mediaCtx.Music.sync();assert.equal(audio[0].paused,true);
  mediaCtx.on=true;mediaCtx.Music.sync();await Promise.resolve();mediaCtx.state.over=true;mediaCtx.Music.sync();assert.equal(audio[0].paused,true);
  mediaCtx.Music.set(false);assert.equal(saved.get('anticuerpos_music'),'0');
  const bytes=fs.readFileSync('audio/laboratory-loop.mp3');assert.ok(bytes.length>10000&&bytes.length<200000);
  assert.ok(sw.includes("'./audio/laboratory-loop.mp3'"));assert.ok(fs.readFileSync('android-app/build.ps1','utf8').includes("Join-Path $repo 'audio'"));
  const rangeCtx={Response,URL,CACHE:'test',self:{registration:{scope:'https://test.local/'}},caches:{open:async()=>({match:async()=>new Response(bytes,{headers:{'Content-Type':'audio/mpeg'}})})}};
  vm.runInNewContext(part(sw,'async function musicResponse','self.addEventListener(\'fetch\''),rangeCtx);
  for(const [range,status,len] of [['bytes=0-99',206,100],['bytes=10-',206,bytes.length-10],['bytes=-30',206,30],['bytes=999999-',416,0],['bytes=0-1,4-5',416,0]]){
    const res=await rangeCtx.musicResponse({headers:new Headers({Range:range})});assert.equal(res.status,status);assert.equal((await res.arrayBuffer()).byteLength,len);
  }
  console.log('Feedback OK: transiciones reales, historial público, deduplicación, sonidos, música y rangos sin conexión.');
})().catch(err=>{console.error(err);process.exitCode=1;});
