// Real browser regression test; npm run test:replay-browser.
// Optional CHROMIUM_PATH for an externally installed Chromium.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=fs.readFileSync('app.js','utf8');
const injection=`
window.__replayTest={
  snapshot:()=>JSON.parse(JSON.stringify({match:state,stats:STATS})),
  nearFinish:won=>{
    clearTimeout(botTimer);botTimer=null;
    state.deck=buildDeck();state.discard=[];state.turn=won?0:1;state.turnCount=8;
    state.players.forEach(p=>{p.hand=[];COLORS.forEach(c=>p.board[c]=null);});
    function take(color){return state.deck.splice(state.deck.findIndex(c=>c.type==='organ'&&c.color===color),1)[0];}
    function place(p,c,status){const card=take(c);p.board[c]={id:card.id,color:c,wild:false,status};}
    const human=state.players[0],actor=state.players[state.turn];
    if(!won){place(human,'heart','immune');place(human,'brain','healthy');place(human,'lung','healthy');place(human,'kidney','infected');}
    COLORS.slice(0,3).forEach((c,i)=>place(actor,c,i===0?'immune':'healthy'));
    const card=take('kidney');actor.hand.push(card);state.players.forEach(drawToHand);
    clearSelection();render();return card.id;
  },
  botFinish:()=>runBotTurn(currentPlayer())
};
`;
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  const file=path.resolve(name);
  if(!file.startsWith(process.cwd()+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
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
      const context=await browser.newContext({viewport:{width,height},locale:lang==='es'?'es-ES':'en-GB',reducedMotion:'reduce',serviceWorkers:'block'});
      await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
      const page=await context.newPage(),errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await page.goto(url);await page.locator('#btnStartLocal').waitFor();
      await page.locator('#oppSelect [data-n="2"]').click();
      await page.locator('#diffSelect button').nth(1).click();
      await page.locator('#btnStartLocal').click();
      await page.locator('#screenGame').waitFor();
      const before=await page.evaluate(()=>window.__replayTest.snapshot());
      const cardId=await page.evaluate(()=>window.__replayTest.nearFinish(true));
      await page.locator('#hand [data-card-id="'+cardId+'"]').click();
      await page.locator('#myBoard [data-slot="kidney"]').click();
      await page.locator('#localRematch').waitFor();
      assert.equal(await page.locator('.match-recap-grid strong').first().textContent(),'4/4');
      const modal=page.locator('.win-modal');
      await page.waitForFunction(()=>document.querySelector('.win-modal').getAttribute('role')==='dialog');
      const overflow=await modal.evaluate(e=>e.scrollWidth>e.clientWidth+1);
      assert.equal(overflow,false,'horizontal overflow '+width);
      const ended=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.equal(ended.stats.games,before.stats.games+1);
      await page.locator('#localRematch').click();
      await modal.waitFor({state:'detached'});
      const replay=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.notEqual(replay.match.gameId,before.match.gameId);
      assert.equal(replay.match.openingTurn,(before.match.openingTurn+1)%3);
      assert.equal(replay.match.difficulty,before.match.difficulty);
      assert.deepEqual(replay.match.players.map(p=>p.persona),before.match.players.map(p=>p.persona));
      assert.equal(replay.stats.games,ended.stats.games);
      assert.ok(replay.match.players.every(p=>Object.values(p.board).every(o=>o===null)));
      // Defeat fixture: use the real bot turn and end-of-game rendering.
      await page.evaluate(()=>{window.__replayTest.nearFinish(false);window.__replayTest.botFinish();});
      await page.locator('#localRematch').waitFor();
      assert.deepEqual(await page.locator('.match-recap-grid strong').allTextContents(),['3/4','1','1']);
      assert.match(await page.locator('.match-tip').textContent(),lang==='es'?/Por un órgano/:/So close/);
      if(process.env.REPLAY_SCREENSHOT)await page.screenshot({path:process.env.REPLAY_SCREENSHOT+'-'+width+'.png'});
      await page.locator('#playAgain').click();
      await page.locator('#screenSetup').waitFor();
      assert.equal(await page.locator('#screenSetup').evaluate(e=>e.inert),false);
      assert.deepEqual(errors,[]);
      console.log('Revancha navegador OK: '+width+'×'+height+' '+lang+' (victoria, derrota, revancha, menú)');
      await context.close();
    }
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
