// Copies only the pure game engine from the web app. Run before deploying.
// Do not edit the generated engine manually.
const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);if(start<0||end<=start)throw Error('Missing engine marker: '+a);return src.slice(start,end)}
const body=part('function shuffle','function logText')+part('function getValidTargets','/* ================= LOCAL MODE')+part('function nextTurnIndex','function beginTurn')+part('function botParam','/* ================= UI STATE')+part('function advRule(','function advTurnHooks')+part('function endOnlineTurn','function commitOnlineAction');
const prefix=`// Generated from app.js by build-engine.cjs. Do not edit.
'use strict';
module.exports=function cpuTurn(game,ownerId,cards){
  const COLORS=['heart','brain','lung','kidney'],HAND_SIZE=3,TUTORIAL=false;
  const colorLabel=k=>k,T=k=>k,statCount=()=>{};
  let gameFlags={hit:false};
`;
const suffix=`
  GAME_MODE='online'; MY_ID=ownerId; state=JSON.parse(JSON.stringify(game));
  const actor=state.players.find(p=>p.id===ownerId);
  if(!actor||state.over||state.adv||state.onlineProtocol!==2||![1,2].includes(state.powerRules))throw Error('Invalid game');
  actor.hand=JSON.parse(JSON.stringify(cards));
  if(state.gloveFor.length){
    if(!state.gloveFor.includes(ownerId))throw Error('Invalid glove response');
    state.discard.push(...actor.hand); actor.hand=[];
    state.gloveFor=state.gloveFor.filter(id=>id!==ownerId);
    if(!state.gloveFor.length){state.turn=(state.turn+1)%state.players.length;state.turnCount++;}
  }else{
    if(currentPlayer()!==actor)throw Error('Invalid turn');
    drawToHand(actor);
    const action=decideBotAction(actor);
    if(action.type==='play'){
      if(action.card.type==='treatment')playTreatment(actor,action.card,action.target||{});
      else playCard(actor,action.card,action.target);
    }else if(action.type==='discard')discardAndRedraw(actor,action.cardIds);
    endOnlineTurn();
  }
  addLog('cpuSubstitute',{a:actor.name,ai:ownerId});
  state.handCounts[ownerId]=actor.hand.length;
  const hand=actor.hand; state.players.forEach(p=>delete p.hand);
  state.revision=(game.revision||0)+1;
  return {gameState:state,cards:hand};
};
`;
fs.writeFileSync(path.join(__dirname,'engine.cjs'),prefix+body+suffix);
