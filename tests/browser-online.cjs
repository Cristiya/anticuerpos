// Integration: two independent browser contexts on the demo emulator only.
// Run inside firebase emulators:exec (firestore,auth,functions).
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const PROJECT='demo-anticuerpos-rules';
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8080'||process.env.FIREBASE_AUTH_EMULATOR_HOST!=='127.0.0.1:9099')throw Error('Local emulators required');
if(process.env.GCLOUD_PROJECT&&process.env.GCLOUD_PROJECT!==PROJECT)throw Error('Demo project only');
const {chromium}=require('playwright');
const fromFunctions=require('node:module').createRequire(path.join(__dirname,'../functions/package.json'));
const {initializeApp,deleteApp,getApp}=fromFunctions('firebase-admin/app');
const {getFirestore,Timestamp}=fromFunctions('firebase-admin/firestore');
const root=path.resolve(__dirname,'..');
const app=initializeApp({projectId:PROJECT},'browser-test-admin'),db=getFirestore(app);
const adapter=process.env.AC_TEST_FUNCTION_ADAPTER==='1';
process.env.GCLOUD_PROJECT=PROJECT;
let adapterServer=null;
if(adapter){
  // Test-only, localhost, emulator auth + exact exported callable handler. No production endpoint.
  const {getAuth}=fromFunctions('firebase-admin/auth');
  const callables=require('../functions/index.cjs');
  adapterServer=http.createServer(async(req,res)=>{
    res.setHeader('Access-Control-Allow-Origin','http://127.0.0.1:4173');
    res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type');
    res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
    if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
    const method=req.url.split('/').pop();
    if(req.method!=='POST'||!['substituteAbsent','findPublicDuel'].includes(method)||req.url!=='/'+PROJECT+'/europe-west1/'+method){res.writeHead(404);return res.end();}
    try{
      const token=await getAuth(app).verifyIdToken((req.headers.authorization||'').replace(/^Bearer /,''));
      let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>10000)throw Error('body too large')}
      const result=await callables[method].run({auth:{uid:token.uid,token},data:JSON.parse(raw).data});
      res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({result}));
    }catch(err){console.error('Adapter:',err.code||err.message);res.writeHead(403);res.end('{}')}
  });
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function poll(fn,desc,ms=25000){const end=Date.now()+ms;while(Date.now()<end){const v=await fn();if(v)return v;await delay(400)}throw Error('Timeout: '+desc)}
const config=`window.FIREBASE_CONFIG={apiKey:'demo-key',authDomain:'${PROJECT}.firebaseapp.com',projectId:'${PROJECT}',appId:'demo-app'};window.ANTICUERPOS_EMULATORS=true;window.ANTICUERPOS_PRESENCE_URL='http://127.0.0.1:5001/${PROJECT}/europe-west1/substituteAbsent';window.ANTICUERPOS_MATCHMAKING_URL='http://127.0.0.1:5001/${PROJECT}/europe-west1/findPublicDuel';`;
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 if(pathname==='/firebase-config.js'){res.writeHead(200,{'Content-Type':'text/javascript'});return res.end(config)}
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 let browser;const errors=[];
 try{
  await new Promise(r=>server.listen(4173,'127.0.0.1',r));
  if(adapterServer){await new Promise(r=>adapterServer.listen(5001,'127.0.0.1',r));console.log('Test-only callable adapter enabled');}
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const contexts=await Promise.all([browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})]);
  for(const ctx of contexts)await ctx.route('**/*',route=>{const u=new URL(route.request().url());return ['localhost','127.0.0.1'].includes(u.hostname)?route.continue():route.abort()});
  const open=async ctx=>{const p=await ctx.newPage();p.on('pageerror',err=>errors.push(err.message));p.on('console',m=>{if(m.type()==='error')console.log('Browser:',m.text().slice(0,300))});await p.goto('http://127.0.0.1:4173/');return p};
  const host=await open(contexts[0]);let guest=await open(contexts[1]);
  await host.locator('#modeSelect button[data-mode="online"]').click();await host.locator('#nameInput').fill('Host Test');
  await host.locator('#btnCreateRoom').click();await host.locator('#screenLobby').waitFor({state:'visible',timeout:30000});
  const code=await poll(async()=>{const v=(await host.locator('#roomCodeDisplay').innerText()).trim();return /^B-[A-HJ-NP-Z2-9]{4}$/.test(v)?v:null},'room code');
  console.log('Sala creada:',code);
  await guest.locator('#modeSelect button[data-mode="online"]').click();await guest.locator('#nameInput').fill('Guest Test');
  await guest.locator('#btnShowJoin').click();await guest.locator('#codeInput').fill(code);await guest.locator('#btnJoinRoom').click();
  await guest.locator('#screenLobby').waitFor({state:'visible',timeout:30000});
  const room=db.collection('rooms').doc(code);let d=await poll(async()=>{const v=(await room.get()).data();return v?.uids?.length===2?v:null},'two seats');
  const [hostId,guestId]=d.uids;assert.notEqual(hostId,guestId);
  const guestBeat=room.collection('presence').doc(guestId),hostBeat=room.collection('presence').doc(hostId);
  await poll(async()=> (await guestBeat.get()).exists&&(await hostBeat.get()).exists,'two live heartbeats');
  await host.locator('#btnStartOnline').click();
  await Promise.all([host.locator('#screenGame').waitFor({state:'visible',timeout:30000}),guest.locator('#screenGame').waitFor({state:'visible',timeout:30000})]);
  d=(await room.get()).data();assert.equal(d.gameState.onlineProtocol,2);assert.equal(d.gameState.powerRules,2);
  await poll(async()=>await host.locator('#hand [data-card-id]').count()===3&&await guest.locator('#hand [data-card-id]').count()===3,'initial hands');
  assert.ok(d.gameState.players.every(p=>!('hand' in p)));
  // Verify a live authenticated host cannot inspect a human rival's hand.
  const denied=await host.evaluate(async({code,guestId})=>{try{await firebase.firestore().collection('rooms').doc(code).collection('hands').doc(guestId).get({source:'server'});return false}catch(e){return e.code==='permission-denied'}},{code,guestId});assert.equal(denied,true);
  // Real browser close and re-open in the same profile. Age the demo fixture to avoid waiting
  // a full minute: only test Admin SDK can change these timestamps.
  await guest.close();await room.update({'gameState.turn':1,'gameStartedAt':Timestamp.fromMillis(Date.now()-70000)});
  await guestBeat.update({seenAt:Timestamp.fromMillis(Date.now()-70000)});
  const before=(await room.get()).data().gameState.revision;
  const replaced=await poll(async()=>{const v=(await room.get()).data().gameState;return v.revision>before&&v.log.some(l=>l.k==='cpuSubstitute'&&l.p.ai===guestId)?v:null},'actual callable CPU substitution',40000);
  assert.equal(replaced.players[1].id,guestId);assert.equal(replaced.players[1].isBot,false);
  console.log('CPU de servidor confirmada:',replaced.revision);
  guest=await open(contexts[1]);await guest.locator('#screenGame').waitFor({state:'visible',timeout:30000});
  await poll(async()=>Date.now()-(await guestBeat.get()).data().seenAt.toMillis()<30000,'reconnection heartbeat');
  assert.equal(await guest.evaluate(()=>firebase.auth().currentUser.uid),guestId);
  d=(await room.get()).data();await room.update({'gameState.turn':1,'gameState.turnCount':d.gameState.turnCount+1,'gameState.revision':d.gameState.revision+1});
  await guest.locator('#btnDiscard').waitFor({state:'visible',timeout:30000});
  await guest.locator('#btnDiscard').click();await guest.locator('#hand [data-card-id]').first().click();await guest.locator('#btnDiscard').click();
  await poll(async()=>{const g=(await room.get()).data().gameState;return g.log.some(l=>l.k==='discard'&&l.p.ai===guestId)&&g.revision>d.gameState.revision+1},'rejoined human move');
  // Independent authenticated contexts find one another through the actual callable.
  const publics=await Promise.all([browser.newContext({viewport:{width:360,height:640},serviceWorkers:'block'}),browser.newContext({viewport:{width:360,height:640},serviceWorkers:'block'})]);
  for(const ctx of publics)await ctx.route('**/*',route=>{const u=new URL(route.request().url());return ['localhost','127.0.0.1'].includes(u.hostname)?route.continue():route.abort()});
  const [a,b]=await Promise.all(publics.map(open));
  for(const page of [a,b])await page.locator('#modeSelect button[data-mode="online"]').click();
  await a.locator('#btnPublicDuel').click();
  await poll(async()=> (await db.collection('matchmakingQueue').doc('duel-v1').get()).exists,'public queue');
  await a.locator('#cancelPublicDuel').click();await a.locator('#publicSearchOverlay').waitFor({state:'detached'});
  assert.equal((await db.collection('matchmakingQueue').doc('duel-v1').get()).exists,false);
  await a.locator('#btnPublicDuel').click();await b.locator('#btnPublicDuel').click();
  await Promise.all([a,b].map(page=>page.locator('#screenLobby').waitFor({state:'visible',timeout:30000})));
  const publicCode=await a.locator('#roomCodeDisplay').innerText();
  assert.equal(await b.locator('#roomCodeDisplay').innerText(),publicCode);
  const publicRoom=db.collection('rooms').doc(publicCode),publicData=(await publicRoom.get()).data();
  assert.deepEqual(publicData.seats.map(s=>s.name),['Dr. A','Dr. B']);
  const queueDenied=await a.evaluate(async()=>{try{await firebase.firestore().collection('matchmakingTickets').doc(firebase.auth().currentUser.uid).get({source:'server'});return false}catch(e){return e.code==='permission-denied'}});
  assert.equal(queueDenied,true);
  const aUid=await a.evaluate(()=>firebase.auth().currentUser.uid);
  const publicHost=publicData.hostId===aUid?a:b;
  await publicHost.locator('#btnStartOnline').click();
  await Promise.all([a,b].map(page=>page.locator('#screenGame').waitFor({state:'visible',timeout:30000})));
  assert.equal((await publicRoom.get()).data().gameState.powerRules,2);
  console.log('Emparejamiento público: 2 clientes reales de navegador, cancelación, sala y reglas privadas OK');
  assert.deepEqual(errors,[],'no uncaught browser errors');
  console.log('Navegador: 2 clientes, presencia, mano privada, CPU y recuperación de control OK');
 }finally{if(browser)await browser.close();await deleteApp(app);if(adapterServer){await deleteApp(getApp());}if(adapterServer)await new Promise(r=>adapterServer.close(r));await new Promise(r=>server.close(r))}
})().catch(err=>{console.error(err);process.exitCode=1});
