// Execute ONLY with the Firestore emulator (never production).
const fs=require('node:fs');
const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const {doc,setDoc,getDoc,updateDoc,writeBatch,serverTimestamp,Timestamp}=require('firebase/firestore');
const assert=require('node:assert/strict');
if(!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('FIRESTORE_EMULATOR_HOST missing: use the emulator');
const projectId='demo-anticuerpos-rules';
const heart={id:0,type:'organ',color:'heart'};
const brain={id:13,type:'organ',color:'brain'};
const blank={heart:null,brain:null,lung:null,kidney:null};
const players=[{id:'host',name:'Host',isBot:false,board:{...blank},wasInfected:false},{id:'guest',name:'Guest',isBot:false,board:{...blank},wasInfected:false}];
const initial={matchId:100,revision:0,turn:0,turnCount:0,players,handCounts:{host:1,guest:1},deck:[brain],discard:[],gloveFor:[],log:[],over:false,winnerId:null,difficulty:'normal'};
const room={hostId:'host',status:'playing',createdAt:100,seats:[{clientId:'host',name:'Host',isBot:false},{clientId:'guest',name:'Guest',isBot:false}],uids:['host','guest'],gameState:initial};
const roomPath='rooms/ABCD', handPath=roomPath+'/hands/host';
(async()=>{
 const env=await initializeTestEnvironment({projectId,firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
 try{
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async context=>{
   const db=context.firestore();await setDoc(doc(db,roomPath),room);
   await setDoc(doc(db,handPath),{cards:[heart]});
   await setDoc(doc(db,roomPath+'/hands/guest'),{cards:[{id:26,type:'organ',color:'lung'}]});
  });
  const host=env.authenticatedContext('host').firestore(),guest=env.authenticatedContext('guest').firestore(),outsider=env.authenticatedContext('outsider').firestore();
  const hr=doc(host,roomPath),hh=doc(host,handPath);
  await assertSucceeds(getDoc(hr)); await assertFails(getDoc(doc(outsider,roomPath)));
  await assertFails(getDoc(doc(guest,handPath)));
  await assertFails(updateDoc(doc(guest,roomPath),{'gameState.turnCount':1}));
  await assertFails(updateDoc(hr,{'gameState.turnCount':40}));
  await assertFails(updateDoc(hr,{'gameState.turnCount':1,'gameState.onlineProtocol':2}));
  await assertFails(updateDoc(hr,{'gameState.turnCount':1,'gameState.powerRules':2}));
  await assertFails(updateDoc(hr,{status:'over','gameState.over':true,'gameState.turnCount':1,'gameState.winnerId':'host'}));
  await assertFails(updateDoc(hr,{'gameState.players':[players[1],players[0]],'gameState.turnCount':1}));
  await assertFails(setDoc(hh,{cards:[brain]})); // no cambiar la mano sin actualizar la sala
  let batch=writeBatch(host);batch.update(hr,{'gameState.revision':1,'gameState.handCounts.host':2,'gameState.deck':[]});batch.set(hh,{cards:[heart,{id:13,type:'virus',color:'brain'}]});await assertFails(batch.commit());
  batch=writeBatch(host);batch.update(hr,{'gameState.revision':1,'gameState.handCounts.host':2,'gameState.deck':[]});batch.set(hh,{cards:[heart,brain]});await assertSucceeds(batch.commit());
  assert.equal((await getDoc(hh)).data().cards.length,2);
  await assertFails(setDoc(doc(host,'ranking/host'),{name:'   ',tower:1,streak:1,updatedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(host,'ranking/host'),{name:'Player',tower:100,streak:1,updatedAt:serverTimestamp()}));
  await assertSucceeds(setDoc(doc(host,'ranking/host'),{name:'Player',tower:1,streak:1,updatedAt:serverTimestamp()}));
  await assertFails(setDoc(doc(host,'verifiedRanking/host'),{tower:99}));
  // Public queues and private tickets must be inaccessible directly, even to owner.
  for(const path of ['matchmakingTickets/host','matchmakingQueue/duel-v1']){
    await env.withSecurityRulesDisabled(async context=>setDoc(doc(context.firestore(),path),{status:'waiting'}));
    await assertFails(getDoc(doc(host,path)));
    await assertFails(setDoc(doc(host,path),{status:'matched'}));
    await assertFails(getDoc(doc(outsider,path)));
  }
  const v2Path='rooms/P-ABCD', v2Game={...initial,onlineProtocol:2,powerRules:1};
  await env.withSecurityRulesDisabled(async context=>{
   const db=context.firestore();
   await setDoc(doc(db,v2Path),{...room,gameState:v2Game,gameStartedAt:Timestamp.fromMillis(Date.now()-120000)});
   await setDoc(doc(db,v2Path+'/hands/guest'),{cards:[brain]});
  });
  const v2=doc(host,v2Path), own=doc(host,v2Path+'/presence/host');
  const heartbeat={roomCreatedAt:100,seenAt:serverTimestamp(),expireAt:Timestamp.fromMillis(Date.now()+12*3600*1000)};
  await assertFails(setDoc(doc(guest,v2Path+'/presence/host'),heartbeat));
  await assertFails(setDoc(doc(outsider,v2Path+'/presence/outsider'),heartbeat));
  await assertFails(getDoc(doc(outsider,v2Path+'/presence/host')));
  await assertFails(setDoc(own,{...heartbeat,seenAt:Timestamp.fromMillis(0)}));
  await assertFails(updateDoc(v2,{'gameState.turnCount':1,'gameState.revision':1}));
  await assertSucceeds(setDoc(own,heartbeat));
  await assertSucceeds(getDoc(doc(guest,v2Path+'/presence/host')));
  await assertFails(getDoc(doc(host,v2Path+'/hands/guest')));
  await assertSucceeds(updateDoc(v2,{'gameState.turnCount':1,'gameState.revision':1,'gameState.turn':1}));
  await assertFails(updateDoc(v2,{'gameState.turn':0,'gameState.turnCount':2}));
  const bPath='rooms/B-ABCD';
  await env.withSecurityRulesDisabled(async context=>{
   const db=context.firestore();
   await setDoc(doc(db,bPath),{...room,gameState:{...v2Game,powerRules:2},gameStartedAt:Timestamp.fromMillis(Date.now()-120000)});
  });
  const balanced=doc(host,bPath);
  await assertSucceeds(setDoc(doc(host,bPath+'/presence/host'),heartbeat));
  await assertFails(updateDoc(balanced,{'gameState.turnCount':1,'gameState.revision':1,'gameState.powerRules':1}));
  await assertSucceeds(updateDoc(balanced,{'gameState.turnCount':1,'gameState.revision':1,'gameState.turn':1}));
  // Five seats: the full validation used to exceed the expression budget.
  const largePath='rooms/B-WXYZ';
  const bigSeats=[room.seats[0],...Array.from({length:4},(_,i)=>({clientId:'bot_'+i,name:'Bot '+i,isBot:true}))];
  const bigPlayers=bigSeats.map(s=>({id:s.clientId,name:s.name,isBot:s.isBot,board:{...blank},wasInfected:false}));
  const counts=Object.fromEntries(bigSeats.map(s=>[s.clientId,3]));
  await env.withSecurityRulesDisabled(async context=>{
   const db=context.firestore();
   await setDoc(doc(db,largePath),{hostId:'host',status:'lobby',createdAt:100,seats:bigSeats,uids:['host']});
  });
  const large=doc(host,largePath);
  await assertSucceeds(setDoc(doc(host,largePath+'/presence/host'),heartbeat));
  const largeGame={...v2Game,powerRules:2,players:bigPlayers,handCounts:counts,deck:[],turn:0,turnCount:0};
  const startBatch=writeBatch(host);
  startBatch.update(large,{gameStartedAt:serverTimestamp(),status:'playing',gameState:largeGame});
  for(const seat of bigSeats)startBatch.set(doc(host,largePath+'/hands/'+seat.clientId),{cards:[heart,brain,{id:26,type:'organ',color:'lung'}]});
  await assertSucceeds(startBatch.commit());
  console.log('Five-seat start OK');
  await assertSucceeds(updateDoc(large,{'gameState.turnCount':1,'gameState.revision':1,'gameState.turn':1}));
  console.log('Firestore rules OK');
 } finally{await env.cleanup();}
})().catch(err=>{console.error(err);process.exitCode=1;});
