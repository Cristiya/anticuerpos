const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
let seed=932;const rng=Object.create(Math);rng.random=()=>((seed=seed*16807%2147483647)/2147483647);
const ctx={Math:rng,colorLabel:k=>k,T:k=>k,statCount(){},TUTORIAL:false,gameFlags:{hit:false},HAND_SIZE:3,COLORS:['heart','brain','lung','kidney']};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks'),ctx);
for(const level of ['normal','hard']){
 const wins=[0,0,0,0], totals=[0,0,0,0], style=[0,0,0,0];let turns=0,max=0;
 for(let i=0;i<120;i++){
   seed=193+i*7919;const ps=ctx.shuffle([0,1,2,3]).map((persona,j)=>Object.assign(ctx.newPlayer('p'+j,'bot',true),{persona}));
   ctx.state={players:ps,deck:ctx.buildDeck(),discard:[],turn:i%4,turnCount:0,log:[],difficulty:level};
   ps.forEach(p=>ctx.drawToHand(p));
   for(;ctx.state.turnCount<3000;ctx.state.turnCount++){
     const b=ctx.currentPlayer(),idx=ctx.state.turn;ctx.drawToHand(b);totals[idx]++;
     const act=ctx.decideBotAction(b);
     if(act.type==='discard')ctx.discardAndRedraw(b,act.cardIds);
     else{assert.ok(ctx.legalActions(b).some(a=>a.card.id===act.card.id&&JSON.stringify(a.target)===JSON.stringify(act.target)));if(act.card.kind)ctx.playTreatment(b,act.card,act.target);else ctx.playCard(b,act.card,act.target);}
     if(ctx.checkAnyWin()){const win=ctx.checkAnyWin();wins[ps.indexOf(win)]++;style[win.persona]++;break}
     if(ctx.state.bonus)ctx.state.bonus=false;else ctx.state.turn=ctx.nextTurnIndex();
   }
   assert.ok(ctx.checkAnyWin());turns+=ctx.state.turnCount+1;max=Math.max(max,ctx.state.turnCount+1);
 }
 console.log(JSON.stringify({level,wins,style,totals,average:turns/120,max}));
}
