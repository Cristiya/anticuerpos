const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8'),lang=fs.readFileSync('i18n.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
let seed=1;
const random=Object.create(Math);
random.random=()=>((seed=seed*16807%2147483647)/2147483647);
const ctx={Math:random,Date,COLORS:['heart','brain','lung','kidney'],HAND_SIZE:3,TUTORIAL:false,GAME_MODE:'local',MY_ID:'human',
  gameFlags:{hit:false},colorLabel:k=>k,T:k=>k,statCount(){},render(){},showWin(){ctx.wins++},wins:0,advanceTurn(){ctx.advances++},advances:0};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+
  part('function recoveryEnabled','/* Repetir una partida normal')+part('function nextTurnIndex','function beginTurn')+
  part('function runBotTurn','/* ================= BOT AI')+part('function botParam','/* ================= UI STATE')+
  part('function advRule(','function advTurnHooks'),ctx);
function create(n=2,difficulty='normal',enabled=true){
  const players=Array.from({length:n},(_,i)=>Object.assign(ctx.newPlayer('p'+i,'P'+i,true),{persona:i%4}));
  ctx.state={players,deck:ctx.buildDeck(),discard:[],turn:0,turnCount:10,log:[],difficulty,powerRules:2,over:false,winnerId:null};
  if(enabled){ctx.state.recoveryRules=1;ctx.state.recoveryUsed=[];}
  return players;
}
function take(type,color,kind){
  const i=ctx.state.deck.findIndex(c=>c.type===type&&(c.color===color||color===undefined)&&(c.kind===kind||kind===undefined));
  assert.ok(i>=0,'fixture card');return ctx.state.deck.splice(i,1)[0];
}
function place(p,color,status='healthy'){
  const c=take('organ',color);p.board[color]={id:c.id,color,wild:false,status};
}
const cardCount=ctx.buildDeck(()=>0).length;
function validateCards(){
  const s=ctx.state,all=s.deck.concat(s.discard,...s.players.map(p=>p.hand),...s.players.map(p=>Object.values(p.board).filter(Boolean)));
  assert.equal(all.length,cardCount,'conservación de cartas');
  assert.equal(new Set(all.map(c=>c.id)).size,cardCount,'sin duplicados');
  if(s.recoveryUsed){assert.equal(new Set(s.recoveryUsed).size,s.recoveryUsed.length);assert.ok(s.recoveryUsed.length<=s.players.length);}
}
let [p,q]=create();
const tooOld=take('organ','brain'),valid=take('organ','kidney'),special=take('treatment',undefined,'adrenalina'),last=take('virus','lung'),give=take('medicine','heart');
ctx.state.discard.push(tooOld,valid,special,last);p.hand.push(give);
assert.deepEqual(Array.from(ctx.recoverableCards(p),c=>c.id),[last.id,valid.id]);
let before=JSON.stringify(ctx.state);
for(const [a,t,g] of [[p,tooOld.id,give.id],[p,special.id,give.id],[p,valid.id,9999],[q,valid.id,give.id],[p,valid.id,valid.id]])assert.equal(ctx.applyRecovery(a,t,g),false);
assert.equal(JSON.stringify(ctx.state),before);
const randomBefore=seed,deckBefore=ctx.state.deck.length;
assert.ok(ctx.applyRecovery(p,valid.id,give.id));
assert.equal(seed,randomBefore,'intercambio sin azar');assert.equal(ctx.state.deck.length,deckBefore);
assert.equal(p.hand[0].id,valid.id);assert.equal(ctx.state.discard.at(-1).id,give.id);assert.equal(ctx.state.recoveryUsed[0],p.id);
assert.equal(ctx.state.bonus,undefined);assert.equal(ctx.state.turnCount,10);assert.equal(ctx.state.log[0].k,'recover.organ');
assert.equal(ctx.applyRecovery(p,last.id,valid.id),false,'una vez por jugador');validateCards();
ctx.state.turn=1;q.hand.push(take('organ','heart'));assert.ok(ctx.applyRecovery(q,give.id,q.hand[0].id));validateCards();
assert.equal(ctx.state.recoveryUsed.length,2);
[p,q]=create();p.hand=[take('medicine','kidney')];ctx.state.discard=[take('organ','heart')];const received=ctx.state.discard[0];
assert.ok(ctx.planBotRecovery(p,{type:'discard',cardIds:[p.hand[0].id]}));
assert.equal(ctx.planBotRecovery(p,{type:'play'}),null);
const advance=ctx.advances;ctx.runBotTurn(p);assert.equal(ctx.advances,advance+1);assert.equal(p.hand[0].id,received.id);assert.equal(ctx.state.recoveryUsed[0],p.id);validateCards();
[p,q]=create();p.hand=[take('organ','heart')];ctx.state.discard=[take('medicine','kidney')];
assert.equal(ctx.planBotRecovery(p,{type:'discard',cardIds:[p.hand[0].id]}),null,'no intercambiar por descarte de valor inferior');
for(const disable of ['tutorial','online','campaign','tower','daily','old','over','bonus']){
  [p,q]=create();p.hand=[take('medicine','brain')];ctx.state.discard=[take('organ','heart')];
  if(disable==='tutorial')ctx.TUTORIAL=true;else if(disable==='online')ctx.GAME_MODE='online';
  else if(disable==='old'){delete ctx.state.recoveryRules;delete ctx.state.recoveryUsed;}
  else if(disable==='over')ctx.state.over=true;else if(disable==='bonus')ctx.state.bonus=true;else ctx.state.adv={mode:disable};
  assert.equal(ctx.recoverableCards(p).length,0,disable);assert.equal(ctx.applyRecovery(p,ctx.state.discard[0].id,p.hand[0].id),false,disable);
  ctx.GAME_MODE='local';ctx.TUTORIAL=false;
}
for(const key of ['btn.recovery','recovery.title','recovery.rule','recovery.take','recovery.give','recovery.confirm','recovery.unavailable','help.recovery','status.noPlayRecovery','status.raceNoPlayRecovery','log.recover.organ','log.recover.organ.you','log.recover.medicine','log.recover.medicine.you','log.recover.virus','log.recover.virus.you','log.recover.wild.organ','log.recover.wild.organ.you','log.recover.wild.virus','log.recover.wild.virus.you'])
  assert.equal(lang.split("'"+key+"':").length,3,key+' debe existir en ES y EN');
