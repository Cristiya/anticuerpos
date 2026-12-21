const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const clone=v=>JSON.parse(JSON.stringify(v));
let server, hand, writes, room, recoveries, applied, saved, ctx;
function start(){
  const initial={matchId:100,revision:0,turn:0,turnCount:1,players:[{id:'p',isBot:false},{id:'r',isBot:false}],handCounts:{p:1,r:1},deck:[{id:2}],discard:[],gloveFor:[],log:[],over:false,winnerId:null};
  server=clone(initial);hand=[{id:1}];writes=0;recoveries=0;applied=0;saved=0;
  room={collection:()=>({doc:id=>({id})})};
  const db={runTransaction:async fn=>{const queued=[];await fn({get:async ref=>ref===room?{exists:true,data:()=>({status:'playing',hostId:'p',gameState:clone(server)})}:{exists:true,data:()=>({cards:clone(hand)})},update:(_,d)=>queued.push(()=>{server=clone(d.gameState);writes++}),set:(_,d)=>queued.push(()=>{hand=clone(d.cards)})});queued.forEach(f=>f());}};
  ctx={fbDb:db,onlineRoomRef:room,onlineConfirmed:clone(initial),onlineRoomFresh:true,onlinePending:null,onlineLatestData:null,onlineStats:{cards:1},STATS:{cards:0},saveStats:()=>saved++,MY_ID:'p',myHandCards:[{id:1}],myHandReady:true,botHands:{},botHandReady:{},T:k=>k,render(){},toast(){},clearSelection(){},setTimeout(){},clearTimeout(){},onlineListenerEpoch:1, retryOnlineListeners:()=>{recoveries++;ctx.onlineRoomFresh=false},applyOnlineRoomState:()=>applied++,expiresIn:()=>0,HAND_TTL_MS:12,state:clone(initial)};
  ctx.state.players[0].hand=[{id:2}];ctx.state.players[1].hand=[];
  ctx.state.deck=[];ctx.state.discard=[{id:1}];ctx.state.turn=1;ctx.state.turnCount=2;
  vm.runInNewContext(part('  function canonicalOnline','  /* La versión actual conserva')+ 'function cancelOnlineRetry(){};' +part('  function publicState','  /* Guante de Látex: quien'),ctx);
}
(async()=>{
  start();
  assert.equal(ctx.publicState([ctx.state.players[0]]).handCounts.r,1,'no modificar manos ajenas');
  assert.equal(ctx.sameOnlineState({z:1,a:2},{a:2,z:1}),true);
  ctx.pushOnlineState([ctx.state.players[0]]);
  assert.ok(ctx.onlinePending);
  ctx.pushOnlineState([ctx.state.players[0]]); // bloqueada
  await tick();assert.equal(writes,1);assert.equal(server.revision,1);assert.equal(saved,1);
  assert.ok(ctx.onlinePending,'esperar confirmación de los dos listeners');
  ctx.onlineConfirmed=clone(server);ctx.onlineLatestData={gameState:clone(server)};ctx.settleOnlineWrite();
  assert.ok(ctx.onlinePending,'mismo tamaño de mano no significa mismas cartas');
  ctx.myHandCards=clone(hand);ctx.settleOnlineWrite();
  assert.equal(ctx.onlinePending,null);assert.equal(applied,1);assert.equal(ctx.STATS.cards,1);
  start();server.turnCount++;ctx.pushOnlineState([ctx.state.players[0]]);await tick();
  assert.equal(writes,0,'no sobrescribir la partida nueva');assert.equal(recoveries,1);assert.equal(ctx.STATS.cards,0);
  start();hand=[{id:9}];ctx.pushOnlineState([ctx.state.players[0]]);await tick();
  assert.equal(writes,0,'rechazar mano obsoleta aunque tenga el mismo número de cartas');assert.equal(recoveries,1);
  start();ctx.pushOnlineState([ctx.state.players[0]]);await tick();
  ctx.onlineConfirmed=clone(server);ctx.onlineConfirmed.revision++;
  ctx.onlineLatestData={gameState:clone(ctx.onlineConfirmed)};
  ctx.settleOnlineWrite();assert.equal(ctx.onlinePending,null,'una revisión posterior no espera cartas ya reemplazadas');
  console.log('Sincronización online OK');
})().catch(err=>{console.error(err);process.exitCode=1});
