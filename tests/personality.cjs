const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8'),lang=fs.readFileSync('i18n.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
let seed=932;const rng=Object.create(Math);rng.random=()=>((seed=seed*16807%2147483647)/2147483647);
const ctx={Math:rng,Date,COLORS:['heart','brain','lung','kidney'],HAND_SIZE:3,TUTORIAL:false,GAME_MODE:'local',MY_ID:'human',
  gameFlags:{hit:false},colorLabel:k=>k,T:k=>k,statCount(){}};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+
  part('function recoveryEnabled','/* Repetir una partida normal')+part('function nextTurnIndex','function beginTurn')+
  part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks')+
  part('function recentDoctorMoves','function showDoctorProfile'),ctx);
function create(personas=[0,1,2],level='normal',enabled=true){
  const players=personas.map((persona,i)=>Object.assign(ctx.newPlayer('p'+i,'P'+i,true),{persona}));
  ctx.state={players,deck:ctx.buildDeck(),discard:[],turn:0,turnCount:14,log:[],powerRules:2,recoveryRules:1,recoveryUsed:[],difficulty:level,over:false,winnerId:null};
  if(enabled)ctx.state.doctorRules=1;return players;
}
function take(type,color,kind){
  const i=ctx.state.deck.findIndex(c=>c.type===type&&(c.color===color||color===undefined)&&(c.kind===kind||kind===undefined));
  assert.ok(i>=0,'fixture');return ctx.state.deck.splice(i,1)[0];
}
function place(p,color,status='healthy'){const c=take('organ',color);p.board[color]={id:c.id,color,wild:false,status};}
function chosen(card,target){return {type:'play',card,target}}
const original=ctx.decideBotAction;
function forceBase(bot,base){
  ctx.decideBotAction=()=>base;
  try{return ctx.localDoctorChoice(bot);}finally{ctx.decideBotAction=original;}
}
let [p,q,r]=create([0,1,2]);
place(q,'heart');place(r,'heart');p.hand=[take('virus','heart')];const virus=p.hand[0];
let old=chosen(virus,{playerId:q.id,slot:'heart'});
ctx.state.log.unshift({k:'infect',p:{ai:r.id,oi:p.id,c:'brain'}});
assert.equal(forceBase(p,old).target.playerId,r.id,'el agresivo responde a una agresión reciente');
[p,q]=create([1,0]);place(p,'heart');place(p,'brain');p.hand=[take('medicine','heart'),take('medicine','brain')];
ctx.state.log.unshift({k:'infect',p:{ai:q.id,oi:p.id,c:'brain'}});
assert.equal(forceBase(p,chosen(p.hand[0],{playerId:p.id,slot:'heart'})).target.slot,'brain','protege el color atacado');
[p,q]=create([2,0]);place(p,'heart');p.hand=[take('organ','brain'),take('organ','kidney'),take('medicine','kidney')];
assert.equal(forceBase(p,chosen(p.hand[0],{playerId:p.id,slot:'brain'})).target.slot,'kidney','velocista prepara el órgano que puede proteger');
[p,q,r]=create([3,0,1]);place(q,'heart','immune');place(r,'brain','immune');
p.hand=[take('treatment',undefined,'inmuno'),take('virus','brain')];
assert.equal(forceBase(p,chosen(p.hand[0],{playerId:q.id,color:'heart'})).target.playerId,r.id,'estratega combina con un patógeno propio');
// Descartan la misma cantidad, pero conservan cartas que sirven a su perfil.
for(const [persona,kept] of [[0,'virus'],[1,'medicine'],[2,'organ'],[3,'treatment']]){
  [p,q]=create([persona,0]);place(p,'heart','immune');place(q,'lung','immune');
  p.hand=[take('virus','brain'),take('medicine','kidney'),take('organ','heart'),take('treatment',undefined,'epidemia')];
  // El velocista conserva un órgano que le falta, no una copia de uno inmune.
  if(persona===2){p.hand[2]=take('organ','kidney');}
  const discard={type:'discard',cardIds:p.hand.filter(c=>c.type===kept||c.type==='organ').slice(0,1).map(c=>c.id)};
  const result=forceBase(p,discard);
  assert.equal(result.cardIds.length,discard.cardIds.length);
  assert.ok(!result.cardIds.includes(p.hand.find(c=>c.type===kept).id),'conserva '+kept);
}
// En recuperación, el mismo intercambio tiene preferencia por el perfil.
[p,q]=create([0,1]);place(q,'heart');place(q,'brain');place(q,'lung');
p.hand=[take('medicine','kidney')];
const recoverOrgan=take('organ','heart'),recoverVirus=take('virus','heart');
ctx.state.discard=[recoverOrgan,recoverVirus];
const planned={type:'discard',cardIds:[p.hand[0].id]};
assert.equal(ctx.planBotRecovery(p,planned).takeId,recoverVirus.id);
p.persona=2;assert.equal(ctx.planBotRecovery(p,planned).takeId,recoverOrgan.id);
// No abandonar victoria o una respuesta a un rival en 3/4 por la personalidad.
[p,q,r]=create([0,1,2]);for(const c of ['heart','brain','lung'])place(p,c);
place(q,'heart');p.hand=[take('organ','kidney'),take('virus','heart')];
const win=chosen(p.hand[0],{playerId:p.id,slot:'kidney'});
assert.equal(forceBase(p,win),win);
[p,q,r]=create([0,1,2]);for(const c of ['heart','brain','lung'])place(q,c);
place(r,'heart','infected');p.hand=[take('virus','heart')];ctx.state.log.unshift({k:'infect',p:{ai:r.id,oi:p.id,c:'brain'}});
const block=chosen(p.hand[0],{playerId:q.id,slot:'heart'});
assert.equal(forceBase(p,block).target.playerId,q.id);
assert.deepEqual(Array.from(ctx.doctorStops(p,chosen(p.hand[0],{playerId:r.id,slot:'heart'}))),[]);
// El nivel Fácil no pierde sus errores voluntarios.
[p,q]=create([2,0],'easy');for(const c of ['heart','brain','lung'])place(p,c);place(q,'heart');
p.hand=[take('organ','kidney'),take('virus','heart')];const miss=chosen(p.hand[1],{playerId:q.id,slot:'heart'});
assert.equal(forceBase(p,miss),miss);
for(const mode of ['online','daily','campaign','tower','tutorial','old']){
  [p,q,r]=create([0,1,2]);place(q,'heart');place(r,'heart');p.hand=[take('virus','heart')];
  ctx.state.log.unshift({k:'infect',p:{ai:r.id,oi:p.id,c:'brain'}});
  const base=chosen(p.hand[0],{playerId:q.id,slot:'heart'});
  if(mode==='online')ctx.GAME_MODE='online';else if(mode==='tutorial')ctx.TUTORIAL=true;else if(mode==='old')delete ctx.state.doctorRules;else ctx.state.adv={mode};
  assert.equal(forceBase(p,base),base,mode);ctx.GAME_MODE='local';ctx.TUTORIAL=false;
}
// La decisión no cambia si se altera únicamente información privada del oponente o el mazo.
for(const level of ['easy','normal','hard']){
  [p,q,r]=create([3,1,0],level);place(q,'heart','immune');place(r,'brain','immune');
  p.hand=[take('treatment',undefined,'inmuno'),take('virus','brain'),take('organ','kidney')];
  q.hand=[take('virus','lung')];r.hand=[take('medicine','lung')];
  const before=JSON.stringify(ctx.state),saveSeed=seed,beforeRisk=ctx.riskCtx,a=JSON.stringify(ctx.localDoctorChoice(p));
  assert.equal(JSON.stringify(ctx.state),before);assert.equal(ctx.riskCtx,beforeRisk);
  [q.hand,r.hand]=[r.hand,q.hand];ctx.state.deck.reverse();seed=saveSeed;
  assert.equal(JSON.stringify(ctx.localDoctorChoice(p)),a,'sin conocimiento de las manos/mazo '+level);
}
ctx.state.log=[{k:'power',p:{ai:p.id}},{k:'infect',p:{ai:p.id}},{k:'organ',p:{ai:q.id}},{k:'recover.organ',p:{ai:p.id}},{k:'discard',p:{ai:p.id}},{k:'heal',p:{ai:p.id}}];
assert.deepEqual(Array.from(ctx.recentDoctorMoves(ctx.state,p.id),m=>m.k),['infect','recover.organ','discard']);
for(const key of ['ai.counterTitle','ai.recent','ai.noMoves',...Array.from({length:4},(_,i)=>'ai.behavior.'+i),...Array.from({length:4},(_,i)=>'ai.counter.'+i)])assert.equal(lang.split('"'+key+'":').length,3,key);
console.log('Personalidades OK: decisiones situacionales, victoria, amenazas, privacidad, aislamiento y ficha pública');

