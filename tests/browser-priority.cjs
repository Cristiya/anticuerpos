'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=fs.readFileSync('app.js','utf8');
const injection=`
window.__priority={
  freeze(){clearTimeout(botTimer);botTimer=null;},
  stats:()=>({quick:state.quick,difficulty:state.difficulty,players:state.players.length,rules:state.doctorRules}),
  finish(){clearTimeout(botTimer);botTimer=null;let h=me();raceMemory={match:state,behind:false,comeback:true};COLORS.forEach((c,i)=>h.board[c]={id:9900+i,color:c,wild:false,status:'healthy'});showWin(h);},
  calls:[], mock:null,
  mockPublic(result){publicButton.hidden=false;this.mock=result;ensureFirebase=()=>fbDb={collection:()=>({doc:id=>({id})})};ensureAuth=()=>Promise.resolve('mock-user');
    publicCall=(search,action)=>{this.calls.push([search.session,action]);return Promise.resolve(action==='cancel'?{status:'cancelled'}:this.mock);};
    enterLobby=()=>{this.joined=onlineRoomCode;showScreen('lobby');};},
  getJoined(){return this.joined;},
  mockSlow(){this.mockPublic({status:'waiting'});publicCall=(search,action)=>{this.calls.push([search.session,action]);return action==='cancel'?Promise.resolve({status:'cancelled'}):new Promise(resolve=>{this.resolve=resolve;});};}
};
`;
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html',file=path.resolve(name);
  if(!file.startsWith(process.cwd()+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'};
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
  if(name==='app.js'){const i=source.lastIndexOf('})();');res.end(source.slice(0,i)+injection+source.slice(i));}
  else res.end(fs.readFileSync(file));
});
(async()=>{
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
    for(const [width,height,lang] of [[320,568,'es'],[360,640,'en'],[1024,768,'es']]){
      const context=await browser.newContext({viewport:{width,height},locale:lang==='es'?'es-ES':'en-GB',serviceWorkers:'block'});
      await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
      await context.addInitScript(()=>{window.ANTICUERPOS_PRESENCE_URL='http://localhost:5001/demo-anticuerpos-rules/europe-west1/substituteAbsent';});
      const page=await context.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));
      await page.goto(url);
      assert.equal(await page.locator('#btnPublicDuel').isHidden(),true,'no production config');
      await page.locator('#oppSelect [data-n="4"]').click();await page.locator('#diffSelect [data-d="hard"]').click();
      await page.locator('#pickDoctor').click();
      assert.equal(await page.locator('.doctor-option .doctor-mark').count(),4);
      if(process.env.PRIORITY_SCREENSHOT)await page.screenshot({path:process.env.PRIORITY_SCREENSHOT+'-doctors-'+width+'.png'});
      await page.locator('#closeDoctors').click();
      await page.locator('#btnQuick').click();await page.evaluate(()=>window.__priority.freeze());
      assert.deepEqual(await page.evaluate(()=>window.__priority.stats()),{quick:true,difficulty:'normal',players:2,rules:2});
      await page.reload();await page.locator('#btnResume').click();await page.evaluate(()=>window.__priority.freeze());
      assert.equal((await page.evaluate(()=>window.__priority.stats())).quick,true);
      await page.evaluate(()=>window.__priority.finish());assert.equal(await page.locator('.comeback-win').count(),1);
      await page.locator('#localRematch').click();await page.evaluate(()=>window.__priority.freeze());
      assert.equal((await page.evaluate(()=>window.__priority.stats())).quick,true);
      await page.evaluate(()=>window.__priority.finish());await page.locator('#playAgain').click();
      // Same saved preferences untouched by quick match.
      assert.equal(await page.locator('#diffSelect [data-d="hard"]').getAttribute('aria-pressed'),'true');
      await page.locator('#modeSelect [data-mode="online"]').click();
      await page.evaluate(()=>{window.ANTICUERPOS_MATCHMAKING_URL='http://localhost:5001/demo-anticuerpos-rules/europe-west1/findPublicDuel';window.__priority.mockPublic({status:'waiting'});});
      await page.locator('#btnPublicDuel').click();await page.locator('#cancelPublicDuel').click();
      await page.locator('#publicSearchOverlay').waitFor({state:'detached'});
      await page.evaluate(()=>window.__priority.mockSlow());
      await page.locator('#btnPublicDuel').click();await page.waitForFunction(()=>typeof window.__priority.resolve==='function');
      await page.locator('#cancelPublicDuel').click();await page.evaluate(()=>window.__priority.resolve({status:'matched',room:'B-ABCD'}));
      await page.locator('#publicSearchOverlay').waitFor({state:'detached'});
      assert.equal(await page.evaluate(()=>window.__priority.getJoined()),undefined,'cancel beats in-flight search');
      await page.evaluate(()=>window.__priority.mockPublic({status:'matched',room:'B-ABCD'}));
      await page.locator('#btnPublicDuel').click();
      await page.locator('#screenLobby').waitFor({state:'visible'});
      assert.equal(await page.evaluate(()=>window.__priority.getJoined()),'B-ABCD');
      assert.deepEqual(errors,[]);
      console.log('Prioridades navegador OK: '+width+'×'+height+' '+lang+' (duelo, guardado, revancha, identidad, remontada y flujo de búsqueda simulado)');
      await context.close();
    }
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
