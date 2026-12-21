const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
let seed=932;const rng=Object.create(Math);rng.random=()=>((seed=seed*16807%2147483647)/2147483647);
const ctx={Math:rng,colorLabel:k=>k,T:k=>k,statCount(){},TUTORIAL:false,gameFlags:{hit:false},HAND_SIZE:3,COLORS:['heart','brain','lung','kidney']};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks'),ctx);
function setup(n=4){
  const ps=Array.from({length:n},(_,i)=>Object.assign(ctx.newPlayer('p'+i,'bot',true),{persona:i}));
  ctx.state={players:ps,deck:ctx.buildDeck(),discard:[],turn:0,turnCount:20,log:[],difficulty:'hard',over:false};
  return ps;
}
function organ(p,c,status='healthy'){p.board[c]={color:c,id:90+ctx.COLORS.indexOf(c),wild:false,status}}
let ps=setup(),b=ps[0];organ(b,'heart','infected');
const medicine={id:100,type:'medicine',color:'heart'};
b.hand=[medicine];
const act=ctx.legalActions(b)[0], before=JSON.stringify(ctx.state);
const ready=ctx.simulate(b,act);
assert.equal(JSON.stringify(ctx.state),before);assert.equal(ctx.simulatingAction,false);
b.pwReady=ctx.state.turnCount+8;
assert.ok(ready-ctx.simulate(b,act)>2.5);
assert.equal(ctx.powerAvailable(b,0),false);
assert.equal(ctx.powerStatus(b),'power.cooldown');
b.pwReady=0;assert.equal(ctx.powerStatus(b),'power.ready');
ctx.TUTORIAL=true;assert.equal(ctx.powerStatus(b),'power.disabled');ctx.TUTORIAL=false;
ps=setup();b=ps[0];organ(ps[1],'heart','infected');
ctx.state.discard=[{id:2,type:'virus',color:'heart'}];
assert.equal(ctx.riskMap(b).heart,.8); // Un virus descartado, no dos.
ps=setup();b=ps[0];organ(b,'heart');organ(b,'brain');organ(b,'lung');organ(ps[1],'heart');
const epidemic={id:110,type:'treatment',kind:'epidemia'};
b.hand=[epidemic];assert.equal(ctx.decideBotAction(b).type,'discard');
ps=setup();b=ps[0];organ(ps[1],'heart');organ(ps[1],'brain');organ(ps[1],'lung');organ(ps[2],'heart');
b.hand=[{id:111,type:'treatment',kind:'anestesia'}];
assert.equal(ctx.decideBotAction(b).target.playerId,ps[1].id);
ps=setup();b=ps[3];organ(b,'heart');organ(b,'brain');organ(b,'lung');
b.hand=[{id:112,type:'organ',color:'kidney'},{id:113,type:'treatment',kind:'anestesia'}];
assert.equal(ctx.decideBotAction(b).card.id,112);
// El virólogo no debe encadenar ataques inútiles si puede completar su propio cuerpo.
ps=setup();b=ps[2];ctx.state.turn=2;organ(ps[0],'heart');
b.hand=[{id:114,type:'organ',color:'lung'},{id:115,type:'virus',color:'heart'}];
assert.equal(ctx.decideBotAction(b).card.id,114);
organ(ps[0],'brain');organ(ps[0],'kidney');
assert.equal(ctx.decideBotAction(b).card.id,115,'un rival a un órgano de ganar requiere respuesta');
ctx.state.adv={mode:'daily',rules:[],perks:[],used:{}};assert.equal(ctx.balancedAI(),false);
console.log('Equilibrio táctico OK');
