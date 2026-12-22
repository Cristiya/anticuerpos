const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
let now=1000,seq=0,timers=new Map(),listener,applied=0,lobbies=0,leaves=0,unsubs=0,renders=0;
const room={onSnapshot(opts,ok,error){assert.equal(opts.includeMetadataChanges,true);listener={ok,error};return ()=>unsubs++}};
const gs={matchId:42,revision:0,turnCount:1,turn:0,players:[{id:'p',name:'P'},{id:'r',name:'R'}],gloveFor:[]};
const data={status:'playing',hostId:'p',seats:[{clientId:'p'},{clientId:'r'}],gameState:gs};
const ctx={onlineRoomCode:'ABCD',onlineRoomRef:room,onlineUnsub:null,onlineRoomFresh:false,onlineLatestData:null,onlineConfirmed:null,onlinePending:null,
  MY_ID:'p',GAME_MODE:'online',isOnlineHost:true,state:gs,myHandReady:true,botHandReady:{},lastRoom:data,
  Date:{now:()=>now},setTimeout(fn,delay){const id=++seq;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),
  render:()=>renders++,renderActionBar(){},renderLobby:()=>lobbies++,toast(){},T:k=>k,
  startHandListeners(){ctx.myHandReady=false},trackHost(d){ctx.lastRoom=d},applyOnlineRoomState(){applied++},settleOnlineWrite(){},
  onlineClone:v=>JSON.parse(JSON.stringify(v)),leaveOnlineRoomSilently(){leaves++;ctx.onlineRoomRef=null},goToSetup(){},
  document:{getElementById:()=>({hidden:true,innerHTML:''})},glovePending:()=>false,currentPlayer:()=>ctx.state.players[ctx.state.turn]};
vm.runInNewContext(part('  function supportedOnlineGame','  // Presencia V2')+part('  function subscribeOnlineRoom','  function applyOnlineRoomState')+part('  var SKIP_DELAY_MS','  function skipAbsent'),ctx);
function snap(d,fromCache=false,exists=true){return {exists,metadata:{fromCache,hasPendingWrites:false},data:()=>d}}
function runTimer(){const id=ctx.onlineRetryTimer;const t=timers.get(id);assert.ok(t);timers.delete(id);t.fn();return t.delay}
assert.equal(ctx.supportedOnlineGame(gs),true);
assert.equal(ctx.supportedOnlineGame({...gs,onlineProtocol:2}),false);
assert.equal(ctx.supportedOnlineGame({...gs,powerRules:2}),false);
ctx.subscribeOnlineRoom();listener.ok(snap(data,true));assert.equal(applied,0);
listener.ok(snap(data));assert.equal(applied,1);assert.equal(ctx.onlineRoomFresh,true);
const first=listener;first.error(new Error('unavailable'));assert.equal(ctx.onlineRoomFresh,false);assert.equal(ctx.myHandReady,false);
first.ok(snap(data));assert.equal(applied,1,'ignorar callbacks de listener fallido');
assert.equal(runTimer(),1000);assert.equal(unsubs,1);assert.notEqual(first,listener);
listener.error(new Error('unavailable'));assert.equal(runTimer(),2000);
ctx.onlinePending={ack:true};listener.ok(snap(data));assert.ok(ctx.onlinePending,'no descartar una escritura confirmada al reconectar');
ctx.onlinePending=null;ctx.myHandReady=true;ctx.onlineHealthy();assert.equal(ctx.onlineRetryCount,0);
listener.ok(snap({...data,seats:[]},true));assert.equal(leaves,0,'caché no puede expulsar');
listener.ok(snap(data,true,false));assert.equal(leaves,0,'caché no puede cerrar sala');
listener.ok(snap(data));ctx.state={...gs,turn:1};
assert.equal(ctx.skipTarget(),null);now+=20001;assert.equal(ctx.skipTarget().id,'r');
ctx.state.revision=1;assert.equal(ctx.skipTarget(),null,'robar cartas reinicia espera');
now+=20001;assert.equal(ctx.skipTarget().id,'r');ctx.onlineRoomFresh=false;assert.equal(ctx.skipTarget(),null);
ctx.onlineRoomFresh=true;assert.equal(ctx.skipTarget(),null,'recuperar red reinicia espera');
listener.ok(snap({...data,gameState:{...gs,onlineProtocol:2}}));assert.equal(leaves,1);
// Comprobación estructural de reglas: cadenas cerradas, delimitadores y un único bloque.
// No sustituye a la compilación real en el emulador.
const rules=fs.readFileSync('firestore.rules','utf8');
let stripped=rules.replace(/\/\/[^\n]*/g,'').replace(/'[^'\n]*'/g,"''");
assert.ok(!stripped.includes("'''"));assert.ok(!stripped.includes("'") || !stripped.replace(/''/g,'').includes("'"),'cadena sin cerrar');
const stack=[];for(const c of stripped){if('{(['.includes(c))stack.push(c);else if('})]'.includes(c))assert.equal(stack.pop(),({'}':'{',')':'(',']':'['})[c]);}
assert.equal(stack.length,0);assert.equal((rules.match(/match \/rooms\//g)||[]).length,1);
console.log('Recuperación online OK (listeners simulados; reglas: estructura, no compilación)');
