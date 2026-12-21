const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
let seed=932;const rng=Object.create(Math);rng.random=()=>((seed=seed*16807%2147483647)/2147483647);
const ctx={Math:rng,colorLabel:k=>k,T:k=>k,statCount(){},TUTORIAL:false,gameFlags:{hit:false},HAND_SIZE:3,COLORS:['heart','brain','lung','kidney']};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks'),ctx);
// Uso: node tests/balance-benchmark.cjs [app.js] [partidas] [offset de semillas] [normal|hard|both] [standard|legacy|rotate|no-powers] [jugadores 2-5]
const runs=Number(process.argv[3]||120), offset=Number(process.argv[4]||0);
const levelFilter=process.argv[5]||'both',mode=process.argv[6]||'standard',n=Number(process.argv[7]||4);
assert.ok(Number.isInteger(offset)&&offset>=0&&offset<=100000);
assert.ok(['normal','hard','both'].includes(levelFilter));
assert.ok(['standard','legacy','rotate','no-powers'].includes(mode));
assert.ok(Number.isInteger(n)&&n>=2&&n<=5);
// Controles de diagnóstico exclusivos de este proceso; no se modifican las reglas del juego.
if(mode==='rotate'){const power=ctx.powerOf;ctx.powerOf=p=>(power(p)+2)%4;}
if(mode==='no-powers')ctx.powerDraw=()=>{};
assert.ok(Number.isInteger(runs)&&runs>0&&runs<=5000);
for(const level of levelFilter==='both'?['normal','hard']:[levelFilter]){
 const wins=Array(n).fill(0), totals=Array(n).fill(0), style=[0,0,0,0];let turns=0,max=0; const lengths=[],startWins=Array(n).fill(0),bonusTurns=Array(n).fill(0);
 for(let i=0;i<runs;i++){
   seed=193+(i+offset)*7919;const ps=ctx.shuffle(n===5?[0,1,2,3,0]:[0,1,2,3]).slice(0,n).map((persona,j)=>Object.assign(ctx.newPlayer('p'+j,'bot',true),{persona}));
   ctx.state={players:ps,deck:ctx.buildDeck(),discard:[],turn:(i+offset)%n,turnCount:0,log:[],difficulty:level};
   if(mode!=='legacy')ctx.state.powerRules=2;
   ps.forEach(p=>ctx.drawToHand(p));
   for(;ctx.state.turnCount<3000;ctx.state.turnCount++){
     const b=ctx.currentPlayer(),idx=ctx.state.turn;ctx.drawToHand(b);totals[idx]++;
     const act=ctx.decideBotAction(b);
     if(act.type==='discard')ctx.discardAndRedraw(b,act.cardIds);
     else{assert.ok(ctx.legalActions(b).some(a=>a.card.id===act.card.id&&JSON.stringify(a.target)===JSON.stringify(act.target)));if(act.card.kind)ctx.playTreatment(b,act.card,act.target);else ctx.playCard(b,act.card,act.target);}
     if(ctx.checkAnyWin()){const win=ctx.checkAnyWin();wins[ps.indexOf(win)]++;style[win.persona]++;startWins[(ps.indexOf(win)-(i+offset)%n+n)%n]++;break}
     if(ctx.state.bonus){bonusTurns[idx]++;ctx.state.bonus=false;}else ctx.state.turn=ctx.nextTurnIndex();
   }
   assert.ok(ctx.checkAnyWin());lengths.push(ctx.state.turnCount+1);turns+=ctx.state.turnCount+1;max=Math.max(max,ctx.state.turnCount+1);
 }
 lengths.sort((a,b)=>a-b);
 const percentile=p=>lengths[Math.ceil(lengths.length*p)-1];
 console.log(JSON.stringify({level,runs,offset,mode,players:n,wins,style,startWins,bonusTurns,totals,average:turns/runs,median:percentile(.5),p90:percentile(.9),p95:percentile(.95),max}));
}
