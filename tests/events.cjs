const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8'),lang=fs.readFileSync('i18n.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
const stored=new Map();let fail=false;
const storage={getItem:k=>stored.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');stored.set(k,v)}};
const ctx={Date,Math,localStorage:storage,COLORS:['heart','brain','lung','kidney'],HAND_SIZE:3,MY_ID:'human',GAME_MODE:'local',TUTORIAL:false,gameFlags:{hit:false},
  T:k=>k,colorLabel:k=>k,statCount(){},rankSoon(){},botNames:()=>['Dr A','Dr B','Dr C','Dr D'],PERKS:['seed','hand','first_immune','first_protect','second_wind','first_heal'],
  onlineJoining:false,newLocalGameId:()=>Math.random().toString(36),replaceLocalSave:()=>{throw Error('challenge must not replace saved match')},
  showScreen(){},beginTurn(){},showAdvIntro(){},goToSetup(){},openEventMenu(){},clearTimeout(){},toast(){}};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+
  part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+
  part('function advData','function advLivesText')+part('function startAdvMatch','/* abandonar una partida')+
  part('var DAILY_KEY','function dailyEndBlock')+part('var EVENT_KEY','function openEventMenu'),ctx);
assert.equal(ctx.weekKey(new Date(2026,11,28,0,1)),'2026-12-28');
assert.equal(ctx.weekKey(new Date(2027,0,3,23,59)),'2026-12-28');
assert.equal(ctx.weekKey(new Date(2027,0,4,0,1)),'2027-01-04');
assert.equal(ctx.weekKey(new Date(2027,2,28,23,59)),'2027-03-22');
for(const [date,valid] of [['2026-12-28',true],['2026-12-29',false],['2026-02-30',false],['junk',false]]){
  assert.equal(ctx.validEventProgress({week:date,cleared:2}),valid);
}
assert.equal(ctx.validEventProgress({week:'',cleared:1}),false);
const week='2026-12-28';
assert.equal(ctx.eventRecordWin(week,2),'unchanged');
assert.equal(ctx.eventRecordWin(week,1),'saved');
assert.equal(ctx.eventRecordWin(week,1),'unchanged');
assert.equal(ctx.loadEventProgress().cleared,1);
fail=true;assert.equal(ctx.eventRecordWin(week,2),'storage');assert.equal(ctx.eventProgress(week),1);fail=false;
assert.equal(ctx.eventRecordWin(week,2),'saved');
assert.equal(ctx.eventRecordWin(week,3),'saved');
assert.equal(ctx.eventProgress(week),3);
assert.equal(ctx.eventProgress('2027-01-04'),0);
assert.equal(ctx.eventRecordWin('2027-01-04',1),'saved');
assert.equal(ctx.eventRecordWin(week,3),'unchanged');
assert.equal(ctx.eventProgress('2027-01-04'),1);
assert.equal(ctx.dailyRecordWin('2026-12-28'),true);
assert.equal(ctx.dailyRecordWin('2026-12-28'),false);
assert.equal(ctx.dailyRecordWin('2026-12-29'),true);assert.equal(ctx.DAILY.streak,2);
assert.equal(ctx.dailyRecordWin('2026-12-28'),false);assert.equal(ctx.DAILY.wins,2);
assert.equal(ctx.dailyRecordWin('2026-12-31'),true);assert.equal(ctx.DAILY.streak,1);
const today=ctx.dailyDef(new Date(2026,11,28,23,50));
assert.equal(today.key,'2026-12-28');assert.equal(JSON.stringify(today),JSON.stringify(ctx.dailyDef(new Date(2026,11,28,0,1))));
assert.notEqual(today.seed,ctx.dailyDef(new Date(2026,11,29)).seed);
let variants=new Set(),games=0,maxTurns=0,byRound=[[],[],[]],wins=[0,0,0];
const deckSize=ctx.buildDeck(()=>0).length;
for(let i=0;i<16;i++){
  const date=new Date(2026,11,28+i*7,12),w=ctx.weekKey(date),names=new Set();
  for(let n=1;n<=3;n++){
    const def=ctx.eventDef(w,n);
    assert.equal(JSON.stringify(def),JSON.stringify(ctx.eventDef(w,n)));
    names.add(def.name);variants.add(n+':'+def.rules.join());
    assert.equal(def.prof.look,0);
    ctx.advRun={mode:'event',def,d:{level:n,lives:1,perks:def.perks.slice()}};
    assert.equal(ctx.startAdvMatch(),true);
    const original=JSON.stringify({...ctx.state,gameId:null});
    assert.equal(ctx.startAdvMatch(),true);assert.equal(JSON.stringify({...ctx.state,gameId:null}),original);
    assert.equal(ctx.state.adv.week,w);assert.equal(ctx.state.adv.level,n);
    assert.ok(ctx.balancedAI());
    const total=deckSize+Number(def.perks.includes('seed'))+2*Number(def.rules.includes('headStart'));
    let ended=false;
    for(let turn=0;turn<450;turn++){
      const actor=ctx.currentPlayer();ctx.drawToHand(actor);
      const act=ctx.decideBotAction(actor);
      if(act.type==='discard')ctx.discardAndRedraw(actor,act.cardIds);
      else {
        const signature=a=>JSON.stringify([a.card.id,a.target]);
        assert.ok(ctx.legalActions(actor).some(a=>signature(a)===signature(act)),'legal action');
        if(act.card.kind)ctx.playTreatment(actor,act.card,act.target);else ctx.playCard(actor,act.card,act.target);
      }
      const all=ctx.state.deck.concat(ctx.state.discard,...ctx.state.players.map(p=>p.hand),...ctx.state.players.map(p=>Object.values(p.board).filter(Boolean)));
      assert.equal(all.length,total);assert.equal(new Set(all.map(c=>c.id)).size,total);
      const winner=ctx.checkAnyWin();if(winner){games++;ended=true;maxTurns=Math.max(maxTurns,turn+1);byRound[n-1].push(turn+1);if(winner.id==='human')wins[n-1]++;break;}
      ctx.advTurnHooks();if(ctx.state.bonus)ctx.state.bonus=false;else ctx.state.turn=ctx.nextTurnIndex();ctx.state.turnCount++;
    }
    assert.ok(ended,'tournament ended within 450 turns: '+w+' round '+n);
  }
  assert.equal(names.size,3);
}
assert.equal(variants.size,9);
// Alternative victory is symmetric and does not change standard matches.
const d=ctx.eventDef(week,3);
ctx.advRun={mode:'event',def:d,d:{level:3,lives:1,perks:d.perks.slice()}};ctx.startAdvMatch();
assert.equal(ctx.state.adv.goal,'immune3');
for(const actor of ctx.state.players){
  ctx.state.players.forEach(p=>ctx.COLORS.forEach(c=>p.board[c]=null));
  for(const c of ctx.COLORS.slice(0,3))actor.board[c]={color:c,id:ctx.COLORS.indexOf(c)+9000,status:'immune',wild:false};
  actor.board.lung.status='vaccinated';
  assert.equal(ctx.checkWin(actor),false);
  actor.board.lung.status='immune';
  assert.equal(ctx.checkAnyWin(),actor);
  ctx.state.adv.goal=null;assert.equal(ctx.checkWin(actor),false);
  ctx.state.adv.goal='immune3';
  for(const mode of ['local','campaign','tower','daily']){ctx.state.adv.mode=mode;assert.equal(ctx.checkWin(actor),false);}
  ctx.state.adv.mode='event';
  ctx.state.adv=null;assert.equal(ctx.checkWin(actor),false);ctx.state.adv={mode:'event',goal:'immune3',rules:[],perks:[],used:{}};
}
// The hard AI can identify a legal move completing the alternative goal.
const [human,bot]=ctx.state.players;ctx.COLORS.forEach(c=>{human.board[c]=null;bot.board[c]=null;});
for(const c of ctx.COLORS.slice(0,3))bot.board[c]={color:c,id:ctx.COLORS.indexOf(c)+9000,status:c==='lung'?'vaccinated':'immune',wild:false};
human.board.heart={color:'heart',id:9004,status:'healthy',wild:false};bot.hand=[{id:123,type:'medicine',color:'lung'},{id:124,type:'virus',color:'heart'}];
ctx.state.turn=1;assert.equal(ctx.decideBotAction(bot).card.id,123);

for(const key of [...src.matchAll(/['"](event\.[a-zA-Z]+|daily\.previous[A-Za-z]+)['"]/g)].map(m=>m[1]).filter(x=>x!=='event.stage')){
  assert.equal(lang.split("'"+key+"':").length,3,key);
}
console.log('Torneo semanal OK:',games,'partidas, 9 combinaciones, máximo',maxTurns,'turnos. Medias por ronda:',byRound.map(a=>a.reduce((x,y)=>x+y,0)/a.length),'victorias CPU humana:',wins);
