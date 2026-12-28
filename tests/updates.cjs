'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('updates.js','utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));

function harness({platform='android',bridge=true,online=true,setupHidden=false,documentHidden=false}={}){
  const events={},documentEvents={},timers=new Map();
  let time=1000,sequence=0,mutate,calls=0,opens=0,checkResult={available:false},storeResult;
  function element(hidden=false){return{hidden,disabled:false,listeners:{},addEventListener(key,fn){this.listeners[key]=fn},focus(){this.focused=true;}}}
  const els={screenSetup:element(setupHidden),updateNotice:element(true),btnUpdateNow:element(),btnUpdateLater:element(),updateError:element(true),btnQuick:element()};
  const plugin={check(){calls++;return typeof checkResult==='function'?checkResult():Promise.resolve(checkResult);},openStore(){opens++;return typeof storeResult==='function'?storeResult():Promise.resolve();}};
  const window={Capacitor:bridge?{getPlatform:()=>platform,Plugins:{GameUpdates:plugin}}:undefined,addEventListener(k,f){events[k]=f;}};
  const document={hidden:documentHidden,getElementById:id=>els[id],addEventListener(k,f){documentEvents[k]=f;}};
  const navigator={onLine:online};
  const ctx={window,document,navigator,Date:{now:()=>time},Promise,Number,
    MutationObserver:class{constructor(f){mutate=f;}observe(){}},
    setTimeout(f,ms){timers.set(++sequence,{f,at:time+ms});return sequence;},
    clearTimeout(id){timers.delete(id)},setInterval(){return 1},clearInterval(){}};
  return {els,window,document,navigator,events,documentEvents, get calls(){return calls},get opens(){return opens},
    setResponse(v){checkResult=v},setStore(v){storeResult=v},
    run(){vm.runInNewContext(src,ctx);},
    menu(value){els.screenSetup.hidden=!value;mutate&&mutate();},
    advance(ms){time+=ms;for(const [id,t] of timers){if(t.at<=time){timers.delete(id);t.f();}}},
    click(id){els[id].listeners.click();},
  };
}
(async()=>{
  for(const opts of [{bridge:false},{platform:'web'},{online:false},{setupHidden:true},{documentHidden:true}]){
    const h=harness(opts);h.run();await flush();assert.equal(h.calls,0);assert.equal(h.els.updateNotice.hidden,true);
  }
  const h=harness();
  h.setResponse({available:true,versionCode:25});h.run();await flush();
  assert.equal(h.calls,1);assert.equal(h.els.updateNotice.hidden,false);
  h.menu(false);assert.equal(h.els.updateNotice.hidden,true);assert.equal(h.calls,1);
  h.menu(true);assert.equal(h.els.updateNotice.hidden,false);assert.equal(h.calls,1);
  h.click('btnUpdateLater');assert.equal(h.els.updateNotice.hidden,true);assert.equal(h.els.btnQuick.focused,true);
  h.advance(31*60*1000);h.menu(true);await flush();
  assert.equal(h.calls,2);assert.equal(h.els.updateNotice.hidden,true,'same version dismissed this session');
  h.advance(31*60*1000);h.setResponse({available:true,versionCode:26});h.menu(true);await flush();
  assert.equal(h.els.updateNotice.hidden,false,'new version must be shown');
  h.click('btnUpdateNow');await flush();assert.equal(h.opens,1);assert.equal(h.els.btnUpdateNow.disabled,false);
  h.setStore(()=>Promise.reject(new Error('store unavailable')));h.click('btnUpdateNow');await flush();assert.equal(h.els.updateError.hidden,false);
  h.setResponse({available:false});h.menu(true);await flush();assert.equal(h.els.updateNotice.hidden,true);
  // A slow check finishing in-game must never display or open the update notice.
  let resolve;
  const slow=harness();slow.setResponse(()=>new Promise(r=>resolve=r));slow.run();await flush();
  slow.menu(false);resolve({available:true,versionCode:25});await flush();
  assert.equal(slow.els.updateNotice.hidden,true);slow.menu(true);assert.equal(slow.els.updateNotice.hidden,false);
  const offline=harness();offline.setResponse(()=>Promise.reject(Error('offline')));offline.run();await flush();
  assert.equal(offline.els.updateNotice.hidden,true);offline.advance(5*60*1000);offline.setResponse({available:true,versionCode:25});
  offline.events.online();await flush();assert.equal(offline.els.updateNotice.hidden,false);
  // Timed-out callback not allowed to overwrite a fresh result.
  let delayed;
  const timeout=harness();timeout.setResponse(()=>new Promise(r=>delayed=r));timeout.run();await flush();
  timeout.advance(15001);timeout.advance(5*60*1000);timeout.setResponse({available:false});timeout.menu(true);await flush();
  delayed({available:true,versionCode:99});await flush();assert.equal(timeout.els.updateNotice.hidden,true);
  const html=fs.readFileSync('index.html','utf8'),lang=fs.readFileSync('i18n.js','utf8');
  for(const id of ['updateNotice','btnUpdateNow','btnUpdateLater','updateError'])assert.ok(html.includes('id="'+id+'"'));
  for(const key of ['update.title','update.body','update.now','update.later','update.error'])assert.equal(lang.split("'"+key+"'").length,3);
  assert.match(fs.readFileSync('sw.js','utf8'),/updates\.js/);
  assert.match(fs.readFileSync('android-app/build.ps1','utf8'),/updates\.js/);
  assert.match(fs.readFileSync('android-app/pruebas-locales/build.py','utf8'),/updates\.js/);
  console.log('Update notice OK: Android only, actual availability, menu, dismissal, new version, store, offline, timeout, packaging and translations.');
})().catch(err=>{console.error(err);process.exitCode=1;});
