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
  stopFixture:()=>{
    clearTimeout(botTimer);botTimer=null;state.deck=buildDeck();state.discard=[];state.turn=0;state.turnCount=12;
    state.log=[{k:'start',p:{}}];raceMemory=null;
    state.players.forEach(p=>{p.hand=[];COLORS.forEach(c=>p.board[c]=null);});
    function take(type,color){const i=state.deck.findIndex(c=>c.type===type&&c.color===color);if(i<0)throw Error('Missing fixture card');return state.deck.splice(i,1)[0];}
    function place(p,c,status){const card=take('organ',c);p.board[c]={id:card.id,color:c,wild:false,status};}
    const human=state.players[0];
    place(human,'heart','healthy');
    state.players.slice(1,3).forEach(p=>COLORS.slice(0,3).forEach(c=>place(p,c,'healthy')));
    const virus=take('virus','heart');human.hand.push(virus);state.players.forEach(drawToHand);
    clearSelection();render();return virus.id;
  },
  noPlayFixture:()=>{
    clearTimeout(botTimer);botTimer=null;state.turn=0;state.turnCount++;
    const human=state.players[0];state.players.forEach(p=>{state.deck.push(...p.hand);p.hand=[];});
    for(let i=0;i<3;i++){const j=state.deck.findIndex(c=>c.type==='medicine'&&c.color==='kidney');if(j<0)throw Error('Missing fixture card');human.hand.push(state.deck.splice(j,1)[0]);}
    state.players.slice(1).forEach(drawToHand);
    clearSelection();discardMode=false;discardMarks=[];render();
  },
  recoveryFixture:()=>{
    clearTimeout(botTimer);botTimer=null;state.deck=buildDeck();state.discard=[];state.turn=0;state.turnCount=20;
    state.bonus=false;state.recoveryRules=1;state.recoveryUsed=[];state.log=[{k:'start',p:{}}];raceMemory=null;
    state.players.forEach(p=>{p.hand=[];COLORS.forEach(c=>p.board[c]=null);});
    function take(type,color,kind){const i=state.deck.findIndex(c=>c.type===type&&(color===undefined||c.color===color)&&(kind===undefined||c.kind===kind));if(i<0)throw Error('Missing fixture card');return state.deck.splice(i,1)[0];}
    const human=state.players[0],heart=take('organ','heart');
    human.board.heart={id:heart.id,color:'heart',wild:false,status:'healthy'};
    const older=take('organ','brain'),wanted=take('organ','kidney'),treatment=take('treatment',undefined,'adrenalina'),last=take('virus','heart');
    state.discard.push(older,wanted,treatment,last);
    const outgoing=take('medicine','kidney');human.hand.push(outgoing);state.players.forEach(drawToHand);
    clearSelection();discardMode=false;discardMarks=[];render();return {older:older.id,wanted:wanted.id,treatment:treatment.id,last:last.id,outgoing:outgoing.id};
  },
  freeze:()=>{clearTimeout(botTimer);botTimer=null;},
  returnHuman:()=>{clearTimeout(botTimer);botTimer=null;state.turn=0;render();},
  publicDoctorHistory:()=>{
    const p=state.players[1],human=state.players[0];
    state.log=[{k:'power',p:{ai:p.id,a:p.name,pw:0}},{k:'infect',p:{ai:p.id,a:p.name,oi:human.id,o:human.name,c:'heart'}},
      {k:'organ',p:{ai:human.id,a:human.name,c:'brain'}},{k:'recover.organ',p:{ai:p.id,a:p.name,c:'kidney'}},
      {k:'discard',p:{ai:p.id,a:p.name,n:2}},{k:'heal',p:{ai:p.id,a:p.name,c:'lung'}}];
    render();return p.name;
  },
  finishImmune:()=>{clearTimeout(botTimer);botTimer=null;const winner=me();COLORS.forEach((c,i)=>winner.board[c]=i===3?null:{id:9900+i,color:c,wild:false,status:'immune'});if(checkAnyWin()!==winner)throw Error('Missing alternate victory');showWin(winner);},
  finishEvent:won=>{clearTimeout(botTimer);botTimer=null;const winner=state.players[won?0:1];COLORS.forEach((c,i)=>winner.board[c]={id:9900+i,color:c,wild:false,status:'healthy'});showWin(winner);},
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
      await page.locator('#btnProgress').click();
      const collection=page.locator('#rewardOverlay');
      await collection.waitFor();
      assert.equal(await collection.locator('[data-mat="classic"]').getAttribute('aria-pressed'),'true');
      await collection.locator('[data-collection-tab="back"]').click();
      assert.equal(await collection.locator('[data-collection-id="standard"]').getAttribute('aria-pressed'),'true');
      assert.equal(await collection.locator('[data-collection-id="micro"]').isDisabled(),true);
      assert.equal(await collection.locator('[data-collection-id="winner"]').isDisabled(),true);
      await collection.locator('[data-collection-tab="title"]').click();
      assert.equal(await collection.locator('[data-collection-id="intern"]').getAttribute('aria-pressed'),'true');
      await collection.locator('[data-collection-tab="trophy"]').click();
      assert.equal(await collection.locator('.collection-trophy.locked').count(),6);
      await page.keyboard.press('Escape');
      await collection.waitFor({state:'detached'});

      await page.locator('#oppSelect [data-n="2"]').click();
      await page.locator('#diffSelect button').nth(1).click();
      await page.locator('#btnStartLocal').click();
      await page.locator('#screenGame').waitFor();
      const before=await page.evaluate(()=>window.__replayTest.snapshot());
      const cardId=await page.evaluate(()=>window.__replayTest.nearFinish(true));
      await page.locator('#hand [data-card-id="'+cardId+'"]').click();
      assert.match(await page.locator('#statusLine').textContent(),lang==='es'?/Puedes ganar/:/You can win/);
      assert.equal(await page.locator('#myBoard [data-slot="kidney"].decisive-target').count(),1);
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
      await page.locator('#oppSelect [data-n="4"]').click();
      await page.locator('#btnStartLocal').click();
      const virusId=await page.evaluate(()=>window.__replayTest.stopFixture());
      assert.equal(await page.locator('.rival-progress[data-close=true]').count(),2);
      assert.match(await page.locator('#statusLine').textContent(),lang==='es'?/Varios rivales/:/Several opponents/);
      await page.locator('#hand [data-card-id="'+virusId+'"]').click();
      assert.match(await page.locator('#statusLine').textContent(),lang==='es'?/Puedes frenar/:/You can stop/);
      assert.equal(await page.locator('#opponents .decisive-target').count(),2);
      if(process.env.TENSION_SCREENSHOT)await page.screenshot({path:process.env.TENSION_SCREENSHOT+'-'+width+'.png'});
      await page.locator('#opponents [data-owner="bot0"][data-slot="heart"]').click();
      await page.evaluate(()=>window.__replayTest.freeze());
      assert.equal(await page.locator('.rival-progress[data-close=true]').count(),1);
      assert.match(await page.locator('#toastEl').textContent(),lang==='es'?/Frenaste a/:/You stopped/);
      await page.evaluate(()=>window.__replayTest.noPlayFixture());
      assert.match(await page.locator('#statusLine').textContent(),lang==='es'?/No tienes jugadas válidas/:/No valid plays/);
      await page.locator('#btnDiscard').click();
      assert.match(await page.locator('#statusLine').textContent(),lang==='es'?/Elige de 1 a 3/:/Pick 1 to 3/);
      await page.locator('#hand .card').first().click();
      assert.match(await page.locator('#statusLine').textContent(),lang==='es'?/Elige de 1 a 3/:/Pick 1 to 3/);
      await page.locator('#btnCancel').click();
      assert.match(await page.locator('#statusLine').textContent(),lang==='es'?/No tienes jugadas válidas/:/No valid plays/);
      const overflowState=await page.locator('#opponents').evaluate(e=>e.scrollWidth>e.clientWidth+1);
      assert.equal(overflowState,false,'horizontal opponent overflow '+width);
      const ids=await page.evaluate(()=>window.__replayTest.recoveryFixture());
      const preTrade=await page.evaluate(()=>window.__replayTest.snapshot());
      await page.locator('#btnRecovery').click();
      const recovery=page.locator('.recovery-modal');
      await recovery.waitFor();
      assert.equal(await page.locator('#turnBanner').isHidden(),true);
      assert.equal(await recovery.locator('[data-recover-in]').count(),2);
      assert.equal(await recovery.locator('[data-recover-in="'+ids.older+'"]').count(),0);
      assert.equal(await recovery.locator('[data-recover-in="'+ids.treatment+'"]').count(),0);
      assert.equal(await recovery.locator('#recoverConfirm').isDisabled(),true);
      await recovery.locator('[data-recover-in="'+ids.wanted+'"]').click();
      assert.equal(await recovery.locator('#recoverConfirm').isDisabled(),true);
      await recovery.locator('[data-recover-out="'+ids.outgoing+'"]').click();
      assert.equal(await recovery.locator('#recoverConfirm').isEnabled(),true);
      assert.equal(await recovery.locator('[aria-pressed=true]').count(),2);
      if(process.env.STRATEGY_SCREENSHOT)await page.screenshot({path:process.env.STRATEGY_SCREENSHOT+'-'+width+'.png'});
      await page.keyboard.press('Escape');
      await recovery.waitFor({state:'detached'});
      const cancelled=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.deepEqual(cancelled.match,preTrade.match,'cancelar no cambia la partida');
      await page.locator('#btnRecovery').click();
      await recovery.locator('[data-recover-in="'+ids.wanted+'"]').click();
      await recovery.locator('[data-recover-out="'+ids.outgoing+'"]').click();
      await recovery.locator('#recoverConfirm').click();
      await recovery.waitFor({state:'detached'});
      await page.evaluate(()=>window.__replayTest.freeze());
      const traded=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.equal(traded.match.turnCount,preTrade.match.turnCount+1);
      assert.equal(traded.match.turn,1);
      assert.deepEqual(traded.match.recoveryUsed,['human']);
      assert.equal(traded.match.players[0].hand.length,preTrade.match.players[0].hand.length);
      assert.ok(traded.match.players[0].hand.some(c=>c.id===ids.wanted));
      assert.ok(!traded.match.players[0].hand.some(c=>c.id===ids.outgoing));
      assert.equal(traded.match.discard.at(-1).id,ids.outgoing);
      assert.equal(traded.stats.games,preTrade.stats.games);
      await page.reload();await page.locator('#btnResume').click();
      await page.locator('#screenGame').waitFor();
      await page.evaluate(()=>window.__replayTest.returnHuman());
      const restored=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.ok(restored.match.recoveryUsed.includes('human'));
      assert.ok(restored.match.players[0].hand.some(c=>c.id===ids.wanted));
      assert.equal(await page.locator('#btnRecovery').isHidden(),true);
      assert.equal(restored.match.doctorRules,2);
      const doctorName=await page.evaluate(()=>window.__replayTest.publicDoctorHistory());
      const profilePre=await page.evaluate(()=>window.__replayTest.snapshot());
      await page.locator('[data-rival="1"]').click();
      const profile=page.locator('.doctor-profile');
      await profile.waitFor();
      assert.equal(await profile.locator('h3').textContent(),doctorName);
      assert.match(await profile.locator('.doctor-counter h4').textContent(),lang==='es'?/Cómo enfrentarte/:/How to face/);
      assert.equal(await profile.locator('.doctor-recent li').count(),3);
      assert.match(await profile.locator('.doctor-recent li').first().textContent(),lang==='es'?/infecta/:/infects/);
      assert.equal(await page.locator('#turnBanner').isHidden(),true);
      if(process.env.DOCTOR_SCREENSHOT)await page.screenshot({path:process.env.DOCTOR_SCREENSHOT+'-'+width+'.png'});
      await page.keyboard.press('Escape');
      await profile.waitFor({state:'detached'});
      const profileAfter=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.deepEqual(profileAfter.match,profilePre.match,'consultar ficha no cambia cartas ni turno');
      await page.reload();
      const savedMatch=await page.evaluate(()=>localStorage.getItem('anticuerpos_match_v1'));
      await page.locator('#btnDaily').click();
      await page.locator('#weeklyGo').click();
      const tournament=page.locator('#eventMenu');
      await tournament.waitFor();
      assert.equal(await tournament.locator('[role="progressbar"]').getAttribute('aria-valuenow'),'0');
      assert.equal(await tournament.locator('[data-week-stage="2"]').isDisabled(),true);
      assert.equal(await tournament.locator('[data-week-stage="3"]').isDisabled(),true);
      if(process.env.EVENT_SCREENSHOT)await page.screenshot({path:process.env.EVENT_SCREENSHOT+'-'+width+'.png'});
      await page.keyboard.press('Escape');
      await tournament.waitFor({state:'detached'});
      await page.locator('#btnDaily').click();
      await page.locator('#weeklyGo').click();
      await tournament.locator('[data-week-stage="1"]').click();
      await page.locator('#advGo').click();
      await page.evaluate(()=>window.__replayTest.freeze());
      let evt=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.equal(evt.match.adv.mode,'event');assert.equal(evt.match.adv.level,1);
      const eventSeed=evt.match.adv.challengeKey;
      await page.evaluate(()=>window.__replayTest.finishEvent(false));
      await page.locator('#eventRetry').click();
      await page.locator('#advGo').click();
      await page.evaluate(()=>window.__replayTest.freeze());
      evt=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.equal(evt.match.adv.challengeKey,eventSeed);
      await page.evaluate(()=>window.__replayTest.finishEvent(true));
      await page.locator('#eventReturn').click();
      assert.equal(await tournament.locator('[role="progressbar"]').getAttribute('aria-valuenow'),'1');
      assert.equal(await tournament.locator('[data-week-stage="2"]').isEnabled(),true);
      await page.reload();
      await page.locator('#btnDaily').click();
      await page.locator('#weeklyGo').click();
      assert.equal(await tournament.locator('[role="progressbar"]').getAttribute('aria-valuenow'),'1');
      await tournament.locator('[data-week-stage="2"]').click();
      await page.locator('#advGo').click();
      await page.evaluate(()=>window.__replayTest.finishEvent(true));
      await page.locator('#eventNext').click();
      await page.locator('#advGo').click();
      evt=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.equal(evt.match.adv.mode,'event');assert.equal(evt.match.adv.level,3);assert.equal(evt.match.adv.goal,'immune3');
      assert.match(await page.locator('#advHud').textContent(),/3/);
      await page.evaluate(()=>window.__replayTest.finishImmune());
      assert.equal(await page.locator('.win-organ').count(),3);
      assert.match(await page.locator('.collection-new').textContent(),lang==='es'?/Copa semanal/:/Weekly cup/);
      assert.match(await page.locator('.win-modal p').first().textContent(),lang==='es'?/tres órganos inmunes/:/three immune organs/);
      await page.locator('#eventReturn').click();
      assert.equal(await tournament.locator('[role="progressbar"]').getAttribute('aria-valuenow'),'3');
      assert.equal(await page.evaluate(()=>localStorage.getItem('anticuerpos_match_v1')),savedMatch,'el torneo no altera una partida local guardada');
      await tournament.locator('#eventBack').click();
      await page.locator('#dailyGo').click();
      await page.locator('#advGo').click();
      evt=await page.evaluate(()=>window.__replayTest.snapshot());
      assert.equal(evt.match.adv.mode,'daily');
      await page.evaluate(()=>window.__replayTest.finishEvent(true));
      await page.locator('#advLeave').click();
      await page.locator('#btnProgress').click();
      await collection.locator('[data-collection-tab="back"]').click();
      assert.equal(await collection.locator('[data-collection-id="winner"]').isEnabled(),true);
      await collection.locator('[data-collection-id="winner"]').click();
      assert.equal(await collection.locator('[data-collection-id="winner"]').getAttribute('aria-pressed'),'true');
      if(process.env.COLLECTION_SCREENSHOT)await page.screenshot({path:process.env.COLLECTION_SCREENSHOT+'-backs-'+width+'.png'});
      await collection.locator('[data-collection-tab="title"]').click();
      assert.equal(await collection.locator('[data-collection-id="weekly"]').isEnabled(),true);
      await collection.locator('[data-collection-id="weekly"]').click();
      assert.equal(await collection.locator('[data-collection-id="weekly"]').getAttribute('aria-pressed'),'true');
      await collection.locator('[data-collection-tab="trophy"]').click();
      assert.equal(await collection.locator('[data-emblem="trophy_weekly"]').evaluate(el=>el.parentElement.classList.contains('locked')),false);
      if(process.env.COLLECTION_SCREENSHOT)await page.screenshot({path:process.env.COLLECTION_SCREENSHOT+'-trophies-'+width+'.png'});
      await page.keyboard.press('Escape');
      await page.reload();
      assert.equal(await page.locator('#screenGame').getAttribute('data-card-back'),'winner');
      assert.match(await page.locator('#btnProgress .xp-title-text').textContent(),lang==='es'?/Campeón semanal/:/Weekly champion/);
      await page.locator('#btnProgress').click();
      await collection.locator('[data-collection-tab="back"]').click();
      assert.equal(await collection.locator('[data-collection-id="winner"]').getAttribute('aria-pressed'),'true');
      await page.keyboard.press('Escape');
      await page.locator('#btnResume').click();
      await page.locator('#screenGame').waitFor();
      assert.match(await page.locator('#drawPile').evaluate(el=>getComputedStyle(el).backgroundImage),/linear-gradient/);
      await page.evaluate(()=>window.__replayTest.freeze());
      assert.equal(await page.locator('#screenGame').getAttribute('data-card-back'),'winner');
      console.log('Colección navegador OK: '+width+'×'+height+' '+lang+' (bloqueo, desbloqueo, equipar, trofeos, recarga y mazo)');
      assert.deepEqual(errors,[]);
      console.log('Torneo y reto diario navegador OK: '+width+'×'+height+' '+lang+' (derrota, repetir, ganar, recargar, desbloquear, completar, conservar guardado)');
      console.log('Ficha doctor navegador OK: '+width+'×'+height+' '+lang+' (historial público, consejos, cerrar)');
      console.log('Recuperación navegador OK: '+width+'×'+height+' '+lang+' (elegir, cancelar, confirmar, guardar, límite)');
      console.log('Tensión navegador OK: '+width+'×'+height+' '+lang+' (4 rivales, jugada decisiva, freno, descarte)');
      console.log('Revancha navegador OK: '+width+'×'+height+' '+lang+' (victoria, derrota, revancha, menú)');
      await context.close();
    }
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