// Oponentes simulados con las mismas reglas de recuperación a ambos lados.
const cardCount=ctx.buildDeck(()=>0).length;
function checkCards(){
  const s=ctx.state,all=s.deck.concat(s.discard,...s.players.map(p=>p.hand),...s.players.map(p=>Object.values(p.board).filter(Boolean)));
  assert.equal(all.length,cardCount);assert.equal(new Set(all.map(c=>c.id)).size,cardCount);
}
const signature=a=>a.type==='play'?a.card.id+':'+JSON.stringify(a.target):a.type+':'+a.cardIds;
let changes=0,comparisons=0;const report=[];
for(const difficulty of ['easy','normal','hard']){
  for(const enabled of [false,true]){
    const counts=Array.from({length:4},()=>({moves:0,virus:0,medicine:0,organ:0,treatment:0,discard:0,recovery:0,wins:0,changed:0}));
    let completed=0,turnsTotal=0;
    for(let i=0;i<24;i++){
      seed=187+i*7919;const order=ctx.shuffle([0,1,2,3]),players=create(order,difficulty,enabled);
      ctx.state.turn=(i%4);ctx.state.turnCount=0;players.forEach(p=>ctx.drawToHand(p));
      let turns=0;
      for(;turns<300;turns++){
        const actor=ctx.currentPlayer(),count=counts[actor.persona];ctx.drawToHand(actor);
        let baseline;ctx.decideBotAction=b=>{baseline=original(b);return baseline;};
        let act;try{act=ctx.localDoctorChoice(actor);}finally{ctx.decideBotAction=original;}
        comparisons++;if(signature(act)!==signature(baseline)){changes++;count.changed++;}
        const plan=ctx.planBotRecovery(actor,act);count.moves++;
        if(plan&&ctx.applyRecovery(actor,plan.takeId,plan.giveId))count.recovery++;
        else if(act.type==='discard'){count.discard++;ctx.discardAndRedraw(actor,act.cardIds);}
        else{
          assert.ok(ctx.legalActions(actor).some(a=>signature(a)===signature(act)),'jugada legal');
          count[act.card.type]++;if(act.card.kind)ctx.playTreatment(actor,act.card,act.target);else ctx.playCard(actor,act.card,act.target);
        }
        checkCards();
        const winner=ctx.checkAnyWin();if(winner){count.wins++;completed++;turns++;break;}
        if(ctx.state.bonus)ctx.state.bonus=false;else ctx.state.turn=ctx.nextTurnIndex();ctx.state.turnCount++;
      }
      turnsTotal+=turns;
    }
    const label=enabled?'new':'base',profiles=counts.map(c=>({win:c.wins,changed:c.changed,attack:Math.round(100*c.virus/c.moves),defense:Math.round(100*c.medicine/c.moves),grow:Math.round(100*c.organ/c.moves),special:Math.round(100*c.treatment/c.moves)}));
    report.push({difficulty,version:label,completed,meanTurns:Number((turnsTotal/24).toFixed(1)),changed:counts.reduce((n,c)=>n+c.changed,0)});
    console.log(difficulty,label,JSON.stringify(profiles));
    if(!enabled)assert.equal(counts.reduce((n,c)=>n+c.changed,0),0);
  }
}
assert.ok(changes>0);console.table(report);console.log('Decisiones distintas:',changes,'/',comparisons);
