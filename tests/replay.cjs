const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8'),lang=fs.readFileSync('i18n.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
const elements=new Map(),storage=new Map(),timers=new Map();
let timer=0,allowReplace=true,setup=0,awards=0,screen='setup',recorded=new Set();
const root={html:'',set innerHTML(html){
  this.html=html;elements.clear();
  for(const [,id] of html.matchAll(/<button id="([^"]+)"/g))elements.set(id,{disabled:false,addEventListener(_,fn){this.click=fn}});
},get innerHTML(){return this.html}};
const ctx={Math,Date,gameFlags:{hit:false},COLORS:['heart','brain','lung','kidney'],HAND_SIZE:3,TUTORIAL:false,GAME_MODE:'local',MY_ID:'human',
  T:(k)=>k,difficulty:'hard',firstDoctor:2,onlineJoining:false,advRun:null,sceneSession:0,reduceMotion:true,
  fxLayer:{innerHTML:'old'},STATS:{xp:0},Sfx:{play(){}},Music:{pause(){}},clearPlayFx(){},SHIELD_ICON:'',statCount(){},organIcon:k=>k,escapeHtml:s=>s,
  botNames:()=>['A','B','C','D'],isOnlineHost:true,toast(){},clearSelection(){},render(){},saveStats(){},rewardSummary(){return ''},
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  document:{hidden:false,querySelector(){return null},getElementById(id){return id==='overlayRoot'?root:id==='screenGame'?{hidden:screen!=='game'}:elements.get(id)}},
  resetGameUi(){ctx.state=null;ctx.resetCount=(ctx.resetCount||0)+1;ctx.prevSlots=null;ctx.gameFlags={hit:false}},
  setTimeout(fn,delay){timers.set(++timer,{fn,delay});return timer},clearTimeout(id){timers.delete(id)},
  showScreen(name){screen=name},goToSetup(){setup++;screen='setup'},leaveOnlineRoomSilently(){},runBotTurn(){ctx.botRuns=(ctx.botRuns||0)+1},
  window:{confirm:()=>allowReplace,alert(){}},
  immuneFinalEnabled(){return false;},dailyEndBlock(){return {html:'daily-only',bind(){}}},advEndBlock(){return {html:'adventure-only',bind(){}}},
  recordGame(){if(!recorded.has(ctx.state.gameId)){recorded.add(ctx.state.gameId);awards++;ctx.STATS.xp+=10}return []}};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+
  part('function localRematchOptions','function advanceTurn')+part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks')+
  part('function localMatchRecap','/* ================= Guardado de partidas locales')+
  part('  var LOCAL_SAVE_KEY','  function refreshResumeUI'),ctx);
