/* Android-only update banner. Web and standalone tests do not have this native bridge. */
(function(){
  'use strict';
  var cap=window.Capacitor;
  if(!cap||typeof cap.getPlatform!=='function'||cap.getPlatform()!=='android'||
      !cap.Plugins||!cap.Plugins.GameUpdates)return;
  var plugin=cap.Plugins.GameUpdates, panel=document.getElementById('updateNotice'),
    setup=document.getElementById('screenSetup'), open=document.getElementById('btnUpdateNow'),
    later=document.getElementById('btnUpdateLater'), error=document.getElementById('updateError');
  if(!panel||!setup||!open||!later||!error||typeof plugin.check!=='function'||typeof plugin.openStore!=='function')return;

  var current=0,dismissed=0,lastCheck=null,busy=false,opening=false,serial=0,storeSerial=0;
  var INTERVAL=30*60*1000, RETRY=5*60*1000, nextDelay=INTERVAL;
  function inMenu(){return !setup.hidden&&!document.hidden;}
  function paint(){
    // A result from an earlier menu check can arrive during an online or local match.
    panel.hidden=!(inMenu()&&current>0&&current!==dismissed);
  }
  function check(force){
    paint();
    if(!inMenu()||busy||navigator.onLine===false)return;
    var now=Date.now();
    if(!force&&lastCheck!==null&&now-lastCheck<nextDelay)return;
    busy=true;lastCheck=now;
    var id=++serial;
    var timeout=setTimeout(function(){
      if(serial!==id)return;
      serial++;busy=false;nextDelay=RETRY;
    },15000);
    Promise.resolve().then(function(){return plugin.check();}).then(function(result){
      if(serial!==id)return;
      current=result&&result.available===true&&Number.isSafeInteger(result.versionCode)&&result.versionCode>0?result.versionCode:0;
      nextDelay=INTERVAL;
      error.hidden=true;
    },function(){
      if(serial===id)nextDelay=RETRY;
      // Do not surface an error or fabricate an available version while offline.
    }).then(function(){
      clearTimeout(timeout);
      if(serial!==id)return;
      busy=false;paint();
    });
  }
  later.addEventListener('click',function(){
    if(!inMenu()||panel.hidden)return;
    dismissed=current;paint();
    var quick=document.getElementById('btnQuick');if(quick)quick.focus({preventScroll:true});
  });
  open.addEventListener('click',function(){
    if(!inMenu()||panel.hidden||opening)return;
    opening=true;open.disabled=true;error.hidden=true;
    var id=++storeSerial;
    var timer=setTimeout(function(){if(storeSerial!==id)return;storeSerial++;opening=false;open.disabled=false;error.hidden=false;},15000);
    Promise.resolve().then(function(){return plugin.openStore();}).then(function(){
      clearTimeout(timer);if(storeSerial!==id)return;opening=false;open.disabled=false;
      // Recheck on return from Play; no forced install, reload, or saved-game change.
      lastCheck=null;
    },function(){
      clearTimeout(timer);if(storeSerial!==id)return;opening=false;open.disabled=false;error.hidden=false;
    });
  });
  new MutationObserver(function(){check(false);}).observe(setup,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',function(){check(false);});
  window.addEventListener('online',function(){check(true);});
  var interval=setInterval(function(){check(false);},5*60*1000);
  window.addEventListener('pagehide',function(e){if(!e.persisted)clearInterval(interval);});
  check(false);
})();
