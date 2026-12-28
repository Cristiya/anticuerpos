const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
let seed=932;const rng=Object.create(Math);rng.random=()=>((seed=seed*16807%2147483647)/2147483647);
const ctx={Math:rng,Date,COLORS:['heart','brain','lung','kidney'],HAND_SIZE:3,TUTORIAL:false,GAME_MODE:'local',MY_ID:'human',
  gameFlags:{hit:false},colorLabel:k=>k,T:k=>k,statCount(){}};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+
  part('function recoveryEnabled','/* Repetir una partida normal')+part('function nextTurnIndex','function beginTurn')+
  part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks'),ctx);
function create(personas=[0,1,2],level='normal',enabled=true){
  const players=personas.map((persona,i)=>Object.assign(ctx.newPlayer('p'+i,'P'+i,true),{persona}));
  ctx.state={players,deck:ctx.buildDeck(),discard:[],turn:0,turnCount:14,log:[],powerRules:2,recoveryRules:1,recoveryUsed:[],difficulty:level,over:false,winnerId:null};
  if(enabled)ctx.state.doctorRules=enabled===true?1:enabled;return players;
}
function take(type,color,kind){
  const i=ctx.state.deck.findIndex(c=>c.type===type&&(c.color===color||color===undefined)&&(c.kind===kind||kind===undefined));
  assert.ok(i>=0,'fixture');return ctx.state.deck.splice(i,1)[0];
}
function place(p,color,status='healthy'){const c=take('organ',color);p.board[color]={id:c.id,color,wild:false,status};}
function chosen(card,target){return {type:'play',card,target}}
const original=ctx.decideBotAction;
// V2 preserves local-only behavior, and decisions do not read rival hands or deck.
let [p,q,r,t]=create([0,1,2,3],'normal',2);
place(q,'heart');place(r,'brain');place(r,'lung');
p.hand=[take('organ','kidney'),take('virus','heart')];
const growth=chosen(p.hand[0],{playerId:p.id,slot:'kidney'}),attack=chosen(p.hand[1],{playerId:q.id,slot:'heart'});
assert.ok(ctx.paceScore(p,growth)>0);assert.ok(ctx.paceScore(p,attack)<0);
for(const mode of ['online','daily','tutorial']){
  if(mode==='online')ctx.GAME_MODE='online';else if(mode==='daily')ctx.state.adv={mode};else ctx.TUTORIAL=true;
  assert.equal(ctx.paceScore(p,growth),0);ctx.GAME_MODE='local';ctx.TUTORIAL=false;delete ctx.state.adv;
}
q.hand=[take('virus','brain')];r.hand=[take('medicine','lung')];
const saveSeed=seed,before=JSON.stringify(ctx.localDoctorChoice(p));
[q.hand,r.hand]=[r.hand,q.hand];ctx.state.deck.reverse();seed=saveSeed;
assert.equal(JSON.stringify(ctx.localDoctorChoice(p)),before,'no hidden information');
const cardCount=ctx.buildDeck(()=>0).length;
function checkCards(){
  const s=ctx.state,all=s.deck.concat(s.discard,...s.players.map(p=>p.hand),...s.players.map(p=>Object.values(p.board).filter(Boolean)));
  assert.equal(all.length,cardCount);assert.equal(new Set(all.map(c=>c.id)).size,cardCount);
}
const signature=a=>a.type==='play'?a.card.id+':'+JSON.stringify(a.target):a.type+':'+a.cardIds;
let changes=0,comparisons=0;const report=[];
for(const size of [2,3,4,5]){
const difficulty='normal';
  for(const enabled of [1,2]){
    const counts=Array.from({length:4},()=>({moves:0,virus:0,medicine:0,organ:0,treatment:0,discard:0,recovery:0,wins:0,changed:0}));
    let completed=0,turnsTotal=0, samples=[];
    for(let i=0;i<120;i++){
      seed=4127+i*131071;const order=ctx.shuffle([0,1,2,3]).slice(0,size===5?4:size),players=create(order,difficulty,enabled);
      if(size===5){const extra=ctx.newPlayer('p4','P4',true);extra.persona=i%4;players.push(extra);}
      ctx.state.turn=(i%size);ctx.state.turnCount=0;players.forEach(p=>ctx.drawToHand(p));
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
      turnsTotal+=turns;samples.push(turns);
    }
    const label=enabled===2?'paced':'previous',profiles=counts.map(c=>({win:c.wins,changed:c.changed,attack:Math.round(100*c.virus/c.moves),defense:Math.round(100*c.medicine/c.moves),grow:Math.round(100*c.organ/c.moves),special:Math.round(100*c.treatment/c.moves)}));
    samples.sort((a,b)=>a-b);report.push({size,version:label,completed,meanTurns:Number((turnsTotal/120).toFixed(1)),p90:samples[107],changed:counts.reduce((n,c)=>n+c.changed,0)});
    console.log(difficulty,label,JSON.stringify(profiles));
    if(!enabled)assert.equal(counts.reduce((n,c)=>n+c.changed,0),0);
  }
}
assert.ok(changes>0);
for(let i=0;i<report.length;i+=2){
  assert.ok(report[i+1].meanTurns<=report[i].meanTurns,'mean not worse at '+report[i].size);
  assert.ok(report[i+1].completed>=report[i].completed,'completion not worse at '+report[i].size);
}
console.table(report);console.log('Decisiones distintas:',changes,'/',comparisons);
