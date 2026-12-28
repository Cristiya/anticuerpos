const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8'),lang=fs.readFileSync('i18n.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start,a);return src.slice(start,end)}
const COLORS=['heart','brain','lung','kidney'],notices=[];
const ctx={Math,Date,COLORS,HAND_SIZE:3,TUTORIAL:false,GAME_MODE:'local',MY_ID:'human',gameFlags:{hit:false},
  T:(k,p)=>p?k+':'+p.n:k,colorLabel:k=>k,statCount(){},escapeHtml:s=>s,toast:s=>notices.push(s)};
vm.runInNewContext(part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+
  part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+
  part('function advRule(','function advTurnHooks')+part('function raceEnabled','function setStatus'),ctx);
function organ(c,status){return {id:123,color:c,wild:false,status}}
function body(p,n,infected=false){
  COLORS.forEach((c,i)=>p.board[c]=i<n?organ(c,'healthy'):infected&&i===n?organ(c,'infected'):null);
}
function make(own,foe,num=1){
  const human=ctx.newPlayer('human','You',false),rivals=Array.from({length:num},(_,i)=>ctx.newPlayer('bot'+i,'Rival '+i,true));
  ctx.state={players:[human,...rivals],turn:0,turnCount:10,deck:[],discard:[],log:[{k:'start'}],over:false,powerRules:2,difficulty:'normal'};
  body(human,own);rivals.forEach(p=>body(p,foe));return {human,rivals};
}
const card=(type,color,kind)=>({id:42,type,color,kind});
function hint(player,selected=null,targets=null,discard=false){return ctx.raceStatus(ctx.state,player,targets,selected,discard)?.key}
let {human,rivals}=make(3,3,2);
human.hand=[card('organ','kidney')];
assert.equal(hint(human),'status.raceBoth');
assert.equal(hint(human,42,ctx.getValidTargets(human,human.hand[0])),'status.raceWinMove');
assert.equal(hint(human,42,[]),undefined);
assert.equal(hint(human,null,null,true),'status.discardMode');
body(human,3,true);human.hand=[card('medicine','kidney')];
assert.equal(hint(human,42,ctx.getValidTargets(human,human.hand[0])),'status.raceWinMove');
body(human,1);human.hand=[card('virus','heart')];
assert.equal(hint(human),'status.raceRivals');
assert.equal(hint(human,42,ctx.getValidTargets(human,human.hand[0])),'status.raceStopMove');
rivals[0].board.heart.status='vaccinated';rivals[1].board.heart.status='vaccinated';
assert.equal(hint(human,42,ctx.getValidTargets(human,human.hand[0])),undefined,'quitar una vacuna no reduce los órganos sanos');
rivals[0].board.heart.status='immune';rivals[1].board.heart.barrier=100;
assert.equal(hint(human,42,ctx.getValidTargets(human,human.hand[0])),undefined,'sin objetivos legales');
assert.equal(hint(human),'status.raceNoPlay');
body(rivals[1],1);rivals[1].board.heart.barrier=100;assert.equal(hint(human),'status.raceNoPlay');
body(rivals[0],1);rivals[0].board.heart.status='immune';assert.equal(hint(human),'status.noPlay');
human.hand=[card('treatment',undefined,'adrenalina')];
assert.equal(hint(human),undefined,'tratamiento válido aunque no tenga objetivo de órgano');
ctx.state.bonus=true;assert.equal(hint(human),'status.noPlay');ctx.state.bonus=false;
body(human,3);human.hand=[card('organ','kidney')];
assert.equal(hint(human),'status.raceOwn');
body(rivals[0],3);assert.equal(hint(human),'status.raceBoth');
body(human,1);assert.equal(hint(human),'status.raceRival');
body(rivals[0],4);assert.equal(hint(human),undefined,'no anunciar victoria pendiente si ya existe ganador');
assert.equal(ctx.raceEnabled(),true);
ctx.TUTORIAL=true;assert.equal(ctx.raceEnabled(),false);ctx.TUTORIAL=false;
ctx.GAME_MODE='online';assert.equal(ctx.raceEnabled(),false);ctx.GAME_MODE='local';
for(const mode of ['campaign','tower','daily']){ctx.state.adv={mode};assert.equal(ctx.raceEnabled(),false)}delete ctx.state.adv;

// Real health changes, repeated renders, a new match and loss of a rival's vaccine.
({human,rivals}=make(1,3,2));
ctx.updateRaceMoments();assert.equal(notices.length,0);
body(human,2);ctx.state.log.unshift({k:'organ',p:{ai:'human'}});ctx.updateRaceMoments();
assert.equal(notices.length,0);
body(human,3);ctx.state.log.unshift({k:'heal',p:{ai:'human'}});ctx.updateRaceMoments();
assert.equal(notices.pop(),'moment.comeback');ctx.updateRaceMoments();assert.equal(notices.length,0);
body(rivals[0],2);ctx.state.log.unshift({k:'infect',p:{ai:'human'}});ctx.updateRaceMoments();
assert.equal(notices.pop(),'moment.stopped:Rival 0');ctx.updateRaceMoments();assert.equal(notices.length,0);
body(rivals[0],3);ctx.state.log.unshift({k:'heal',p:{ai:'bot0'}});ctx.updateRaceMoments();
body(rivals[0],2);body(rivals[1],2);ctx.state.log.unshift({k:'epidemia',p:{ai:'human'}});ctx.updateRaceMoments();
assert.equal(notices.pop(),'moment.stoppedMany:2');
({human,rivals}=make(1,3));
ctx.updateRaceMoments();body(rivals[0],1);ctx.state.log.unshift({k:'infect',p:{ai:'bot0'}});ctx.updateRaceMoments();
assert.equal(notices.length,0,'no atribuir una remontada a una jugada ajena');
body(rivals[0],3);ctx.state.log.unshift({k:'organ',p:{ai:'bot0'}});ctx.updateRaceMoments();
body(rivals[0],2);ctx.state.log.unshift({k:'infect',p:{ai:'human'}});ctx.updateRaceMoments();
assert.equal(notices.pop(),'moment.stopped:Rival 0');
ctx.state.over=true;ctx.updateRaceMoments();assert.equal(ctx.raceMemory,null);
({human,rivals}=make(3,3));ctx.updateRaceMoments();
body(human,4);ctx.state.log.unshift({k:'organ',p:{ai:'human'}});ctx.updateRaceMoments();assert.equal(notices.length,0,'la victoria tiene su propia pantalla');
for(const key of ['race.nearLabel','race.target.win','race.target.stop','status.raceOwn','status.raceRival','status.raceRivals','status.raceBoth','status.raceWinMove','status.raceStopMove','status.noPlay','status.raceNoPlay','moment.comeback','moment.stopped','moment.stoppedMany'])
  assert.equal(lang.split("'"+key+"':").length,3,key+' debe existir en ES y EN');
console.log('Tensión táctica OK: objetivos legales, no jugadas, carrera, remontadas, frenos y aislamiento de modos');
