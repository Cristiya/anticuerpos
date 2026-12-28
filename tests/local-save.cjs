const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
const data=new Map();let confirm=true, alerts=0, rendered=0, scheduled=0, writes=0;
const ctx={onlineJoining:false,Math,Date,colorLabel:k=>k,T:k=>k,statCount(){},TUTORIAL:false,gameFlags:{hit:false},HAND_SIZE:3,COLORS:['heart','brain','lung','kidney'],
  ADV:{camp:{level:1,perks:[]},tower:{level:5,lives:3,perks:['hand','seed']}},STATS:{rewarded:[]},
  localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
  saveStats(){writes++},saveAdv(){},window:{confirm:()=>confirm,alert(){alerts++}},document:{getElementById(){return null}},
  resetGameUi(){ctx.state=null},clearTimeout(){},botTimer:null,showScreen(){},render(){rendered++},scheduleLocalBot(){scheduled++}};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks')+part('  var LOCAL_SAVE_KEY','  /* ================= SCREEN SWITCHING'),ctx);
function create(mode='local',bots=1,difficulty='normal'){
  ctx.GAME_MODE='local';ctx.TUTORIAL=false;ctx.MY_ID='human';
  const p=ctx.newPlayer('human','you',false);
  const players=[p,...Array.from({length:bots},(_,i)=>ctx.newPlayer('bot'+i,'Bot '+i,true))];
  ctx.state={gameId:'test-match-'+mode,players,deck:ctx.buildDeck(),discard:[],turn:0,turnCount:0,log:[],difficulty,over:false,winnerId:null};
  if(mode!=='local')ctx.state.adv={mode,level:5,rules:[],perks:['hand','seed'],used:{}};
  if(mode==='tower')p.board.heart={id:9000,color:'heart',wild:false,status:'healthy'};
  players.forEach(x=>ctx.drawToHand(x));return ctx.state;
}
function raw(){return data.get(ctx.LOCAL_SAVE_KEY)}
function invalid(change){const b=JSON.parse(raw());change(b);assert.throws(()=>ctx.parseLocalSave(JSON.stringify(b)))}
create();assert.equal(ctx.persistLocalGame(),true);
const before=JSON.stringify(ctx.state);
invalid(b=>b.match.deck.push(b.match.players[0].hand[0]));
invalid(b=>b.match.deck.pop());
invalid(b=>b.match.turn=99);
invalid(b=>b.match.openingTurn=99);
invalid(b=>b.match.openingTurn=0.5);
invalid(b=>b.match.powerRules=99);
invalid(b=>b.match.players[0].hand[0].type='fake');
ctx.state=null;ctx.resumeLocalGame();assert.equal(JSON.stringify(ctx.state),before);assert.equal(rendered,1);assert.equal(scheduled,1);
ctx.state.gameId='other-match';ctx.clearCurrentLocalSave();assert.ok(raw());
ctx.STATS.rewarded=['local:test-match-local'];ctx.resumeLocalGame();assert.equal(raw(),undefined);ctx.STATS.rewarded=[];
create();ctx.state.powerRules=2;assert.ok(ctx.persistLocalGame());const versioned=raw();
ctx.state=null;ctx.resumeLocalGame();assert.equal(ctx.state.powerRules,2);assert.equal(JSON.stringify(ctx.state),JSON.stringify(JSON.parse(versioned).match));
create();ctx.state.recoveryRules=1;ctx.state.recoveryUsed=['bot0'];ctx.state.doctorRules=1;assert.ok(ctx.persistLocalGame());
const recovered=raw();
invalid(b=>b.match.recoveryRules=2);
invalid(b=>b.match.doctorRules=2);
invalid(b=>b.match.recoveryUsed=['human','human']);
invalid(b=>b.match.recoveryUsed=['missing']);
invalid(b=>delete b.match.recoveryUsed);
invalid(b=>delete b.match.recoveryRules);
ctx.state=null;ctx.resumeLocalGame();assert.equal(JSON.stringify(ctx.state),JSON.stringify(JSON.parse(recovered).match));
create('tower');assert.ok(ctx.persistLocalGame());const towerBefore=raw();
ctx.state=null;ctx.resumeLocalGame();assert.equal(ctx.ADV.tower.lives,3);assert.equal(JSON.stringify(ctx.state),JSON.stringify(JSON.parse(towerBefore).match));
ctx.ADV.tower.level++;ctx.resumeLocalGame();assert.equal(alerts,1);ctx.ADV.tower.level--;
confirm=false;assert.equal(ctx.replaceLocalSave(),false);assert.equal(ctx.ADV.tower.lives,3);assert.ok(raw());
confirm=true;assert.equal(ctx.replaceLocalSave(),true);assert.equal(ctx.ADV.tower.lives,2);assert.equal(raw(),undefined);
create('daily');assert.equal(ctx.persistLocalGame(),false);
create();ctx.TUTORIAL=true;assert.equal(ctx.persistLocalGame(),false);ctx.TUTORIAL=false;ctx.GAME_MODE='online';assert.equal(ctx.persistLocalGame(),false);
// Comprueba la conservación de todas las cartas tras acciones reales, comodines, reciclado, poderes y jefes.
let validated=0;
for(let i=0;i<36;i++){
  const mode=i%3===0?'local':i%3===1?'campaign':'tower';
  create(mode,mode==='local'?1+i%4:1,['easy','normal','hard'][Math.floor(i/3)%3]);
  if(mode==='local' && i%2===0)ctx.state.powerRules=2;
  ctx.state.players.forEach((p,j)=>p.persona=j%4);
  for(let turn=0;turn<100;turn++){
    const actor=ctx.currentPlayer();ctx.drawToHand(actor);
    assert.ok(ctx.persistLocalGame());assert.ok(ctx.readLocalSave(),'invalid checkpoint '+mode+' '+turn);validated++;
    const action=ctx.decideBotAction(actor);
    if(action.type==='discard')ctx.discardAndRedraw(actor,action.cardIds);
    else if(action.card.kind)ctx.playTreatment(actor,action.card,action.target);else ctx.playCard(actor,action.card,action.target);
    if(ctx.checkAnyWin())break;
    if(ctx.state.bonus)ctx.state.bonus=false;else ctx.state.turn=ctx.nextTurnIndex();
    ctx.state.turnCount++;
  }
}
console.log('Guardado local OK: '+validated+' turnos comprobados');
