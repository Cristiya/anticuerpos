const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {isAbsent,eligible,substitute}=require('../functions/presence.cjs');
const cpu=require('../functions/engine.cjs');
const stamp=n=>({toMillis:()=>n}),now=100000;
const blank={heart:null,brain:null,lung:null,kidney:null};
const card={id:13,type:'organ',color:'brain'};
function game(){return {matchId:100,revision:0,turn:1,turnCount:10,onlineProtocol:2,powerRules:1,difficulty:'hard',
players:[{id:'host',name:'Host',isBot:false,board:{...blank}},{id:'guest',name:'Guest',isBot:false,board:{...blank}}],
deck:[{id:1,type:'organ',color:'heart'},{id:26,type:'organ',color:'lung'}],discard:[],log:[],gloveFor:[],
handCounts:{host:1,guest:1},over:false,winnerId:null}}
function room(){return {status:'playing',hostId:'host',uids:['host','guest'],createdAt:100,gameStartedAt:stamp(0),gameState:game()}}
const req={room:'P-ABCD',actor:'guest',matchId:100,revision:0,turnCount:10};
assert.equal(isAbsent(room(),{roomCreatedAt:100,seenAt:stamp(now-59999)},now),false);
assert.equal(isAbsent(room(),{roomCreatedAt:100,seenAt:stamp(now-60000)},now),true);
assert.equal(isAbsent({...room(),gameStartedAt:stamp(now-1000)},null,now),false);
assert.equal(isAbsent(room(),{roomCreatedAt:999,seenAt:stamp(now)},now),true,'stale room heartbeat ignored');
assert.equal(eligible(room(),req,'guest'),false);assert.equal(eligible(room(),req,'host'),true);
assert.equal(eligible(room(),{...req,revision:1},'host'),false);
for(const level of ['easy','normal','hard']){
 const g=game();g.difficulty=level;
 const next=cpu(g,'guest',[card]);assert.equal(next.gameState.revision,1);assert.equal(next.gameState.turnCount,11);
 assert.equal(next.gameState.players[1].isBot,false);assert.equal(next.gameState.players[1].id,'guest');
 assert.equal(next.gameState.handCounts.guest,next.cards.length);assert.equal(next.gameState.handCounts.host,1);
 assert.ok(next.gameState.players.every(p=>!('hand' in p)));assert.ok(next.cards.length<=3);
}
// Same legal cure uses the original versus balanced immunologist cooldown in server CPU.
for(const powerRules of [1,2]){
 const g=game();g.powerRules=powerRules;g.randomSeed=932;g.deck=[];g.handCounts.guest=3;
 g.players[1].board.brain={id:13,color:'brain',status:'infected',wild:false};
 const result=cpu(g,'guest',[{id:22,type:'medicine',color:'brain'},{id:9,type:'medicine',color:'heart'},{id:35,type:'medicine',color:'lung'}]);
 assert.equal(result.gameState.players[1].board.brain.status,'healthy');
 assert.equal(result.gameState.players[1].pwReady,powerRules===1?16:20);
}
const g=game();g.gloveFor=['guest'];const glove=cpu(g,'guest',[card]);assert.equal(glove.cards.length,0);assert.equal(glove.gameState.gloveFor.length,0);assert.equal(glove.gameState.discard.length,1);
// Frontend presence labels and local gate with a simulated server clock.
const source=fs.readFileSync('app.js','utf8');
const readPart=(a,b)=>{const start=source.indexOf(a),end=source.indexOf(b,start);assert.ok(start>=0&&end>start);return source.slice(start,end)};
const client={Date:{now:()=>now},document:{hidden:false},MY_ID:'host',onlineRoomFresh:true,lastRoom:room(),T:k=>k,escapeHtml:s=>s};
vm.runInNewContext(readPart('  function supportedOnlineGame','  var onlineListenerEpoch')+readPart('  var presenceUnsub','  function stopPresence'),client);
assert.equal(client.validOnlineCode('P-ABCD'),true);assert.equal(client.validOnlineCode('ABCD'),true);assert.equal(client.validOnlineCode('P-1234'),false);
assert.equal(client.supportedOnlineGame(game(),'P-ABCD'),true);
assert.equal(client.supportedOnlineGame(game(),'ABCD'),false);
assert.equal(client.supportedOnlineGame({...game(),powerRules:2},'B-ABCD'),true);
assert.equal(client.supportedOnlineGame({...game(),powerRules:2},'P-ABCD'),false);
assert.equal(client.supportedOnlineGame(game(),'B-ABCD'),false);
assert.equal(eligible({...room(),gameState:{...game(),powerRules:2}},{...req,room:'B-ABCD'},'host'),true);
client.presenceFresh=true;client.presenceOwnSeen=now;client.presenceOwnAt=now;
client.presenceRows={host:{roomCreatedAt:100,seenAt:stamp(now-1000)},guest:{roomCreatedAt:100,seenAt:stamp(now-59000)}};
assert.equal(client.presenceCanPlay(),true);assert.equal(client.presenceStatus('guest'),'waiting');
client.presenceRows.guest.seenAt=stamp(now-60000);assert.equal(client.presenceStatus('guest'),'absent');
client.presenceRows.guest.seenAt=stamp(now);assert.equal(client.presenceStatus('guest'),'online');
client.presenceFresh=false;assert.equal(client.presenceCanPlay(),false);assert.equal(client.presenceStatus('guest'),'unknown');
function mock(presence){
 const docs=new Map([['P-ABCD',room()],['P-ABCD/hands/guest',{cards:[card]}],['P-ABCD/presence/host',{roomCreatedAt:100,seenAt:stamp(now-1000)}]]);
 if(presence)docs.set('P-ABCD/presence/guest',presence);
 const ref=id=>({id,collection:name=>({doc:uid=>ref(id+'/'+name+'/'+uid)})});
 const db={collection:()=>({doc:ref}),runTransaction:async fn=>{
   const writes=[];const out=await fn({get:async r=>({exists:docs.has(r.id),data:()=>docs.get(r.id)}),
      update:(r,d)=>writes.push(()=>docs.set(r.id,{...docs.get(r.id),...d})),set:(r,d)=>writes.push(()=>docs.set(r.id,d))});
   writes.forEach(f=>f());return out;
 }};
 return {db,docs};
}
(async()=>{
 let m=mock({roomCreatedAt:100,seenAt:stamp(now-1000)});
 assert.deepEqual(await substitute(m.db,'host',req,()=>now,stamp),{applied:false},'returning player wins');
 m=mock();assert.deepEqual(await substitute(m.db,'guest',req,()=>now,stamp),{applied:false});
 assert.deepEqual(await substitute(m.db,'host',req,()=>now,stamp),{applied:true});
 assert.equal(m.docs.get('P-ABCD').gameState.revision,1);
 assert.deepEqual(await substitute(m.db,'host',req,()=>now,stamp),{applied:false},'replay rejected');
 assert.equal(m.docs.get('P-ABCD').gameState.players[1].isBot,false);
 assert.equal(m.docs.get('P-ABCD').gameState.players[1].id,'guest');
 console.log('Presencia + CPU servidor OK (transacciones simuladas)');
})().catch(err=>{console.error(err);process.exitCode=1});
