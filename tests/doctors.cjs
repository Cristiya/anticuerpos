const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
let seed=932;
const rng=Object.create(Math);
rng.random=()=>((seed=seed*16807%2147483647)/2147483647);
const ctx={Math:rng,colorLabel:k=>k,T:k=>k,statCount(){},TUTORIAL:false,gameFlags:{hit:false},HAND_SIZE:3,COLORS:['heart','brain','lung','kidney']};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks'),ctx);
function begin(level,order){
  const players=order.map((persona,i)=>Object.assign(ctx.newPlayer('p'+i,'bot',true),{persona}));
  ctx.state={players,deck:ctx.buildDeck(),discard:[],turn:0,turnCount:0,log:[],difficulty:level};
  return players;
}
function organ(p,c,status='healthy'){p.board[c]={color:c,id:90+ctx.COLORS.indexOf(c),status}}
const picks=[];
for(let id=0;id<4;id++){
  const [b,o]=begin('normal',[id,0]);b.ai={slip:0,noise:0};
  organ(b,'heart');organ(o,'brain');
  b.hand=[{type:'organ',color:'lung',id:10},{type:'medicine',color:'heart',id:11},{type:'virus',color:'brain',id:12},{type:'treatment',kind:'anestesia',id:13}];
  picks.push(ctx.decideBotAction(b).card.id);
  organ(b,'kidney');organ(b,'brain');
  for(const lvl of ['normal','hard']){b.level=lvl;assert.equal(ctx.decideBotAction(b).card.id,10)}
  ctx.MY_ID=o.id;ctx.gameFlags.hit=false;
  const before=JSON.stringify(ctx.state);
  ctx.decideBotAction(b);
  assert.equal(ctx.gameFlags.hit,false);assert.equal(JSON.stringify(ctx.state),before);ctx.MY_ID='human';
}
assert.deepEqual(picks,[12,11,10,13]);
// Las habilidades de las partidas v2 cambian sin alterar guardados, Internet o reto diario.
const cooldowns=[5,5,1,1];
for(let idx=0;idx<4;idx++){
  const ps=begin('hard',[0,1,2,3]), actor=ps[idx];
  ctx.state.powerRules=2;ctx.state.turn=idx;ctx.state.turnCount=20;
  assert.equal(ctx.usesBalancedPowers(),true);
  assert.equal(ctx.powerDescription(idx),'power.'+idx+'.balanced');
  assert.equal(ctx.powerCooldown(idx),cooldowns[idx]);
  ctx.powerDraw(actor,idx);
  assert.equal(ctx.state.bonus,true);
  assert.equal(actor.pwReady,20+4*cooldowns[idx]);
  assert.equal(ctx.powerAvailable(actor,idx),false);
  ctx.state.bonus=false;ctx.state.turnCount=actor.pwReady-1;
  assert.equal(ctx.powerAvailable(actor,idx),false);
  ctx.state.turnCount++;
  assert.equal(ctx.powerAvailable(actor,idx),true);
  for(const other of [0,1,2,3].filter(n=>n!==idx))assert.equal(ctx.powerAvailable(actor,other),false);
  ctx.GAME_MODE='online';assert.equal(ctx.usesBalancedPowers(),false);assert.equal(ctx.powerCooldown(idx),[2,3,2,0][idx]);ctx.state.onlineProtocol=2;assert.equal(ctx.usesBalancedPowers(),true);assert.equal(ctx.powerCooldown(idx),cooldowns[idx]);delete ctx.state.onlineProtocol;ctx.GAME_MODE='local';
  ctx.state.adv={mode:'daily',rules:[],perks:[],used:{}};assert.equal(ctx.usesBalancedPowers(),false);assert.equal(ctx.powerDescription(idx),'power.'+idx+'.desc');
  ctx.state.adv=null;ctx.TUTORIAL=true;assert.equal(ctx.powerAvailable(actor,idx),false);ctx.TUTORIAL=false;
}
// Las tres especialidades originales conservan sus acciones reales de activación.
for(const [idx,status] of [[0,'infected'],[1,'healthy'],[2,'healthy']]){
  const ps=begin('hard',[0,1,2,3]), actor=ps[idx], owner=idx===2?ps[3]:actor;
  ctx.state.powerRules=2;ctx.state.turn=idx;ctx.state.turnCount=20;
  organ(owner,'heart',status);
  const c={id:idx===2?6:9,type:idx===2?'virus':'medicine',color:'heart'};
  actor.hand=[c];ctx.playCard(actor,c,{playerId:owner.id,slot:'heart'});
  assert.equal(ctx.state.bonus,true);
  assert.equal(actor.pwReady,20+4*cooldowns[idx]);
  assert.equal(owner.board.heart.status,idx===0?'healthy':idx===1?'vaccinated':'infected');
}
// Prueba de activaciones reales de los cirujanos, sin acumular turnos durante la recarga.
for(const version of [undefined,2]){
  const ps=begin('hard',[0,1,2,3]), surgeon=ps[3];
  ctx.state.turn=3;ctx.state.powerRules=version;ctx.state.turnCount=20;
  const regen={id:71,type:'treatment',kind:'regen'}, heart={id:0,type:'organ',color:'heart'};
  surgeon.hand=[regen];ctx.state.discard=[heart];ctx.playTreatment(surgeon,regen,{color:'heart'});
  assert.equal(surgeon.board.heart.status,'healthy');assert.equal(!!ctx.state.bonus,version===2);
  assert.ok(ctx.state.discard.every(c=>c.id!==heart.id));
  ctx.state.bonus=false;
  const weaken={id:69,type:'treatment',kind:'inmuno'};organ(ps[0],'brain','immune');
  surgeon.hand=[weaken];ctx.playTreatment(surgeon,weaken,{playerId:ps[0].id,color:'brain'});
  assert.equal(ps[0].board.brain.status,'vaccinated');assert.equal(!!ctx.state.bonus,false);
  ctx.state.turnCount=24;surgeon.hand=[weaken];ctx.playTreatment(surgeon,weaken,{playerId:ps[0].id,color:'brain'});
  assert.equal(ps[0].board.brain.status,'healthy');assert.equal(!!ctx.state.bonus,version===2);
  ctx.state.bonus=false;
  organ(surgeon,'lung','infected');const amput={id:58,type:'treatment',kind:'amputacion'};
  surgeon.hand=[amput];ctx.playTreatment(surgeon,amput,{color:'lung'});
  assert.equal(ctx.state.bonus,true);assert.equal(surgeon.board.lung,null);
}
console.log('Same hand:',picks);
for(const level of ['easy','normal','hard']){
 const stats=Array.from({length:4},()=>({wins:0,virus:0,medicine:0,organ:0,treatment:0,discard:0}));
 let total=0,longest=0;
 for(let i=0;i<80;i++){
   const ps=begin(level,ctx.shuffle([0,1,2,3]));ctx.state.powerRules=2;
   ps.forEach(p=>ctx.drawToHand(p));
   for(;ctx.state.turnCount<3000;ctx.state.turnCount++){
     const b=ctx.currentPlayer(),count=stats[b.persona];ctx.drawToHand(b);
     const act=ctx.decideBotAction(b);total++;
     if(act.type==='discard'){count.discard++;ctx.discardAndRedraw(b,act.cardIds)}
     else{
       assert.ok(ctx.legalActions(b).some(a=>a.card.id===act.card.id&&JSON.stringify(a.target)===JSON.stringify(act.target)));
       count[act.card.type]++;
       if(act.card.kind)ctx.playTreatment(b,act.card,act.target);else ctx.playCard(b,act.card,act.target);
     }
     if(ctx.checkAnyWin()){stats[ctx.checkAnyWin().persona].wins++;break}
     if(ctx.state.bonus)ctx.state.bonus=false;else ctx.state.turn=ctx.nextTurnIndex();
   }
   longest=Math.max(longest,ctx.state.turnCount+1);assert.ok(ctx.checkAnyWin(),level+' stalled '+i);
 }
 console.log(level,total,longest);console.table(stats);
}