console.log('Recuperación táctica OK: intercambio, límite, legalidad, CPU, preservación y modos');

// Comparación reproducible: las mismas semillas en partidas simuladas, sin jugadores humanos.
// Ninguna diferencia observada demuestra por sí sola el equilibrio o la diversión.
function simulated(enabled,n,diff,startSeed){
  seed=startSeed;const players=create(n,diff,enabled);ctx.state.turnCount=0;ctx.state.turn=Math.floor(random.random()*n);
  players.forEach(p=>ctx.drawToHand(p));
  let swaps=0,turns=0,winner=null;
  while(turns<250){
    const actor=ctx.currentPlayer();ctx.drawToHand(actor);
    const action=ctx.decideBotAction(actor),plan=enabled?ctx.planBotRecovery(actor,action):null;
    if(plan&&ctx.applyRecovery(actor,plan.takeId,plan.giveId))swaps++;
    else if(action.type==='discard')ctx.discardAndRedraw(actor,action.cardIds);
    else if(action.card.kind)ctx.playTreatment(actor,action.card,action.target);
    else ctx.playCard(actor,action.card,action.target);
    validateCards();turns++;
    winner=ctx.checkAnyWin();if(winner)break;
    if(ctx.state.bonus)ctx.state.bonus=false;else ctx.state.turn=ctx.nextTurnIndex();
    ctx.state.turnCount++;
  }
  return {turns,swaps,winner:!!winner};
}
const report=[];
for(const difficulty of ['easy','normal','hard']){
  for(const enabled of [false,true]){
    let turns=0,completed=0,swaps=0,used=0;
    for(let i=0;i<16;i++){
      const n=2+i%4,r=simulated(enabled,n,difficulty,773+i*1381);
      turns+=r.turns;completed+=Number(r.winner);swaps+=r.swaps;used+=Number(r.swaps>0);
    }
    report.push({difficulty,mode:enabled?'recovery':'baseline',games:16,completed,meanTurns:Number((turns/16).toFixed(1)),swaps,used});
  }
}
assert.ok(report.filter(r=>r.mode==='recovery').reduce((n,r)=>n+r.swaps,0)>0,'la CPU debe utilizar realmente la recuperación');
console.table(report);
