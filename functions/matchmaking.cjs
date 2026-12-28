'use strict';
// Casual public duel, no leaderboard or skill claims. The queue is server-only.
const {randomInt}=require('node:crypto');
const LEASE=35000, ASSIGNED=120000, ROOM_TTL=6*3600000;
const CODE=/^B-[A-HJ-NP-Z2-9]{4}$/;
function code(){const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return 'B-'+Array.from({length:4},()=>alphabet[randomInt(alphabet.length)]).join('');}
function data(snap){return snap.exists?snap.data():null;}
function active(t,now){return t&&typeof t.until==='number'&&t.until>now;}
function member(room,uid){return room&&['lobby','playing'].includes(room.status)&&Array.isArray(room.uids)&&room.uids.includes(uid);}
async function matchmake(db,uid,req,clock=Date.now,stamp,generate=code){
  if(typeof uid!=='string'||!uid||uid.includes('/')||!req||!['search','cancel'].includes(req.action)||
      typeof req.session!=='string'||!/^[a-f0-9]{32}$/.test(req.session))return {status:'invalid'};
  const tickets=db.collection('matchmakingTickets'),mine=tickets.doc(uid),pool=db.collection('matchmakingQueue').doc('duel-v1');
  for(let tries=0;tries<5;tries++){
    const candidate=generate();
    if(!CODE.test(candidate))throw Error('INVALID_ROOM_CODE');
    const result=await db.runTransaction(async tx=>{
      const now=clock(),my=data(await tx.get(mine)),waiting=data(await tx.get(pool));
      let assignedRoom=null,assignedRef=null;
      if(my&&my.status==='matched'&&CODE.test(my.room||'')){
        assignedRef=db.collection('rooms').doc(my.room);
        assignedRoom=data(await tx.get(assignedRef));
      }
      if(req.action==='cancel'){
        if(!my||my.session!==req.session)return {status:'cancelled'};
        if(member(assignedRoom,uid)&&assignedRoom.createdAt===my.created){
          if(assignedRoom.status==='playing'||assignedRoom.uids.length!==2)return {status:'matched',room:my.room};
          // Race with matching: cancel only a still-unstarted public lobby.
          if(assignedRoom.createdAt===my.created&&assignedRoom.uids.length===2){
            const other=assignedRoom.uids.find(id=>id!==uid),otherRef=tickets.doc(other),otherTicket=data(await tx.get(otherRef));
            if(otherTicket&&otherTicket.room===my.room&&otherTicket.created===my.created)tx.delete(otherRef);
            tx.delete(assignedRef);
          }
        }
        if(waiting&&waiting.uid===uid&&waiting.session===req.session)tx.delete(pool);
        tx.delete(mine);
        return {status:'cancelled'};
      }
      if(active(my,now)&&member(assignedRoom,uid)&&assignedRoom.createdAt===my.created){
        if(my.session===req.session)return {status:'matched',room:my.room};
        return {status:'busy'};
      }
      if(active(my,now)&&my.status==='waiting'&&my.session!==req.session)return {status:'busy'};
      if(active(my,now)&&my.session===req.session&&my.status==='waiting'&&waiting&&waiting.uid===uid&&waiting.session===req.session&&now-my.lastPoll<3000)return {status:'waiting'};
      const opponent=waiting&&waiting.uid!==uid&&active(waiting,now)?waiting:null;
      if(opponent){
        const theirs=tickets.doc(opponent.uid),other=data(await tx.get(theirs));
        if(active(other,now)&&other.status==='waiting'&&other.session===opponent.session){
          const roomRef=db.collection('rooms').doc(candidate);
          if((await tx.get(roomRef)).exists)return {status:'collision'};
          const room={status:'lobby',hostId:opponent.uid,hostPing:stamp(now),expireAt:stamp(now+ROOM_TTL),
            seats:[{clientId:opponent.uid,name:'Dr. A',isBot:false},{clientId:uid,name:'Dr. B',isBot:false}],
            uids:[opponent.uid,uid],createdAt:now};
          const assigned={status:'matched',room:candidate,created:now,until:now+ASSIGNED,expireAt:stamp(now+ASSIGNED)};
          tx.set(roomRef,room);
          tx.set(mine,{...assigned,session:req.session});
          tx.set(theirs,{...assigned,session:opponent.session});
          tx.delete(pool);
          return {status:'matched',room:candidate};
        }
      }
      const until=now+LEASE;
      tx.set(mine,{status:'waiting',session:req.session,until,lastPoll:now,expireAt:stamp(until)});
      tx.set(pool,{uid,session:req.session,until,expireAt:stamp(until)});
      return {status:'waiting'};
    });
    if(result.status!=='collision')return result;
  }
  return {status:'retry'};
}
module.exports={matchmake,LEASE,ASSIGNED};
