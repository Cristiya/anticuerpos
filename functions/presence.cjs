// Authoritative eligibility and transactional CPU substitute. No hand is returned to callers.
'use strict';
const cpuTurn=require('./engine.cjs');
const ABSENCE_MS=60000, CODE=/^[PB]-[A-HJ-NP-Z2-9]{4}$/;
function millis(t){return t&&typeof t.toMillis==='function'?t.toMillis():null;}
function isAbsent(room,presence,now){
  const start=millis(room.gameStartedAt);
  if(start===null)return false;
  const seen=presence&&presence.roomCreatedAt===room.createdAt?millis(presence.seenAt):null;
  return now-Math.max(start,seen===null?start:seen)>=ABSENCE_MS;
}
function eligible(room,req,uid){
  const g=room&&room.gameState;
  if(!g||room.status!=='playing'||room.hostId!==uid||!room.uids.includes(uid)||g.over||
     g.onlineProtocol!==2||g.powerRules!==(req.room.startsWith('B-')?2:1)||g.matchId!==req.matchId||g.revision!==req.revision||
     g.turnCount!==req.turnCount||req.actor===uid)return false;
  const p=g.players.find(p=>p.id===req.actor);
  return !!p&&!p.isBot&&room.uids.includes(p.id)&&(g.gloveFor.length?g.gloveFor.includes(p.id):g.players[g.turn].id===p.id);
}
async function substitute(db,uid,req,clock,expiry){
  if(!uid||!req||typeof req.room!=='string'||!CODE.test(req.room)||typeof req.actor!=='string'||
     !Number.isSafeInteger(req.matchId)||!Number.isSafeInteger(req.revision)||!Number.isSafeInteger(req.turnCount))return {applied:false};
  const ref=db.collection('rooms').doc(req.room);
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref),room=snap.exists?snap.data():null;
    if(!eligible(room,req,uid))return {applied:false};
    const hostRef=ref.collection('presence').doc(uid),host=await tx.get(hostRef);
    const hostBeat=host.exists?host.data():null;
    const hostSeen=hostBeat&&hostBeat.roomCreatedAt===room.createdAt?millis(hostBeat.seenAt):null;
    if(hostSeen===null||clock()-hostSeen>=ABSENCE_MS)return {applied:false};
    const pRef=ref.collection('presence').doc(req.actor),p=await tx.get(pRef);
    if(!isAbsent(room,p.exists?p.data():null,clock()))return {applied:false};
    const hRef=ref.collection('hands').doc(req.actor),h=await tx.get(hRef);
    if(!h.exists)return {applied:false};
    const cards=h.data().cards;
    if(!Array.isArray(cards)||cards.length!==room.gameState.handCounts[req.actor]||cards.length>3)return {applied:false};
    const next=cpuTurn(room.gameState,req.actor,cards);
    tx.update(ref,{gameState:next.gameState,status:next.gameState.over?'over':'playing'});
    tx.set(hRef,{cards:next.cards,expireAt:expiry(clock()+12*3600*1000)});
    return {applied:true};
  });
}
module.exports={ABSENCE_MS,isAbsent,eligible,substitute};
