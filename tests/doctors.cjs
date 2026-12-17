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
console.log('Same hand:',picks);
for(const level of ['easy','normal','hard']){
 const stats=Array.from({length:4},()=>({wins:0,virus:0,medicine:0,organ:0,treatment:0,discard:0}));
 let total=0,longest=0;
 for(let i=0;i<80;i++){
   const ps=begin(level,ctx.shuffle([0,1,2,3]));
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
