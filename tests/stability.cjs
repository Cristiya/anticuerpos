const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
const ctx={Math,colorLabel:k=>k,T:k=>k,statCount(){},TUTORIAL:false,gameFlags:{hit:false},HAND_SIZE:3,COLORS:['heart','brain','lung','kidney']};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks'),ctx);
function organ(p,c,status='healthy'){p.board[c]={color:c,id:90+ctx.COLORS.indexOf(c),status}}
function begin(){
  const p=ctx.newPlayer('human','Player',false), b=ctx.newPlayer('bot','Bot',true);
  ctx.state={players:[p,b],deck:[],discard:[],turn:1,turnCount:10,log:[],difficulty:'normal'};
  return [p,b];
}
// An epidemic infects healthy organs, but removing vaccination is not infection.
let [p,b]=begin();
organ(p,'heart');organ(b,'heart','vaccinated');
let epidemic={id:1,type:'treatment',kind:'epidemia'};
b.hand=[epidemic];ctx.playTreatment(b,epidemic,{color:'heart'});
assert.equal(p.wasInfected,true);assert.equal(p.board.heart.status,'infected');
assert.equal(b.wasInfected,false);assert.equal(b.board.heart.status,'healthy');
// Curing cannot erase the infection history. Serialization keeps it for online/rejoin.
let medicine={id:2,type:'medicine',color:'heart'};p.hand=[medicine];
ctx.playCard(p,medicine,{playerId:p.id,slot:'heart'});
assert.equal(p.board.heart.status,'healthy');assert.equal(JSON.parse(JSON.stringify(p)).wasInfected,true);
// A stale/duplicate discard id must not grant an extra card.
[p,b]=begin();p.hand=[{id:3,type:'organ',color:'heart'}];ctx.state.deck=[{id:4,type:'organ',color:'lung'},{id:5,type:'virus',color:'brain'}];
ctx.discardAndRedraw(p,[3,3,999]);assert.equal(p.hand.length,1);assert.equal(ctx.state.deck.length,1);
// Online players must wait for their own hand and a matching card count.
[p,b]=begin();ctx.GAME_MODE='online';ctx.MY_ID=p.id;ctx.state.turn=0;ctx.onlinePending=null;ctx.onlineRoomFresh=true;
ctx.state.handCounts={human:1};ctx.myHandReady=false;assert.equal(ctx.isHumanTurn(),false);
ctx.myHandReady=true;assert.equal(ctx.isHumanTurn(),false);p.hand=[{id:10,type:'organ',color:'kidney'}];assert.equal(ctx.isHumanTurn(),true);
// Two runs with the same seed and actions have identical results, including recycling and CPU decisions.
function run(seed){
  const [p,b]=begin();ctx.GAME_MODE='local';ctx.MY_ID='human';
  ctx.state.randomSeed=seed;ctx.state.deck=ctx.buildDeck(()=>ctx.gameRandom());ctx.state.difficulty='hard';ctx.state.turn=1;
  p.isBot=true;p.persona=1;b.persona=0;
  ctx.state.players.forEach(x=>ctx.drawToHand(x));
  for(let i=0;i<80;i++){
    const actor=ctx.currentPlayer();ctx.drawToHand(actor);
    const act=ctx.decideBotAction(actor);
    if(act.type==='discard')ctx.discardAndRedraw(actor,act.cardIds);
    else if(act.card.kind)ctx.playTreatment(actor,act.card,act.target);else ctx.playCard(actor,act.card,act.target);
    if(ctx.checkAnyWin())break;
    if(ctx.state.bonus)ctx.state.bonus=false;else ctx.state.turn=ctx.nextTurnIndex();
    ctx.state.turnCount++;
  }
  ctx.state.deck=[];ctx.state.discard=[{id:200,type:'virus',color:'heart'},{id:201,type:'virus',color:'brain'},{id:202,type:'organ',color:'lung'}];
  ctx.drawOne(p);
  return JSON.stringify(ctx.state);
}
assert.equal(run(284),run(284));assert.notEqual(run(284),run(285));
console.log('Estabilidad OK');
