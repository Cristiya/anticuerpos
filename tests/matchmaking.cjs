'use strict';
const assert=require('node:assert/strict');
const {matchmake,LEASE}=require('../functions/matchmaking.cjs');
// Serial, atomic in-memory transaction model. Rules emulator coverage is in firestore-rules.cjs.
function memory(){
  const docs=new Map();let queue=Promise.resolve();
  return {docs,collection(name){return {doc:id=>name+'/'+id};},runTransaction(fn){
    const work=queue.then(async()=>{
      const pending=new Map();let written=false;
      const result=await fn({
        get:async ref=>{assert.ok(!written,'read after write');return {exists:docs.has(ref),data:()=>structuredClone(docs.get(ref))};},
        set:(ref,value)=>{written=true;pending.set(ref,structuredClone(value));},
        delete:ref=>{written=true;pending.set(ref,null);}
      });
      for(const [ref,value] of pending){if(value===null)docs.delete(ref);else docs.set(ref,value);}
      return result;
    });
    queue=work.catch(()=>{});return work;
  }};
}
(async()=>{
  let now=1000000,db=memory(),i=0;
  const codes=['B-AAAA','B-BBBB','B-CCCC','B-DDDD','B-EEEE','B-FFFF','B-GGGG','B-HHHH','B-JJJJ','B-KKKK','B-LLLL'];
  const session=n=>n.toString(16).padStart(32,'0');
  const call=(uid,n,action='search')=>matchmake(db,uid,{session:session(n),action},()=>now,x=>x,()=>codes[i++%codes.length]);
  assert.equal((await matchmake(db,'a',{action:'search',session:'bad'},()=>now,x=>x)).status,'invalid');
  assert.equal((await call('a',1)).status,'waiting');
  assert.equal((await call('a',2)).status,'busy','duplicate tab blocked');
  assert.equal((await call('a',1)).status,'waiting','cannot match oneself');
  const matched=await call('b',2);
  assert.equal(matched.status,'matched');
  const room=db.docs.get('rooms/'+matched.room);
  assert.deepEqual(room.uids,['a','b']);
  assert.deepEqual(room.seats.map(s=>s.name),['Dr. A','Dr. B']);
  assert.equal(room.hostId,'a');
  assert.ok(!('gameState' in room)&&!('hand' in room));
  assert.deepEqual(await call('a',1),matched,'first player gets same room');
  assert.deepEqual(await call('b',2),matched,'idempotent retry');
  assert.equal((await call('a',3,'cancel')).status,'cancelled','wrong session cannot cancel');
  assert.ok(db.docs.has('rooms/'+matched.room));
  assert.equal((await call('a',1,'cancel')).status,'cancelled');
  assert.ok(!db.docs.has('rooms/'+matched.room),'cancel still-unstarted match');
  assert.equal((await call('b',2)).status,'waiting');
  now+=LEASE+1;
  assert.equal((await call('c',3)).status,'waiting','expired user is not matched');
  const found=await call('d',4);
  assert.equal(found.status,'matched');
  db.docs.get('rooms/'+found.room).status='playing';
  assert.equal((await call('c',3,'cancel')).status,'matched','never destroy live game');
  assert.ok(db.docs.has('rooms/'+found.room));
  db=memory();
  const results=await Promise.all([call('e',5),call('f',6),call('g',7),call('h',8)]);
  const rooms=[...db.docs].filter(([key])=>key.startsWith('rooms/'));
  assert.equal(rooms.length,2);
  assert.equal(new Set(rooms.flatMap(([,r])=>r.uids)).size,4);
  assert.equal(results.filter(r=>r.status==='matched').length,2);
  // Code reservation collisions must not overwrite an existing room.
  db=memory();db.docs.set('rooms/B-AAAA',{sentinel:true});
  await call('i',9);
  let attempts=0;
  const collision=await matchmake(db,'j',{action:'search',session:session(10)},()=>now,x=>x,()=>++attempts===1?'B-AAAA':'B-BBBB');
  assert.equal(collision.room,'B-BBBB');
  assert.deepEqual(db.docs.get('rooms/B-AAAA'),{sentinel:true});
  assert.equal(await call('k',11).then(r=>r.status),'waiting');
  assert.equal(await call('k',11,'cancel').then(r=>r.status),'cancelled');
  assert.equal(db.docs.has('matchmakingQueue/duel-v1'),false);
  console.log('Matchmaking OK: autenticidad de sesión, cola, alias, exclusión, expiración, cancelación, concurrencia y colisiones.');
})().catch(err=>{console.error(err);process.exitCode=1;});
