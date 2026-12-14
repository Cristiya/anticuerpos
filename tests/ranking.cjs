const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('app.js', 'utf8');
const writes = [];
let row = {name:'Ana',tower:4,streak:1}, scheduled = false;
const db = {
  collection:()=>({doc:()=>({})}),
  runTransaction:async fn=>fn({
    get:async()=>({exists:!!row,data:()=>row}),
    set:(_,data)=>{row=data; writes.push([data.tower,data.streak]);}
  })
};
const ctx = {
  window:{addEventListener(){}}, rankSoon:()=>{scheduled=true},
  RANK:{on:true,name:'Ana'}, ADV:{towerRecord:12}, DAILY:{best:5},
  ensureAuth:async()=>1, ensureFirebase:()=>db, nickBlocked:()=>false,
  firebase:{firestore:{FieldValue:{serverTimestamp:()=>0}}}
};
vm.runInNewContext(source.slice(source.indexOf('  var rankPending'),source.indexOf('  /* Denuncias:')),ctx);
(async()=>{
  await Promise.all([ctx.rankSync(),ctx.rankSync()]);
  assert.deepEqual(writes,[[7,4],[10,5],[12,5]]);
  ctx.ADV.towerRecord=1;
  await ctx.rankSync();
  assert.equal(writes.length,3);
  ctx.ADV.towerRecord=32;
  await ctx.rankSync();
  assert.equal(row.tower,24);
  assert.ok(scheduled);
  await ctx.rankSync();
  assert.equal(row.tower,32);
  row=null;
  await ctx.rankSync();
  assert.equal(row.tower,32);
  ctx.rankLeaving=true;
  row=null;
  await ctx.rankSync();
  assert.equal(row,null);
  console.log('Ranking OK');
})().catch(err=>{console.error(err);process.exitCode=1});
