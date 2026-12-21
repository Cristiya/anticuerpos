// Execute ONLY with the Firestore emulator (never production).
const fs=require('node:fs');
const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const {doc,setDoc,getDoc,updateDoc,writeBatch,serverTimestamp}=require('firebase/firestore');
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
  console.log('Firestore rules OK');
 } finally{await env.cleanup();}
})().catch(err=>{console.error(err);process.exitCode=1;});