function finish(won,healthy=3,infected=false){
  const human=ctx.state.players[0],winner=won?human:ctx.state.players[1];
  ctx.COLORS.forEach((c,i)=>{
    human.board[c]=i<healthy?{status:i===0?'immune':'healthy'}:infected&&i===healthy?{status:'infected'}:null;
    if(!won)winner.board[c]={status:'healthy'};
  });
  ctx.state.winnerId=winner.id;ctx.showWin(winner);return winner;
}
function json(value){return JSON.parse(JSON.stringify(value))}
for(let count=1;count<=4;count++){
  ctx.difficulty=['easy','normal','hard'][count%3];ctx.firstDoctor=2;
  assert.ok(ctx.startGameLocal(count));
  const old=ctx.state,roster=old.players.slice(1).map(p=>p.persona),oldGameId=old.gameId,opening=old.openingTurn;
  assert.equal(roster[0],2);assert.equal(new Set(roster).size,count);
  const oldTimer=timers.get(ctx.botTimer);
  const oldAwards=awards;
  finish(false,3,true);assert.match(root.innerHTML,/3\/4/);assert.match(root.innerHTML,/win.tipCloseCure/);
  const button=elements.get('localRematch');assert.ok(button);assert.ok(elements.has('playAgain'));
  // An unrelated active checkpoint must not be deleted without consent.
  if(count===1){
    // Save a valid new match snapshot, then restore the finished one.
    assert.ok(ctx.startGameLocal(1));const saved=storage.get(ctx.LOCAL_SAVE_KEY);
    ctx.state=old;ctx.showWin(old.players[1]);storage.set(ctx.LOCAL_SAVE_KEY,saved);
    allowReplace=false;const blocked=elements.get('localRematch');blocked.click();assert.equal(ctx.state,old);assert.equal(blocked.disabled,false);
    assert.equal(storage.get(ctx.LOCAL_SAVE_KEY),saved);allowReplace=true;blocked.click();
  } else button.click();
  const next=ctx.state;assert.notEqual(next.gameId,oldGameId);assert.equal(next.difficulty,old.difficulty);
  assert.deepEqual(json(next.players.slice(1).map(p=>p.persona)),json(roster));
  assert.equal(next.openingTurn,(opening+1)%(count+1));assert.equal(next.turn,next.openingTurn);
  assert.equal(next.turnCount,0);assert.equal(next.over,false);assert.equal(next.recoveryRules,1);assert.equal(next.doctorRules,1);assert.equal(next.recoveryUsed.length,0);assert.equal(next.winnerId,null);assert.ok(next.discard.length<=(next.difficulty==='hard'?count+1:0));
  assert.ok(next.players.every(p=>p.hand.length===3&&Object.values(p.board).every(o=>o===null)));
  assert.equal(root.innerHTML,'');assert.equal(screen,'game');assert.equal(ctx.fxLayer.innerHTML,'');
  const save=ctx.readLocalSave();assert.equal(save.match.gameId,next.gameId);assert.equal(save.match.openingTurn,next.openingTurn);
  assert.equal(awards,oldAwards+1);
  // A stale event cannot start a second game or play a bot turn in the new one.
  button.click();assert.equal(ctx.state,next);
  const before=ctx.botRuns||0;if(oldTimer)oldTimer.fn();assert.equal(ctx.botRuns||0,before);
  finish(true,4);assert.match(root.innerHTML,/4\/4/);assert.match(root.innerHTML,/win.tipComplete/);
  const close=elements.get('playAgain');close.click();assert.equal(screen,'setup');assert.equal(setup,count);
}
const last=ctx.state,opts=ctx.localRematchOptions(last,'local',false);
assert.ok(opts);assert.equal(ctx.localRematchOptions(last,'online',false),null);
assert.equal(ctx.localRematchOptions(last,'local',true),null);
for(const mode of ['campaign','tower','daily'])assert.equal(ctx.localRematchOptions({...last,adv:{mode}},'local',false),null);
assert.equal(ctx.localRematchOptions({...last,over:false},'local',false),null);
const legacy={...last,openingTurn:undefined,players:last.players.map(p=>({...p,persona:undefined}))};
const legacyOpts=ctx.localRematchOptions(legacy,'local',false);
assert.equal(legacyOpts.openingTurn,null);assert.equal(new Set(legacyOpts.roster).size,4);
assert.equal(ctx.localMatchRecap({board:{heart:{status:'infected'}}}).tip,'win.tipCure');
assert.equal(ctx.localMatchRecap({board:{}}).tip,'win.tipBuild');
for(const key of ['localRematch','changeMatch','newHand','yourResult','healthy','infected','immune','tipComplete','tipClose','tipCloseCure','tipCure','tipBuild'])
  assert.equal(lang.split("'win."+key+"':").length,3,key+' debe existir en ES y EN');
ctx.startGameLocal(1,{roster:[0],difficulty:'normal',openingTurn:1});
assert.equal(timers.get(ctx.botTimer).delay,500);
ctx.reduceMotion=false;ctx.scheduleLocalBot();assert.equal(timers.get(ctx.botTimer).delay,850);
ctx.reduceMotion=true;ctx.TUTORIAL=true;ctx.scheduleLocalBot();assert.equal(timers.get(ctx.botTimer).delay,850);
ctx.TUTORIAL=false;ctx.state.adv={mode:'campaign'};ctx.scheduleLocalBot();assert.equal(timers.get(ctx.botTimer).delay,850);
console.log('Revancha local OK: 1–4 rivales, nueva partida, guardado, rotación, resumen, modos y ritmo');
