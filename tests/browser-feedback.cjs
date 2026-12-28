const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=fs.readFileSync('app.js','utf8');
const injection=`
window.__fxTest={
  sounds:[],
  fixture:(from,to,k)=>{
    clearTimeout(botTimer);botTimer=null;state.turn=0;lastTurnSound=state.turnCount;
    clearPlayFx();clearSelection();state.players.forEach(p=>COLORS.forEach(c=>p.board[c]=null));
    const human=me(),other=state.players[1],target=human;
    function put(value){target.board.heart=value?{id:9000,color:'heart',wild:false,status:value}:null;}
    put(from);state.log=[{k:'start'}];prevSlots=null;prevLogKey=null;render();
    window.__fxTest.sounds=[];
    put(to);state.log.unshift({k,p:{ai:other.id,a:other.name,oi:human.id,o:human.name,c:'heart'}});
    render();render();
  },
  graphics:mode=>saveGraphics(mode),
  motion:enabled=>{A11Y.rm=enabled;applyA11y();},
  finish:()=>{clearTimeout(botTimer);botTimer=null;const winner=me();COLORS.forEach((c,i)=>winner.board[c]={id:9900+i,color:c,wild:false,status:'healthy'});showWin(winner);},
  count:()=>document.querySelector('#fxLayer').children.length
};
const oldPlay=Sfx.play;
Sfx.play=function(name){window.__fxTest.sounds.push(name);oldPlay(name);};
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
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const url='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
    for(const [width,height,lang] of [[360,640,'es'],[320,568,'en'],[1024,768,'es']]){
      const context=await browser.newContext({viewport:{width,height},locale:lang==='es'?'es-ES':'en-GB',reducedMotion:'no-preference',serviceWorkers:'block'});
      await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
      await context.addInitScript(()=>{const Native=window.Audio;window.__tracks=[];window.Audio=function(...args){const el=new Native(...args);window.__tracks.push(el);return el;};});
      const page=await context.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));
      await page.goto(url);await page.locator('#btnA11y').click();
      assert.equal(await page.locator('#musicToggle').isChecked(),false);
      await page.locator('#musicToggle').check();await page.locator('#hapticsToggle').uncheck();
      await page.locator('#a11yClose').click();
      assert.equal(await page.evaluate(()=>window.__tracks.length),0,'no music in setup');
      await page.locator('#btnStartLocal').click();
      await page.waitForFunction(()=>window.__tracks.length===1&&window.__tracks[0].readyState>=2&&!window.__tracks[0].paused);
      assert.equal(await page.evaluate(()=>window.__tracks[0].loop),true);
      for(const [from,to,k,cue] of [
        ['vaccinated','healthy','unvaccinate','weaken'],['healthy','infected','infect','infect'],
        ['infected','healthy','heal','cure'],['vaccinated','immune','immunize','immune'],
        ['infected',null,'destroy','destroy'],['healthy','healthy','anesthesia','anesthesia'],['healthy','healthy','recover.wild.organ','recover']
      ]){
        await page.evaluate(args=>window.__fxTest.fixture(...args),[from,to,k]);
        const badge=page.locator('.play-badge.fx-'+cue);await badge.waitFor();
        const sounds=await page.evaluate(()=>window.__fxTest.sounds);
        assert.equal(sounds.filter(s=>s===cue).length,1,'one cue for '+cue);
        assert.ok(await page.evaluate(()=>window.__fxTest.count())<=48);
        if(k==='immunize'&&process.env.FX_SCREENSHOT)await page.screenshot({path:process.env.FX_SCREENSHOT+'-'+width+'.png'});
      }
      await page.evaluate(()=>window.__fxTest.graphics('low'));
      await page.evaluate(()=>window.__fxTest.fixture('healthy','infected','infect'));
      await page.waitForTimeout(500);
      assert.equal(await page.locator('#fxLayer').locator('*').count(),0);
      await page.evaluate(()=>{window.__fxTest.graphics('balanced');window.__fxTest.motion(true);window.__fxTest.fixture('healthy','infected','infect');});
      await page.waitForTimeout(380);assert.equal(await page.locator('#fxLayer').locator('*').count(),0);
      await page.locator('#btnHelp').click();await page.locator('#helpSound').click();
      await page.waitForFunction(()=>window.__tracks[0].paused);
      assert.equal(await page.evaluate(()=>localStorage.getItem('anticuerpos_sfx')),'0');
      await page.locator('#helpSound').click();await page.waitForFunction(()=>!window.__tracks[0].paused);
      await page.locator('#helpMusic').click();await page.waitForFunction(()=>window.__tracks[0].paused);
      await page.locator('#helpMusic').click();await page.waitForFunction(()=>!window.__tracks[0].paused);
      await page.locator('#helpClose').click();await page.evaluate(()=>window.__fxTest.finish());
      await page.waitForFunction(()=>window.__tracks[0].paused);
      assert.deepEqual(errors,[]);
      console.log('Feedback navegador OK: '+width+'×'+height+' '+lang+' (distinción, deduplicación, presupuesto, ahorro, movimiento, música y silencio)');
      await context.close();
    }
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
