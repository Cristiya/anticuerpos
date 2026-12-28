(function(){
  "use strict";

  /* ================= CONFIG ================= */
  var COLORS = ['heart','brain','lung','kidney'];
  var HAND_SIZE = 3;
  /* Textos: ver i18n.js (T = traduce al idioma actual) */
  function colorLabel(c){ return T('color.'+c); }
  function treatmentTitle(kind){ return T('tr.'+kind+'.title'); }
  function treatmentDesc(kind){ return T('tr.'+kind+'.desc'); }
  function botNames(){ return T('bots').split('|'); }

  /* ================= ICONS ================= */
  function svgWrap(inner){ return '<svg viewBox="0 0 24 24" fill="none">'+inner+'</svg>'; }
  var ORGAN_PATHS = {
    /* cuerpo en currentColor + luces (.hl) y sombras (.sh) definidas en styles.css */
    heart: '<path d="M9.4 6.2V3.6c0-.9.6-1.5 1.5-1.5M14.4 6V3.4c0-.8.5-1.3 1.3-1.3h1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'+
      '<path d="M12 21.4s-8.3-5.1-10.3-10C.5 8 2.4 4.6 6.1 4.6c2.2 0 3.8 1.1 4.5 2.5.3.5.8.5 1.1 0 .7-1.4 2.3-2.5 4.5-2.5 3.7 0 5.6 3.4 4.4 6.8-2 4.9-10.6 10-10.6 10z" fill="currentColor"/>'+
      '<path class="sh" d="M12 21.4s6.2-3.8 9-8.2c-2.2 1.8-5.2 2-6.9 4.2-1 1.3-1.6 2.7-2.1 4z"/>'+
      '<ellipse class="hl" cx="6.6" cy="9.2" rx="1.6" ry="2.6" transform="rotate(28 6.6 9.2)"/>',
    brain: '<path d="M8.6 3.6C6.6 3.4 5 4.9 4.9 6.8 3.4 7.5 2.5 9 2.8 10.6 1.8 11.4 1.4 12.8 1.9 14c.4 1 1.2 1.6 2.2 1.8.2 1.8 1.8 3.2 3.6 3.1.5 1.2 1.7 2 3 2h2.6c1.3 0 2.5-.8 3-2 1.8.1 3.4-1.3 3.6-3.1 1-.2 1.8-.8 2.2-1.8.5-1.2.1-2.6-.9-3.4.3-1.6-.6-3.1-2.1-3.8-.1-1.9-1.7-3.4-3.7-3.2C14.9 3.1 13.7 2.5 12.4 2.5c-1.4 0-2.6.5-3.8 1.1z" transform="translate(-.2 .4)" fill="currentColor"/>'+
      '<path class="shl" d="M12 5.4v14.2M7.2 10c1.5 0 2.5.9 2.6 2.2M16.8 10c-1.5 0-2.5.9-2.6 2.2M6.6 15c1.6 0 2.8-.7 3.3-1.9M17.4 15c-1.6 0-2.8-.7-3.3-1.9M8.4 6.6c.2 1 .9 1.7 1.9 1.9M15.6 6.6c-.2 1-.9 1.7-1.9 1.9"/>'+
      '<ellipse class="hl" cx="6.4" cy="8.4" rx="1.3" ry="1.9" transform="rotate(20 6.4 8.4)"/>',
    lung: '<rect x="10.9" y="2.2" width="2.2" height="9.2" rx="1.1" fill="currentColor"/>'+
      '<path d="M10.2 9.8C7.4 8.8 4.2 11.6 3.3 15.8c-.6 2.8.3 5 2.6 5.3 2 .2 3.6-.8 4.6-2.7.5-.9.6-2 .6-3.2v-3.9c0-.8-.6-1.4-1.4-1.6z" fill="currentColor"/>'+
      '<path d="M13.8 9.8c2.8-1 6 1.8 6.9 6 .6 2.8-.3 5-2.6 5.3-2 .2-3.6-.8-4.6-2.7-.5-.9-.6-2-.6-3.2v-3.9c0-.8.6-1.4 1.4-1.6z" fill="currentColor"/>'+
      '<path class="sh" d="M10.7 14.4c0 1.2-.1 2.3-.6 3.2-.7 1.3-1.7 2.2-2.9 2.6.9.4 2 .5 3 .1 1.2-.5 2-1.4 2.5-2.4z"/>'+
      '<path class="shl" d="M12 11.4v2.2M12 13.2l-3 2.4M12 13.2l3 2.4M9.2 15.6l-1.6 2.2M14.8 15.6l1.6 2.2"/>'+
      '<ellipse class="hl" cx="6.2" cy="14.4" rx="1.1" ry="2.5" transform="rotate(14 6.2 14.4)"/>',
    kidney: '<path d="M9.2 11.4L5 9.2M9.2 14.2l-3.8 2.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>'+
      '<path d="M14.4 2.8c4.2 0 6.8 3.1 6.8 7.8 0 5.6-3.9 10.6-8.4 10.6-2.9 0-4.6-2-3.9-4.6.4-1.8 2-2.7 2-4.4 0-1.6-1.6-2.6-2-4.2C8.3 5.1 10.6 2.8 14.4 2.8z" fill="currentColor"/>'+
      '<path class="sh" d="M21.2 10.6c0 5.6-3.9 10.6-8.4 10.6-1.3 0-2.4-.4-3.1-1.1.9.8 2 1.2 3.4 1.2 4.5 0 8.2-4.5 8.2-9.8 0-.3 0-.6-.1-.9z"/>'+
      '<path class="shl" d="M13.4 7.4c2 .7 3.2 2.4 3.3 4.6M12.6 16.6c2.1-.3 3.7-1.5 4.4-3.4"/>'+
      '<ellipse class="hl" cx="11.6" cy="6.1" rx="1.2" ry="2.1" transform="rotate(30 11.6 6.1)"/>'
  };
  /* Personajes vectoriales. Los huecos conservan la silueta sin cara. */
  function mascot(body){
    return '<svg class="mascot" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#142342" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  }
  function eye(x,y){
    return '<g transform="translate('+x+' '+y+')" stroke="none"><g class="blink"><ellipse rx="5.6" ry="7.2" fill="white"/><ellipse rx="3.9" ry="5.4" fill="#142342"/><circle cx="-1" cy="-2" r="1.6" fill="white"/></g></g>';
  }
  function face(x,y,mood){
    var eyes = eye(-10,0)+(mood==='wink' ? '<path d="M6 1q4-6 8 0"/>' : eye(10,0));
    var mouth = '<path fill="#142342" d="M-5 5Q0 7 5 5Q0 17-5 5Z"/><path stroke="#ff98a7" stroke-width="2" d="M-1 9h2"/>';
    if(mood==='ill') mouth='<path d="M-4 9Q0 3 4 9M-14-8l6-3M14-8l-6-3"/>';
    if(mood==='smart') eyes+='<path d="M-3 0H3"/><g stroke-width="2.6"><circle cx="-10" r="7.6"/><circle cx="10" r="7.6"/></g>';
    if(mood==='sly') mouth='<path d="M-15-6l10 4M15-6L5-2M-6 7Q0 12 7 5"/><path fill="white" stroke-width="1.5" d="M1 9l5-2-1 6z"/>';
    return '<g transform="translate('+x+' '+y+')">'+eyes+mouth+'</g>';
  }
  var portrait = {
    heart:'<path fill="currentColor" d="M32 57C25 54 4 39 4 23C4 7 22 3 32 16C42 3 60 7 60 23C60 39 39 54 32 57Z"/><path stroke="white" opacity=".7" stroke-width="4" d="M12 21q1-5 7-6"/>',
    brain:'<path fill="currentColor" d="M32 9Q19 1 14 15Q3 18 7 30Q0 42 13 48Q16 60 32 54Q48 60 51 48Q64 42 57 30Q61 18 50 15Q45 1 32 9Z"/><path d="M32 9v9m0 36v-5M14 15q8-2 8 5m28-5q-8-2-8 5" opacity=".6"/><path stroke="white" opacity=".65" d="M24 12h2"/>',
    lung:'<path stroke-width="7" d="M32 6v18l-9 10m9-10 9 10"/><path stroke="currentColor" d="M32 6v18l-9 10m9-10 9 10"/><path fill="currentColor" d="M27 21C24 5 4 23 4 47Q4 62 22 54Q29 51 29 44ZM37 21C40 5 60 23 60 47Q60 62 42 54Q35 51 35 44Z"/><path stroke="white" opacity=".7" d="M13 29l3-5m35 5-3-5"/>',
    kidney:'<path stroke-width="6" d="M46 34q10 3 8 20"/><path stroke="currentColor" d="M46 34q10 3 8 20"/><path fill="currentColor" d="M50 12C30-6 3 15 7 41C10 64 39 62 40 45C40 36 57 43 57 26Q57 17 50 12Z"/><path stroke="white" opacity=".7" stroke-width="4" d="M20 17l6-4"/>'
  };
  function organIcon(color,status){
    if(status==='empty') return svgWrap(ORGAN_PATHS[color]);
    var sick = status==='infected';
    var features = face(color==='kidney'?29:32,color==='brain'?33:29,sick?'ill':color==='brain'?'smart':color==='kidney'?'wink':'happy');
    if(color==='lung') features=eye(18,36)+eye(46,36)+(sick?'<path d="M13 45q5-6 10 0M41 45q5-6 10 0"/>':'<path d="M13 43q5 7 10 0M41 43q5 7 10 0"/>');
    return mascot(portrait[color]+features);
  }
  function trickster(){
    var spikes='';
    for(var i=0;i<8;i++) spikes+='<g transform="rotate('+i*45+' 32 32)"><path d="M32 12V6"/><circle cx="32" cy="5" r="3.5" fill="currentColor"/></g>';
    return mascot(spikes+'<circle cx="32" cy="32" r="22" fill="currentColor"/><path stroke="white" opacity=".6" d="M20 20l5-3"/>'+face(32,32,'sly'));
  }
  function guardian(){
    return mascot('<path fill="#ffc756" d="M15 25L3 54l29-7 29 7-12-29Z"/><path fill="currentColor" d="M32 5L55 13V32Q54 47 32 59Q10 47 9 32V13Z"/><path stroke="white" stroke-width="5" d="M32 12v10m-5-5h10"/><path fill="#142342" d="M12 25l20 4 20-4-3 11-17 4-17-4Z"/><path stroke="white" stroke-width="4" d="M20 31l6 2m18-2-6 2"/><path d="M27 44q5 5 10 0"/>');
  }

  var VIRUS_INNER = '<circle cx="12" cy="12" r="5.6" fill="currentColor"/>' +
    ['19,12,22.3,12','16.9,16.9,19.3,19.3','12,19,12,22.3','7.1,16.9,4.7,19.3','5,12,1.7,12','7.1,7.1,4.7,4.7','12,5,12,1.7','16.9,7.1,19.3,4.7']
      .map(function(s){ var p=s.split(','); return '<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+p[2]+'" y2="'+p[3]+'" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="'+p[2]+'" cy="'+p[3]+'" r="1.3" fill="currentColor"/>'; }).join('');
  function virusIcon(){ return svgWrap(VIRUS_INNER); }
  function medicineIcon(){
    return svgWrap('<circle cx="12" cy="12" r="8.6" stroke="currentColor" stroke-width="2" fill="none"/><line x1="12" y1="7.2" x2="12" y2="16.8" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><line x1="7.2" y1="12" x2="16.8" y2="12" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>');
  }
  var TREATMENT_ICONS = {
    epidemia: svgWrap('<circle cx="12" cy="12" r="3.2" fill="currentColor"/><circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="1.7" stroke-dasharray="2.6 2.4" fill="none"/><circle cx="12" cy="12" r="10.2" stroke="currentColor" stroke-width="1.4" stroke-dasharray="1.6 3" fill="none"/>'),
    amputacion: svgWrap('<circle cx="6.4" cy="17.6" r="2.7" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="17.6" cy="17.6" r="2.7" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M8.2 15.6L17.4 3.6M15.8 15.6L6.6 3.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'),
    adrenalina: svgWrap('<path d="M13.4 2.8L5.6 13.2h5.2l-1.2 8 8-10.8h-5.4z" fill="currentColor"/>'),
    anestesia: svgWrap('<path d="M15.6 3.6a8.6 8.6 0 1 0 4.8 13.6A7.4 7.4 0 0 1 15.6 3.6z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" fill="none"/><path d="M13.6 8.4h3.4l-3.4 3.8h3.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'),
    campana: svgWrap('<path d="M12 3.4l7 2.6v5c0 4.4-2.9 7.9-7 9.2-4.1-1.3-7-4.800-7-9.200V6z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" fill="none"/><path d="M12 8.4v6.2M8.900 11.500h6.200" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    barrera: svgWrap('<path d="M12 3.2l7.2 2.7v5.3c0 4.5-3 8.1-7.2 9.4-4.2-1.3-7.2-4.9-7.2-9.4V5.9z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-dasharray="3 2.2" fill="none"/><circle cx="12" cy="11.6" r="2.8" fill="currentColor"/>'),
    inmuno: svgWrap('<g transform="rotate(-45 12 12)"><rect x="7.2" y="9.4" width="9" height="5.2" rx="1.3" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M16.2 12h5M7.2 12H3.6M3.6 9.6v4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10 12h3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></g>'),
    regen: svgWrap('<path d="M12 21v-9" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 12.2c0-4.4 3-7 7.4-7 0 4.4-3 7-7.4 7z" fill="currentColor"/><path d="M12 15c0-3.2-2.2-5-5.8-5 0 3.4 2.2 5 5.8 5z" fill="currentColor"/>')
  };
  var DECK_ICON = svgWrap('<path d="M7 4h7l4 4v12H7z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/><path d="M14 4v4h4" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"/><path d="M9.5 13a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.8-1.1 1.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/><circle cx="12" cy="19.1" r=".9" fill="currentColor"/>');

  /* ================= DECK ================= */
  function shuffle(arr, rng){
    rng = rng || Math.random;
    for(var i=arr.length-1;i>0;i--){ var j=Math.floor(rng()*(i+1)); var t=arr[i]; arr[i]=arr[j]; arr[j]=t; }
    return arr;
  }
  /* El reto diario usa su propio generador para que la misma secuencia de jugadas
     produzca la misma partida. Los efectos visuales y el sonido no consumen esta semilla. */
  function gameRandom(){
    if(!state || typeof state.randomSeed!=='number') return Math.random();
    var a = state.randomSeed = (state.randomSeed + 0x6D2B79F5)|0;
    var t = Math.imul(a^a>>>15, 1|a);
    t = t^t+Math.imul(t^t>>>7, 61|t);
    return ((t^t>>>14)>>>0)/4294967296;
  }
  function buildDeck(rng){
    var deck=[]; var id=0;
    COLORS.forEach(function(c){
      for(var i=0;i<6;i++) deck.push({id:id++, type:'organ', color:c});
      for(var i=0;i<3;i++) deck.push({id:id++, type:'virus', color:c});
      for(var i=0;i<4;i++) deck.push({id:id++, type:'medicine', color:c});
    });
    for(var w=0;w<2;w++){ deck.push({id:id++, type:'organ', color:'wild'}); deck.push({id:id++, type:'virus', color:'wild'}); }
    [['epidemia',2],['amputacion',2],['adrenalina',3],['anestesia',2],['campana',2],['barrera',2],['inmuno',2],['regen',2]].forEach(function(pair){
      for(var i=0;i<pair[1];i++) deck.push({id:id++, type:'treatment', kind:pair[0]});
    });
    return shuffle(deck, rng);
  }

  /* ================= GLOBAL STATE ================= */
  var state = null;
  var GAME_MODE = 'local';   // 'local' | 'online'
  var MY_ID = 'human';
  var MY_NAME = T('you');
  var winShown = false;

  function newPlayer(id, name, isBot){
    var board={}; COLORS.forEach(function(c){ board[c]=null; });
    return {id:id, name:name, isBot:!!isBot, hand:[], board:board, wasInfected:false};
  }
  function me(){ return state.players.find(function(p){ return p.id===MY_ID; }); }
  function currentPlayer(){ return state.players[state.turn]; }
  /* mientras haya víctimas de un Guante de Látex descartando su mano (solo online), nadie juega */
  function glovePending(){ return !!state && !!state.gloveFor && state.gloveFor.length>0; }
  function isHumanTurn(){
    if(!state || state.over || glovePending() || currentPlayer().id!==MY_ID) return false;
    if(GAME_MODE==='online'){
      if(state.onlineProtocol===2 && !presenceCanPlay()) return false;
      var p=me(), expected=state.handCounts && state.handCounts[MY_ID];
      if(onlinePending || !onlineRoomFresh || !myHandReady || !p || !p.hand || (typeof expected==='number' && p.hand.length!==expected)) return false;
    }
    return true;
  }
  function opponentsOf(p){ return state.players.filter(function(o){ return o.id!==p.id; }); }

  /* Barrera: el órgano protegido no puede ser infectado, robado ni cambiado hasta el próximo turno de su dueño.
     Se guarda como el turnCount en que caduca (el turnCount sube con cada turno, también online). */
  function barrierActive(s){ return !!(s && s.barrier && s.barrier>state.turnCount); }
  /* Ronda de preparación: durante la primera ronda de turnos nadie puede atacar (así quien empieza no es el único con cuerpo que atacar). */
  function graceRound(){ return !TUTORIAL && !!state && (state.turnCount||0) < state.players.length*HARD.grace; }
  function hasBarrier(p){ return COLORS.some(function(c){ return barrierActive(p.board[c]); }); }
  /* Doctores: cada asiento tiene un poder pasivo (el asiento 5 repite el 1.º).
     Las reglas de poder se fijan al crear una partida. Guardados anteriores, aventura,
     reto diario y salas antiguas conservan la versión original; B-XXXX usa el nuevo equilibrio. */
  var POWERS = 4, POWER_RULES_V2 = 2, BALANCED_POWER_CDS = [5,5,1,1];
  function usesBalancedPowers(){
    return !!state && (GAME_MODE==='local' || (GAME_MODE==='online' && state.onlineProtocol===2)) && !TUTORIAL && !state.adv && state.powerRules===POWER_RULES_V2;
  }
  function powerCooldown(idx){return (usesBalancedPowers()?BALANCED_POWER_CDS:HARD.cds)[idx];}
  function powerDescription(idx){return T('power.'+idx+(usesBalancedPowers()?'.balanced':'.desc'));}

  function powerOf(p){ var i = state.players.indexOf(p); return i<0 ? 0 : i%POWERS; }
  function powerAvailable(actor, idx){
    return !TUTORIAL && !state.bonus && powerOf(actor)===idx && (actor.pwReady||0)<=(state.turnCount||0);
  }
  function powerStatus(actor){
    if(TUTORIAL)return T('power.disabled');
    var wait=Math.max(0,(actor.pwReady||0)-(state.turnCount||0));
    return wait?T('power.cooldown',{n:Math.ceil(wait/state.players.length)}):T('power.ready');
  }
  function powerDraw(actor, idx){
    if(!powerAvailable(actor,idx))return;
    actor.pwReady = (state.turnCount||0) + state.players.length*powerCooldown(idx);
    state.bonus = true; addLog('power', {a:actor.name, ai:actor.id, pw:idx});
  }

  function drawOne(player){
    if(state.deck.length===0){
      if(state.discard.length===0) return false;
      state.deck = shuffle(state.discard.splice(0), gameRandom);
      addLog('deckRecycled');
    }
    player.hand.push(state.deck.pop());
    return true;
  }
  /* Las CPU difíciles ven una carta más: roban una extra y se quedan con las 3 mejores. La mano nunca pasa de 3 cartas.
     Siempre en el nivel Difícil (look:1); el modo aventura, la torre y el reto diario fijan su propio look por nivel. */
  function extraLook(p){
    if(p.hand.length<HAND_SIZE || gameRandom()>=botParam(p,'look') || !drawOne(p)) return;
    if(balancedAI()){
      var scores=cardValues(p), worstCard=p.hand.reduce(function(a,b){return scores[a.id]<=scores[b.id]?a:b;});
      p.hand.splice(p.hand.indexOf(worstCard),1);state.discard.push(worstCard);return;
    }
    var base = evalFor(p), acts = legalActions(p), worst = null, worstV = 1e9;
    p.hand.forEach(function(card){
      var best = -1e9;
      acts.forEach(function(a){ if(a.card.id===card.id){ var v = simulate(p,a)-base + .68*preference(p,a); if(v>best) best = v; } });
      if(best<worstV-.001 || (Math.abs(best-worstV)<=.001 && gameRandom()<.5)){ worstV = best; worst = card; }
    });
    if(worst){ p.hand.splice(p.hand.indexOf(worst), 1); state.discard.push(worst); }
  }
  function drawToHand(player){
    var size = HAND_SIZE + advHandBonus(player);
    while(player.hand.length<size){ if(!drawOne(player)) break; }
    if(player.isBot && levelOf(player)==='hard') extraLook(player);
  }
  function removeFromHand(player, card){
    var idx = player.hand.findIndex(function(c){ return c.id===card.id; });
    if(idx>-1) player.hand.splice(idx,1);
  }
  /* El registro se guarda como datos ({k:clave, p:parámetros}) y cada jugador lo ve en SU idioma.
     Los parámetros: a = quien actúa, o = otro jugador, c = color del órgano (código), n = número. */
  function addLog(key, params){
    state.log.unshift({k:key, p:params||{}});
    if(state.log.length>40) state.log.length=40;
  }
  function logText(entry){
    if(typeof entry==='string') return entry;   /* mensajes de versiones anteriores */
    var p = {}; for(var k in (entry.p||{})) p[k] = entry.p[k];
    if(p.c) p.c = colorLabel(p.c);
    if(p.pw!==undefined) p.pw = T('power.'+p.pw+'.name');
    var key = 'log.'+entry.k;
    /* si el que actúa (o el afectado) eres tú, se usa la frase en segunda persona */
    if(p.ai && p.ai===MY_ID && hasT(key+'.you')) key += '.you';
    else if(p.oi && p.oi===MY_ID && hasT(key+'.toyou')) key += '.toyou';
    return T(key, p);
  }

  /* ================= RULE HELPERS ================= */
  function getValidTargets(actor, card){
    if(card.type==='organ'){
      return COLORS.filter(function(c){ return !actor.board[c] && (card.color==='wild' || card.color===c); })
        .map(function(c){ return {playerId:actor.id, slot:c}; });
    }
    if(card.type==='medicine'){
      return COLORS.filter(function(c){
        var s=actor.board[c];
        if(!s || s.status==='immune') return false;
        if(advRule('noProtect') && actor.id===MY_ID && s.status!=='infected') return false;   /* jefe: tus anticuerpos solo curan */
        return card.color==='wild' || s.color===card.color;
      }).map(function(c){ return {playerId:actor.id, slot:c}; });
    }
    if(card.type==='virus'){
      var out=[];
      if(graceRound()) return out;
      opponentsOf(actor).forEach(function(p){
        COLORS.forEach(function(c){
          var s=p.board[c];
          if(!s || s.status==='immune' || barrierActive(s)) return;
          if(card.color==='wild' || s.color===card.color) out.push({playerId:p.id, slot:c});
        });
      });
      return out;
    }
    return [];
  }
  /* Epidemia: en el color elegido, todos los órganos sanos de la mesa se infectan y los protegidos pierden la protección (inmunes y con barrera, no) */
  function epidemiaHits(color){
    return state.players.map(function(p){ return {p:p, s:p.board[color]}; }).filter(function(x){
      return x.s && x.s.status!=='immune' && x.s.status!=='infected' && !barrierActive(x.s);
    });
  }
  function boardStrength(p){
    var v=0; COLORS.forEach(function(c){ var s=p.board[c]; if(s){ v += s.status==='immune'?2:(s.status==='infected'?0:(s.status==='vaccinated'?1.5:1)); } });
    return v;
  }
  function getTreatmentOptions(actor, card){
    var opps = opponentsOf(actor);
    if(graceRound() && ['epidemia','anestesia','inmuno'].indexOf(card.kind)>-1) return [];
    if(card.kind==='adrenalina') return state.bonus ? [] : [{label:T('opt.adrenalina'), choice:{}}];
    if(card.kind==='anestesia') return opps.filter(function(o){ return !o.skip; }).map(function(o){ return {label:T('opt.anestesia',{n:o.name}), choice:{playerId:o.id}}; });
    if(card.kind==='campana'){
      return COLORS.some(function(c){ var s=actor.board[c]; return s && s.status==='healthy'; }) ? [{label:T('opt.campana'), choice:{}}] : [];
    }
    if(card.kind==='epidemia'){
      return COLORS.filter(function(c){ return epidemiaHits(c).some(function(x){ return x.p.id!==actor.id; }); })
        .map(function(c){ return {label:T('opt.epidemia',{c:colorLabel(c), n:epidemiaHits(c).length}), choice:{color:c}}; });
    }
    if(card.kind==='amputacion'){
      return COLORS.filter(function(c){ var s=actor.board[c]; return s && s.status==='infected'; })
        .map(function(c){ return {label:T('opt.amputacion',{c:colorLabel(c)}), choice:{color:c}}; });
    }
    if(card.kind==='barrera'){
      return COLORS.filter(function(c){ var s=actor.board[c]; return s && s.status!=='immune' && !barrierActive(s); })
        .map(function(c){ return {label:T('opt.barrera',{c:colorLabel(c), s:statusLabel(actor.board[c].status)}), choice:{color:c}}; });
    }
    if(card.kind==='inmuno'){
      var outI=[];
      opps.forEach(function(o){ COLORS.forEach(function(c){
        var s=o.board[c];
        if(s && (s.status==='immune' || s.status==='vaccinated') && !barrierActive(s)) outI.push({label:T('opt.inmuno',{c:colorLabel(c), s:statusLabel(s.status), n:o.name}), choice:{playerId:o.id, color:c}});
      }); });
      return outI;
    }
    if(card.kind==='regen'){
      var inDiscard = state.discard.filter(function(d){ return d.type==='organ'; });
      return COLORS.filter(function(c){
        return !actor.board[c] && inDiscard.some(function(d){ return d.color===c || d.color==='wild'; });
      }).map(function(c){ return {label:T('opt.regen',{c:colorLabel(c)}), choice:{color:c}}; });
    }
    return [];
  }
  function statusLabel(s){ return T('status.'+s); }

  /* ================= ACTIONS (mutate module `state`) ================= */
  function playCard(actor, card, target){
    statCount('cards', actor);
    removeFromHand(actor, card);
    if(card.type==='organ'){
      actor.board[target.slot] = {id: card.id, color: card.color==='wild'?target.slot:card.color, wild: card.color==='wild', status:'healthy'};
      if(state.adv) advOnPlace(actor, actor.board[target.slot]);
      addLog('organ', {a:actor.name, ai:actor.id, c:target.slot});
    } else if(card.type==='medicine'){
      var s1 = actor.board[target.slot];
      /* sano + medicina = vacunado; vacunado + segunda medicina = inmune */
      if(s1.status==='healthy' && advFirstImmune(actor)){ s1.status='immune'; addLog('immunize', {a:actor.name, ai:actor.id, c:target.slot}); statCount('immunes', actor); powerDraw(actor, 1); }
      else if(s1.status==='healthy'){ s1.status='vaccinated'; addLog('vaccinate', {a:actor.name, ai:actor.id, c:target.slot}); powerDraw(actor, 1); }
      else if(s1.status==='vaccinated'){ s1.status='immune'; addLog('immunize', {a:actor.name, ai:actor.id, c:target.slot}); statCount('immunes', actor); powerDraw(actor, 1); }
      else if(s1.status==='infected'){ s1.status = 'healthy'; statCount('heals', actor); if(HARD.p1heal) powerDraw(actor, 1); addLog('heal', {a:actor.name, ai:actor.id, c:target.slot}); powerDraw(actor, 0); advHealBonus(actor); }
    } else if(card.type==='virus'){
      var owner = state.players.find(function(p){ return p.id===target.playerId; });
      var s2 = owner.board[target.slot];
      if(s2.status==='healthy'){ s2.status='infected'; owner.wasInfected=true; addLog('infect', {a:actor.name, ai:actor.id, c:target.slot, o:owner.name, oi:owner.id}); statCount('infections', actor); if(owner.id===MY_ID) gameFlags.hit = true; if(HARD.p2infect) powerDraw(actor, 2); }
      else if(s2.status==='vaccinated'){ s2.status='healthy'; addLog('unvaccinate', {a:actor.name, ai:actor.id, c:target.slot, o:owner.name, oi:owner.id}); powerDraw(actor, 2); }
      else if(s2.status==='infected'){
        owner.wasInfected=true;
        var rv = advRevive(owner, s2);
        if(rv){ addLog(rv, {a:actor.name, ai:actor.id, c:target.slot, o:owner.name, oi:owner.id}); }
        else {
        owner.board[target.slot]=null;
        /* el órgano destruido vuelve al descarte para que el mazo no se agote */
        if(s2.id!=null) state.discard.push({id:s2.id, type:'organ', color:s2.wild?'wild':s2.color});
        addLog('destroy', {a:actor.name, ai:actor.id, c:target.slot, o:owner.name, oi:owner.id}); statCount('destroys', actor); if(owner.id===MY_ID) gameFlags.hit = true;
        powerDraw(actor, 2); } }
    }
    /* un órgano jugado se queda en el tablero; solo vuelve al descarte si lo destruyen (más arriba) */
    if(card.type!=='organ') state.discard.push(card);
  }
  function playTreatment(actor, card, choice){
    statCount('cards', actor);
    removeFromHand(actor, card);
    state.discard.push(card);
    if(card.kind==='epidemia'){
      /* en el color elegido, los órganos sanos de toda la mesa se infectan y los protegidos pierden la protección */
      epidemiaHits(choice.color).forEach(function(x){
        if(x.s.status==='healthy') x.p.wasInfected=true;
        x.s.status = x.s.status==='vaccinated' ? 'healthy' : 'infected';
      });
      addLog('epidemic', {a:actor.name, ai:actor.id, c:choice.color});
      powerDraw(actor, 3);
    } else if(card.kind==='amputacion'){
      /* sacrificas un órgano infectado (va al descarte) y vuelves a jugar */
      var lost = actor.board[choice.color];
      actor.board[choice.color] = null;
      if(lost && lost.id!=null) state.discard.push({id:lost.id, type:'organ', color:lost.wild ? 'wild' : lost.color});
      addLog('amputate', {a:actor.name, ai:actor.id, c:choice.color});
      if(!state.bonus) state.bonus = true;
      powerDraw(actor, 3);
    } else if(card.kind==='adrenalina'){
      if(!state.bonus) state.bonus = true;
      addLog('adrenaline', {a:actor.name, ai:actor.id});
    } else if(card.kind==='anestesia'){
      var sleeper = state.players.find(function(p){ return p.id===choice.playerId; });
      sleeper.skip = true;
      addLog('anesthesia', {a:actor.name, ai:actor.id, o:sleeper.name, oi:sleeper.id});
      powerDraw(actor, 3);
    } else if(card.kind==='campana'){
      var vaccinated = 0;
      COLORS.forEach(function(c){ var s = actor.board[c]; if(s && s.status==='healthy'){ s.status = 'vaccinated'; vaccinated++; } });
      addLog('campaign', {a:actor.name, ai:actor.id, n:vaccinated});
      powerDraw(actor, 3);    } else if(card.kind==='barrera'){
      actor.board[choice.color].barrier = state.turnCount + state.players.length;
      addLog('barrier', {a:actor.name, ai:actor.id, c:choice.color}); statCount('barriers', actor);
    } else if(card.kind==='inmuno'){
      var opp4 = state.players.find(function(p){ return p.id===choice.playerId; });
      var s4 = opp4.board[choice.color];
      s4.status = s4.status==='immune' ? 'vaccinated' : 'healthy';
      addLog('weaken', {a:actor.name, ai:actor.id, c:choice.color, o:opp4.name, oi:opp4.id});
      if(usesBalancedPowers()) powerDraw(actor,3);
    } else if(card.kind==='regen'){
      /* el órgano vuelve del descarte: primero uno de su color, si no un comodín */
      var di = state.discard.findIndex(function(d){ return d.type==='organ' && d.color===choice.color; });
      if(di<0) di = state.discard.findIndex(function(d){ return d.type==='organ' && d.color==='wild'; });
      if(di>-1){
        var back = state.discard.splice(di,1)[0];
        actor.board[choice.color] = {id: back.id, color: choice.color, wild: back.color==='wild', status:'healthy'};
        addLog('regen', {a:actor.name, ai:actor.id, c:choice.color});
        if(usesBalancedPowers()) powerDraw(actor,3);

      }
    }
  }
  function discardAndRedraw(player, cardIds){
    var n=0;
    cardIds.forEach(function(id){
      var idx = player.hand.findIndex(function(c){ return c.id===id; });
      if(idx>-1){ state.discard.push(player.hand[idx]); player.hand.splice(idx,1); n++; }
    });
    for(var i=0;i<n;i++) drawOne(player);
    if(n) addLog('discard', {a:player.name, ai:player.id, n:n});
  }
  function immuneFinalEnabled(){return !!(state&&state.adv&&state.adv.mode==='event'&&state.adv.goal==='immune3');}
  function immuneFinalReady(p){return COLORS.filter(function(c){return p.board[c]&&p.board[c].status==='immune';}).length>=3;}
  function checkWin(p){
    return COLORS.every(function(c){return p.board[c]&&p.board[c].status!=='infected';}) || (immuneFinalEnabled()&&immuneFinalReady(p));
  }
  function checkAnyWin(){
    for(var i=0;i<state.players.length;i++){ if(checkWin(state.players[i])) return state.players[i]; }
    return null;
  }

  /* ================= LOCAL MODE TURN FLOW ================= */
  /* ---- Tutorial de la primera partida ----
     Una partida local guionizada contra un rival que solo hace lo que toca: se coloca un órgano, se cura
     una infección y se infecta un órgano rival. La guía (#coach) y las marcas (.tut-hl) se calculan a partir
     del estado, así que no hay que llevar la cuenta de los pasos. */
  var TUTORIAL = false, TUT = {started:false, finished:false};
  function tutDone(){ try{ return localStorage.getItem('anticuerpos_tut')==='1'; }catch(e){ return false; } }
  function startTutorial(){
    if(onlineJoining){toast(T('online.joining'));return false;}
    TUTORIAL = true; TUT = {started:false, finished:false};
    GAME_MODE = 'local'; MY_ID = 'human'; winShown = false; powerToastShown = true; lastLogShown = null; seenCardIds = {}; discardMode = false; discardMarks = [];
    botTimer = null; prevSlots = null; prevCounts = null;
    var human = newPlayer('human', T('you'), false), bot = newPlayer('bot0', botNames()[0], true);
    var id = 9000, mk = function(o){ o.id = id++; return o; };
    human.hand = [mk({type:'organ', color:'heart'}), mk({type:'medicine', color:'heart'}), mk({type:'virus', color:'brain'})];
    bot.board.brain = {id:id++, color:'brain', wild:false, status:'healthy'};
    bot.hand = [mk({type:'virus', color:'heart'})];
    var deck = []; for(var i=0;i<12;i++) deck.push(mk({type:'organ', color:'kidney'}));
    deck.push(mk({type:'organ', color:'lung'}));   /* lo que roba el jugador al empezar su 2.º turno */
    state = { players:[human, bot], deck:deck, discard:[], turn:0, turnCount:0, log:[], over:false, winnerId:null };
    addLog('start');
    showScreen('game');
    beginTurn();
  }
  function tutStep(){
    var h = state.players[0], b = state.players[1];
    if(!TUT.started) return 'intro';
    if(TUT.finished || (b.board.brain && b.board.brain.status==='infected')) return 'done';
    if(!isHumanTurn()) return 'wait';
    var sel = selection.cardId!==null;
    if(!h.board.heart) return sel ? 'place2' : 'place1';
    if(h.board.heart.status==='infected') return sel ? 'heal2' : 'heal1';
    return sel ? 'attack2' : 'attack1';
  }
  /* qué carta y qué hueco admite cada paso */
  function tutCardOk(card){
    var s = tutStep();
    if(s==='place1' || s==='place2') return card.type==='organ' && card.color==='heart';
    if(s==='heal1' || s==='heal2') return card.type==='medicine' && card.color==='heart';
    if(s==='attack1' || s==='attack2') return card.type==='virus' && card.color==='brain';
    return false;
  }
  function tutSlotOk(ownerId, slot){
    var s = tutStep();
    if(s==='place2' || s==='heal2') return ownerId===MY_ID && slot==='heart';
    if(s==='attack2') return ownerId!==MY_ID && slot==='brain';
    return false;
  }
  function tutorialSync(){
    var coach = document.getElementById('coach');
    if(!TUTORIAL || !state){ if(coach) coach.hidden = true; return; }
    var step = tutStep();
    if(step==='done' && !TUT.finished){ TUT.finished = true; try{ localStorage.setItem('anticuerpos_tut','1'); }catch(e){} }
    Array.prototype.forEach.call(document.querySelectorAll('.tut-hl'), function(e){ e.classList.remove('tut-hl'); });
    if(step==='done'){
      /* el final es una ventana aparte: así el tablero no se encoge */
      coach.hidden = true;
      if(!TUT.modal){ TUT.modal = true; showTutorialEnd(); }
      return;
    }
    var body = '<div class="coach-text">'+T('tut.'+step)+'</div>';
    if(step==='intro') body += '<div class="coach-actions"><button class="coach-btn primary" data-tut="start">'+T('tut.start')+'</button></div>';
    coach.innerHTML = body; coach.hidden = false;
    /* marcas de lo que hay que tocar */
    var target = null;
    if(step==='place1' || step==='heal1' || step==='attack1'){
      var c = me().hand.find(tutCardOk); if(c) target = document.querySelector('#hand .card[data-card-id="'+c.id+'"]');
    } else if(step==='place2' || step==='heal2'){
      target = document.querySelector('#myBoard .slot[data-slot="heart"]');
    } else if(step==='attack2'){
      target = document.querySelector('#opponents .slot[data-slot="brain"]');
    }
    if(target) target.classList.add('tut-hl');
  }
  function tutAction(act){
    if(act==='start'){ TUT.started = true; render(); }
    else if(act==='play'){ TUTORIAL = false; clearTimeout(botTimer); if(!startGameLocal(1)){ state=null; goToSetup(); } }
    else if(act==='exit'){ TUTORIAL = false; clearTimeout(botTimer); state = null; goToSetup(); }
  }
  document.getElementById('coach').addEventListener('click', function(e){
    var b = e.target.closest('button[data-tut]'); if(b) tutAction(b.getAttribute('data-tut'));
  });
  function showTutorialEnd(){
    var root = document.getElementById('overlayRoot');
    var tEl = document.getElementById('toastEl'); if(tEl) tEl.classList.remove('show');
    var fresh = checkAchievements({});
    var achHTML = fresh.length ? '<div class="ach-new">'+fresh.map(function(id){ return '<span>★ '+T('ach.'+id+'.name')+'</span>'; }).join('')+'</div>' : '';
    root.innerHTML = '<div class="overlay"><div class="modal tut-modal">'+
      '<h3>'+T('tut.doneTitle')+'</h3><p>'+T('tut.done')+'</p>'+achHTML+
      '<button data-tut="play">'+T('tut.play')+'</button>'+
      '<button class="modal-sound" data-tut="exit">'+T('tut.exit')+'</button>'+
      '</div></div>';
    Array.prototype.forEach.call(root.querySelectorAll('[data-tut]'), function(b){
      b.addEventListener('click', function(){ root.innerHTML = ''; tutAction(b.getAttribute('data-tut')); });
    });
  }
  /* el rival del tutorial: infecta el corazón cuando está sano y, si no, pasa */
  function tutorialBotTurn(bot){
    var h = state.players[0];
    if(bot.hand.length && h.board.heart && h.board.heart.status==='healthy'){
      var card = bot.hand[0];
      playCard(bot, card, {playerId:h.id, slot:'heart'});
    } else {
      addLog('pass', {a:bot.name, ai:bot.id});
    }
    render();
    advanceTurn();
  }

  /* Recuperación táctica: un intercambio público por jugador y partida.
     Solo las tres últimas cartas físicas del descarte, sin tratamientos.
     No roba, no crea cartas, no activa poderes y ocupa el turno completo.
     Reglas locales nuevas; no se incorpora al motor compartido o al online. */
  function recoveryEnabled(){
    return GAME_MODE==='local'&&!TUTORIAL&&state&&!state.adv&&state.recoveryRules===1&&Array.isArray(state.recoveryUsed);
  }
  function recoverableCards(actor){
    if(!recoveryEnabled()||state.over||state.bonus||!actor||currentPlayer()!==actor||
      !actor.hand.length||state.recoveryUsed.indexOf(actor.id)!==-1)return [];
    return state.discard.slice(-3).reverse().filter(function(c){return ['organ','medicine','virus'].indexOf(c.type)!==-1;});
  }
  function applyRecovery(actor,takeId,giveId){
    if(takeId===giveId||!recoverableCards(actor).some(function(c){return c.id===takeId;}))return false;
    var handIndex=actor.hand.findIndex(function(c){return c.id===giveId;});
    var discardIndex=state.discard.findIndex(function(c){return c.id===takeId;});
    if(handIndex<0||discardIndex<0)return false;
    var incoming=state.discard.splice(discardIndex,1)[0],outgoing=actor.hand[handIndex];
    actor.hand[handIndex]=incoming;
    state.discard.push(outgoing);
    state.recoveryUsed.push(actor.id);
    var key=incoming.color==='wild'?'wild.'+incoming.type:incoming.type;
    var params={a:actor.name,ai:actor.id};
    if(incoming.color!=='wild')params.c=incoming.color;
    addLog('recover.'+key,params);
    return true;
  }
  /* Las CPU valoran lo mismo que el jugador puede ver: su mano, el tablero
     y las cartas públicas. Si ya prefieren una jugada, no la sacrifican. */
  function recoveryValue(actor,card){
    if(card.type==='treatment')return futureCardValue(actor,card);
    var targets=getValidTargets(actor,card);
    var value=futureCardValue(actor,card);
    targets.forEach(function(t){
      var owner=state.players.find(function(p){return p.id===t.playerId;}),organ=owner.board[t.slot],score=0;
      if(card.type==='organ')score=readyCount(actor)===3?7:4;
      else if(card.type==='medicine')score=organ.status==='infected'?(readyCount(actor)===3?7:4.5):organ.status==='vaccinated'?2.4:1.6;
      else if(card.type==='virus')score=organ.status==='healthy'?(readyCount(owner)===3?3.5:2):organ.status==='infected'?1.5:.7;
      value=Math.max(value,score);
    });
    return value;
  }
  function planBotRecovery(actor,action){
    if(!action||action.type!=='discard')return null;
    var options=recoverableCards(actor),give=null,giveValue=Infinity,take=null,takeValue=-Infinity;
    if(!options.length)return null;
    if(doctorPersonalityEnabled()){
      var best=null,bestGain=-Infinity;
      actor.hand.filter(function(c){return action.cardIds.indexOf(c.id)!==-1;}).forEach(function(out){
        options.forEach(function(incoming){
          var v=recoveryValue(actor,incoming),lost=recoveryValue(actor,out);
          if(v<3.5||v-lost<2)return;
          var style=doctorKeepScore(actor,incoming,[])-futureCardValue(actor,incoming);
          var lostStyle=doctorKeepScore(actor,out,[])-futureCardValue(actor,out);
          var gain=v-lost+.65*(style-lostStyle);
          if(gain>bestGain){bestGain=gain;best={takeId:incoming.id,giveId:out.id};}
        });
      });
      return best;
    }
    actor.hand.forEach(function(c){
      if(action.cardIds.indexOf(c.id)===-1)return;
      var v=recoveryValue(actor,c);
      if(v<giveValue){give=c;giveValue=v;}
    });
    options.forEach(function(c){
      var v=recoveryValue(actor,c);
      if(v>takeValue){take=c;takeValue=v;}
    });
    // Retener una carta potencialmente útil no justifica gastar el único intercambio.
    return give&&take&&takeValue>=3.5&&takeValue-giveValue>=2?{takeId:take.id,giveId:give.id}:null;
  }

  /* Personalidad local v1. El motor y el reparto se mantienen intactos.
     Se añade una preferencia situacional únicamente entre jugadas razonables.
     El historial consultado es público; nunca se lee la mano de otro jugador. */
  function doctorPersonalityEnabled(){
    return GAME_MODE==='local'&&!TUTORIAL&&state&&!state.adv&&[1,2].includes(state.doctorRules);
  }
  function recentAttack(bot,target,color){
    return state.log.slice(0,12).some(function(m){
      return m&&m.p&&m.p.oi===bot.id&&(!target||m.p.ai===target.id)&&(!color||m.p.c===color)&&
        ['infect','destroy','unvaccinate','weaken'].indexOf(m.k)!==-1;
    });
  }
  function ownMatchingCard(bot,type,color,exceptId){
    return bot.hand.some(function(c){return c.id!==exceptId&&c.type===type&&(c.color===color||c.color==='wild');});
  }
  function doctorStyleScore(bot,act){
    var id=profileId(bot),c=act.card,t=act.target,slot=t.slot||t.color;
    var target=state.players.find(function(p){return p.id===t.playerId;});
    var own=bot.board[slot],other=target&&target.board[slot];
    var progress=c.type==='organ'||c.kind==='regen'||(c.type==='medicine'&&own&&own.status==='infected');
    var threat=target&&target!==bot&&readyCount(target)>=3;
    if(id===0){
      if(c.type==='virus'&&other){
        return 2+(other.status==='infected'?1.3:other.status==='healthy'?.6:0)+(threat?1:0)+(recentAttack(bot,target)?1.2:0);
      }
      if(c.kind==='epidemia')return epidemiaHits(slot).filter(function(h){return h.p!==bot&&h.s.status==='healthy';}).length>1?2:0;
      return progress&&readyCount(bot)<2?1.1:0;
    }
    if(id===1){
      if(c.type==='medicine'&&own)return (own.status==='infected'?3.4:own.status==='vaccinated'?2.9:2.1)+(recentAttack(bot,null,slot)?.8:0);
      if(c.kind==='campana')return Math.min(3.2,COLORS.filter(function(k){return bot.board[k]&&bot.board[k].status==='healthy';}).length*1.35);
      if(c.kind==='barrera'&&own)return 1.6+(recentAttack(bot,null,slot)?1.2:0);
      return progress?1:0;
    }
    if(id===2){
      if(progress)return 3.1+(ownMatchingCard(bot,'medicine',slot,c.id)&&c.type!=='medicine'?.55:0);
      if(c.kind==='amputacion'&&ownMatchingCard(bot,'organ',slot,c.id))return 2.4;
      return 0;
    }
    if(c.kind==='anestesia'&&target)return 2.1+(threat?1.2:0);
    if(c.kind==='epidemia'){
      var hits=epidemiaHits(slot),safe=!hits.some(function(h){return h.p===bot&&h.s.status==='healthy';});
      return safe?Math.min(3.4,1+1.1*hits.filter(function(h){return h.p!==bot&&h.s.status==='healthy';}).length):0;
    }
    if(c.kind==='inmuno'&&other&&ownMatchingCard(bot,'virus',slot,c.id))return 3.2;
    if(c.kind==='amputacion'&&ownMatchingCard(bot,'organ',slot,c.id))return 3;
    if(c.kind==='adrenalina')return legalActions(bot).some(function(a){return a.card.id!==c.id;})?2.3:0;
    if(c.kind==='regen')return 2.4;
    return 0;
  }
  /* No cambiar una defensa real frente a un rival en 3/4 por una jugada
     que no detenga a ese rival (infectar un vacunado no reduce su cuenta). */
  function doctorStops(bot,act){
    var c=act.card,t=act.target;
    if(c.kind==='epidemia')return epidemiaHits(t.color).filter(function(h){return h.p!==bot&&h.s.status==='healthy'&&readyCount(h.p)===3;}).map(function(h){return h.p.id;});
    var target=state.players.find(function(p){return p.id===t.playerId;});
    if(!target||target===bot||readyCount(target)!==3)return [];
    if(c.kind==='anestesia'||(c.type==='virus'&&target.board[t.slot]&&target.board[t.slot].status==='healthy'))return [target.id];
    return [];
  }
  /* Los especialistas conservan cartas distintas al descartar, manteniendo
     exactamente el número de cartas que decidió la IA del nivel. */
  function doctorKeepScore(bot,card,acts){
    var id=profileId(bot),score=futureCardValue(bot,card),own=bot.board[card.color];
    acts.filter(function(a){return a.card.id===card.id;}).forEach(function(a){score=Math.max(score,Math.min(100,tacticalScore(bot,a)));});
    if(id===0&&card.type==='virus'){
      if(card.color==='wild'||opponentsOf(bot).some(function(p){var o=p.board[card.color];return !o||o.status!=='immune';}))score+=1.35;
    }else if(id===1){
      if(card.type==='medicine'&&(!own||own.status!=='immune'))score+=own?1.55:.85;
      if(card.kind==='campana'||card.kind==='barrera')score+=.8;
    }else if(id===2){
      if(card.type==='organ'&&(card.color==='wild'||!own))score+=1.65;
      if(card.kind==='regen'&&getTreatmentOptions(bot,card).length)score+=1.3;
      if(card.type==='medicine'&&own&&own.status==='infected')score+=1.2;
    }else if(id===3&&card.type==='treatment'){
      score+=.7;
      if(card.kind==='inmuno'&&bot.hand.some(function(c){return c.type==='virus';}))score+=.65;
      if(card.kind==='amputacion'&&bot.hand.some(function(c){return c.type==='organ';}))score+=.65;
    }
    return score;
  }
  function doctorDiscard(bot,base){
    if(levelOf(bot)==='easy'||!base.cardIds.length||base.cardIds.length>=bot.hand.length)return base;
    var acts=legalActions(bot);
    var ranked=bot.hand.map(function(c,i){return {id:c.id,value:doctorKeepScore(bot,c,acts),prior:base.cardIds.indexOf(c.id)!==-1?0:1,order:i};});
    ranked.sort(function(a,b){return a.value-b.value||a.prior-b.prior||a.order-b.order;});
    return {type:'discard',cardIds:ranked.slice(0,base.cardIds.length).map(function(c){return c.id;})};
  }

  // El impulso favorece construir y curar, no da cartas ni cambia las reglas.
  function paceEnabled(){return doctorPersonalityEnabled()&&state.doctorRules===2;}
  function paceScore(bot,act){
    if(!paceEnabled()||levelOf(bot)!=='normal'||state.players.length===3)return 0;
    var c=act.card,t=act.target,own=readyCount(bot),rivals=opponentsOf(bot);
    var lead=rivals.reduce(function(n,p){return Math.max(n,readyCount(p));},0);
    var late=state.turnCount>=state.players.length*8;
    if(doctorProgress(bot,act))return 2.4+(own<lead?1.4:0)+(late?4.0:0);
    if(c.type==='virus'){
      var target=rivals.find(function(p){return p.id===t.playerId;});
      if(target&&readyCount(target)<3)return -4.0-(readyCount(target)<lead?3.0:0);
    }
    return 0;
  }
  function doctorProgress(bot,act){
    var c=act.card,slot=act.target.slot||act.target.color;
    return c.type==='organ'||c.kind==='regen'||(c.type==='medicine'&&bot.board[slot]&&bot.board[slot].status==='infected');
  }
  function localDoctorChoice(bot){
    var base=decideBotAction(bot);
    if(!doctorPersonalityEnabled()||!base)return base;
    if(base.type==='discard')return doctorDiscard(bot,base);
    if(base.type!=='play')return base;
    var level=levelOf(bot),hard=level==='hard',easy=level==='easy',acts=legalActions(bot);
    if(acts.length<2||tacticalScore(bot,base)>=100)return base;
    // No corregir las decisiones aleatorias de Fácil para convertirlas en victorias seguras.
    if(!easy){
      var victory=acts.find(function(a){return tacticalScore(bot,a)>=100;});
      if(victory)return victory;
    }
    var baseStyle=doctorStyleScore(bot,base),stops=doctorStops(bot,base);
    var shouldGrow=doctorProgress(bot,base);
    var candidates=acts.filter(function(a){
      if(tacticalScore(bot,a)>=100||doctorStyleScore(bot,a)<=baseStyle+.01)return false;
      var protects=doctorStops(bot,a);
      if(shouldGrow&&!doctorProgress(bot,a)&&!protects.length)return false;
      return stops.every(function(id){return protects.indexOf(id)!==-1;});
    });
    if(!candidates.length)return base;
    var old=riskCtx,boardBase=0;
    try{
      if(hard){riskCtx=riskMap(bot);boardBase=evalFor(bot);}
      function quality(a){return hard?balancedActionScore(bot,a,boardBase):tacticalScore(bot,a)+.35*preference(bot,a)+paceScore(bot,a);}
      var floor=quality(base),weight=hard?1:easy?.45:1.15,margin=hard?1.4:easy?1.2:1.9;
      if(!Number.isFinite(floor)||floor<-1000)return base;
      var best=base,bestScore=floor+weight*baseStyle;
      candidates.forEach(function(a){
        var q=quality(a);
        if(tacticalScore(bot,a)<=0&&!hard)return;
        if(q<floor-margin)return;
        var score=q+weight*doctorStyleScore(bot,a);
        if(score>bestScore+.01){best=a;bestScore=score;}
      });
      return best;
    }finally{riskCtx=old;}
  }

  /* Repetir una partida normal conserva la mesa, no las cartas ni el progreso. */
  function localRematchOptions(match, mode, tutorial){
    if(mode!=='local'||tutorial||!match||!match.over||match.adv||!Array.isArray(match.players)||
      match.players.length<2||match.players.length>5||!['easy','normal','hard'].includes(match.difficulty)) return null;
    var roster=[];
    match.players.filter(function(p){return p.isBot;}).forEach(function(p){
      var id=p.persona;
      if(!Number.isInteger(id)||id<0||id>3||roster.indexOf(id)!==-1) id=[0,1,2,3].find(function(i){return roster.indexOf(i)===-1;});
      roster.push(id);
    });
    if(roster.length!==match.players.length-1) return null;
    var opening=match.openingTurn;
    return {roster:roster,difficulty:match.difficulty,quick:match.quick===true,
      openingTurn:Number.isInteger(opening)&&opening>=0&&opening<match.players.length?(opening+1)%match.players.length:null};
  }
  function startGameLocal(numBots, replay){
    if(onlineJoining){toast(T('online.joining'));return false;}
    if(!replaceLocalSave()) return false;
    advRun=null;
    TUTORIAL = false;
    GAME_MODE = 'local'; MY_ID = 'human';
    clearTimeout(botTimer); botTimer=null;
    resetGameUi();
    sceneSession++;
    var oldReaction=document.querySelector('#screenGame .reaction');
    if(oldReaction) oldReaction.remove();
    fxLayer.innerHTML='';
    lastTurnSound=null;
    var players = [newPlayer('human',T('you'),false)];
    var roster=replay?replay.roster.slice():shuffle([0,1,2,3]);
    if(!replay&&firstDoctor>=0) roster.unshift(roster.splice(roster.indexOf(firstDoctor),1)[0]);
    for(var i=0;i<numBots;i++){
      var id=roster[i], cpu=newPlayer('bot'+i,botNames()[id],true);
      cpu.persona=id; cpu.avatar=id+1; players.push(cpu);
    }
    var opening=replay&&replay.openingTurn!==null?replay.openingTurn:Math.floor(Math.random()*players.length);
    state = { gameId:newLocalGameId(), powerRules:POWER_RULES_V2, recoveryRules:1, recoveryUsed:[], doctorRules:2, players: players, deck: buildDeck(), discard: [], turn:opening, openingTurn:opening, turnCount:0, log: [], over: false, winnerId:null, difficulty:replay?replay.difficulty:difficulty };
    if(replay&&replay.quick)state.quick=true;
    players.forEach(function(p){ drawToHand(p); });
    addLog('start');
    showScreen('game');
    beginTurn();
    return true;
  }
  /* siguiente jugador; quien está anestesiado pierde su turno (una sola vez) */
  function nextTurnIndex(){
    var n = state.players.length, i = (state.turn+1)%n, guard = 0;
    while(state.players[i].skip && guard++<n){
      state.players[i].skip = false;
      addLog('asleep', {a:state.players[i].name, ai:state.players[i].id});
      i = (i+1)%n;
    }
    return i;
  }
  function beginTurn(){
    var p = currentPlayer();
    if(!(TUTORIAL && p.isBot)) drawToHand(p);   /* en el tutorial el rival no roba: el guion es fijo */
    clearSelection();
    if(canSaveLocal()) persistLocalGame();
    render();
    scheduleLocalBot();
  }
  var botTimer = null;
  function scheduleLocalBot(){
    clearTimeout(botTimer); botTimer=null;
    if(GAME_MODE!=='local'||!state||state.over||document.hidden||document.getElementById('screenGame').hidden) return;
    var p=currentPlayer(), session=state, turn=state.turnCount;
    if(p.isBot) botTimer=setTimeout(function(){
      if(state!==session||state.over||state.turnCount!==turn) return;
      botTimer=null;
      if(!document.hidden) runBotTurn(p);
    },state.quick?400:reduceMotion&&!TUTORIAL&&!state.adv?500:850);
  }
  function advanceTurn(){
    if(state.adv) advTurnHooks();
    /* poder de doctor: el mismo jugador vuelve a jugar (turnCount sube para que robe y se reprogramen las CPU) */
    if(state.bonus){ state.bonus = false; }
    else state.turn = nextTurnIndex();
    state.turnCount = (state.turnCount||0)+1;
    beginTurn();
  }
  function finishHumanAction(){
    render();
    var w = checkAnyWin();
    if(w){ return showWin(w); }
    advanceTurn();
  }
  function runBotTurn(bot){
    if(TUTORIAL){ tutorialBotTurn(bot); return; }
    var action = localDoctorChoice(bot), recovery=planBotRecovery(bot,action);
    if(recovery&&applyRecovery(bot,recovery.takeId,recovery.giveId)){ /* el intercambio reemplaza la jugada */ }
    else if(action.type==='play'){
      if(action.card.type==='treatment') playTreatment(bot, action.card, action.target||{});
      else playCard(bot, action.card, action.target);
    } else if(action.type==='discard'){
      discardAndRedraw(bot, action.cardIds);
    }
    render();
    var w = checkAnyWin();
    if(w) return showWin(w);
    advanceTurn();
  }

  /* ================= BOT AI (shared local + online) ================= */
  function botParam(bot, k){ return (bot && bot.ai && bot.ai[k]!==undefined) ? bot.ai[k] : HARD[k]; }
  function levelOf(bot){ return bot.level || (state && state.difficulty) || 'normal'; }
  function decideBotAction(bot){
    var lvl = levelOf(bot);
    return lvl==='hard' ? decideHardBot(bot) : decideNormalBot(bot,lvl==='easy');
  }
  function pickRandom(list){ return list[Math.floor(gameRandom()*list.length)]; }
  function legalActions(bot){
    var acts = [];
    bot.hand.forEach(function(card){
      if(card.type==='treatment'){
        getTreatmentOptions(bot, card).forEach(function(o){ acts.push({type:'play', card:card, target:o.choice}); });
      } else {
        getValidTargets(bot, card).forEach(function(t){ acts.push({type:'play', card:card, target:t}); });
      }
    });
    return acts;
  }
  function randomDiscard(bot, max){
    var n = Math.max(1, Math.min(max, bot.hand.length));
    var ids = shuffle(bot.hand.map(function(c){ return c.id; }), gameRandom).slice(0, n);
    return {type:'discard', cardIds:ids};
  }
  /* El reto diario conserva su IA original para que la misma semilla siga siendo comparable. */
  function balancedAI(){return !(state && state.adv && state.adv.mode==='daily');}
  /* pesos de la IA difícil */
  var HARD = {healthy:2, vacc:2.4, immune:3, infected:.6, barrier:.6, near:4, topW:1.1, otherW:.5, handW:.1, discardBase:.05, discardEach:.1, riskH:1, riskV:.8, slip:.2, look:1, grace:0, noise:4, cds:[2,3,2,0], p2infect:1, p1heal:1, bonusCard:{adrenalina:2.2, amputacion:1.6, anestesia:2.2}};
  /* riesgo de cada color: cuántos patógenos de ese color quedan por salir (se cuentan el descarte, la mano del bot y los ya puestos) */
  var riskCtx = null;
  function riskMap(bot){
    var seen = {wild:0}; COLORS.forEach(function(c){ seen[c] = 0; });
    var count = function(c){ if(c.type==='virus') seen[c.color] = (seen[c.color]||0)+1; };
    state.discard.forEach(count); bot.hand.forEach(count);
    // Los virus jugados ya están en el descarte: una infección no es una segunda carta.
    if(!balancedAI())state.players.forEach(function(p){ COLORS.forEach(function(col){ var o = p.board[col]; if(o && o.status==='infected') seen[o.wild ? 'wild' : o.color]++; }); });
    var wildLeft = Math.max(0, 2-seen.wild), r = {};
    COLORS.forEach(function(col){ r[col] = Math.min(1, (Math.max(0, 3-seen[col]) + wildLeft)/5); });
    return r;
  }
  /* puntuación de un cuerpo: órganos según su estado, protección, y empuje hacia ganar */
  function sideScore(p){
    var s = 0, ok = 0;
    COLORS.forEach(function(c){
      var o = p.board[c]; if(!o) return;
      var rk = riskCtx ? riskCtx[c] : .5;
      s += o.status==='immune' ? HARD.immune : o.status==='vaccinated' ? HARD.vacc + HARD.riskV*(rk-.5) : o.status==='healthy' ? HARD.healthy - HARD.riskH*(rk-.5) : HARD.infected;
      if(o.status!=='infected') ok++;
      if(barrierActive(o)) s += HARD.barrier;
    });
    if(ok>=3) s += HARD.near;
    if(ok>=4) s += 100;
    return s;
  }
  function evalFor(bot){
    var e = sideScore(bot);
    opponentsOf(bot).map(sideScore).sort(function(a,b){ return b-a; }).forEach(function(v,i){ e -= v*(i===0 ? HARD.topW : HARD.otherW); });
    return e + bot.hand.length*HARD.handW;
  }
  /* Copia solo las estructuras mutables de una jugada simulada.
     Las cartas y entradas de registro se tratan como valores inmutables. */
  function simulationState(saved){
    var copy=Object.assign({},saved);
    copy.deck=saved.deck.slice(); copy.discard=saved.discard.slice(); copy.log=saved.log.slice();
    copy.players=saved.players.map(function(p){
      var q=Object.assign({},p); q.board={};
      COLORS.forEach(function(c){ q.board[c]=p.board[c] ? Object.assign({},p.board[c]) : null; });
      if(p.hand) q.hand=p.hand.slice();
      return q;
    });
    if(saved.adv) copy.adv=Object.assign({},saved.adv,{used:Object.assign({},saved.adv.used)});
    return copy;
  }
  var simulatingAction=false;
  function simulate(bot, act){
    var saved = state, flags=gameFlags, value = -1e9, previousSim=simulatingAction;
    try{
      simulatingAction=true;
      gameFlags = {hit:flags.hit};
      state = simulationState(saved);
      var b2 = state.players.find(function(p){ return p.id===bot.id; });
      b2.hand = bot.hand.slice();
      var card = b2.hand.find(function(c){ return c.id===act.card.id; });
      if(card.type==='treatment') playTreatment(b2, card, act.target||{}); else playCard(b2, card, act.target);
      value=evalFor(b2);
      if(!balancedAI())value+=(card.type==='treatment' && HARD.bonusCard[card.kind] ? HARD.bonusCard[card.kind] : 0);
      else {
        // Una victoria es prioritaria, y solo sumamos el turno extra si realmente se ha activado.
        if(checkWin(b2))return 10000;
        if(!saved.bonus && state.bonus)value+=2.6;
        if(card.kind==='anestesia'){
          var rival=state.players.find(function(p){return p.id===act.target.playerId;});
          if(rival)value+=readyCount(rival)>=3?3.5:.65+.35*readyCount(rival);
        }
      }
    }catch(e){ value = -1e9; }
    finally{ state = saved; gameFlags=flags; simulatingAction=previousSim; }
    return value;
  }
  // Potencial de una carta que hoy no tiene objetivo; nunca se inspeccionan manos ajenas.
  function futureCardValue(bot,c){
    if(c.type==='organ')return c.color==='wild'?2.4:bot.board[c.color]? .15:2;
    if(c.type==='medicine'){
      var o=bot.board[c.color];return !o ? .65 : o.status==='immune'?.1:1;
    }
    if(c.type==='virus')return c.color==='wild'?1.5:opponentsOf(bot).some(function(p){var o=p.board[c.color];return !o||o.status!=='immune';})?.75:.2;
    return c.kind==='regen'?.75:c.kind==='epidemia'?.6:.45;
  }
  function balancedActionScore(bot,a,base){
    var v=simulate(bot,a)-base+.68*preference(bot,a);
    var c=a.card, target=state.players.find(function(p){return p.id===a.target.playerId;});
    var progress=c.type==='organ'||c.kind==='regen'||(c.type==='medicine'&&bot.board[a.target.slot].status==='infected');
    var threat=opponentsOf(bot).some(function(p){return readyCount(p)>=3;});
    // Construir el cuerpo propio da una ruta de victoria, especialmente si nadie está a punto de ganar.
    if(progress) v+=threat?.35:1.6;
    // Virólogo y cirujano obtienen turnos extra con ataques/tratamientos: que también consoliden su cuerpo.
    if(powerOf(bot)>=2){
      if(progress) v+=threat?.5:2.5;
      if(c.type==='medicine'&&!progress) v+=threat?.4:1.7;
      if(c.kind==='campana') v+=threat?.5:1.2;
    }
    // No gastar un turno atacando a un rival rezagado si hay una ruta mejor hacia la victoria.
    if(target&&target!==bot&&readyCount(target)<3&&(c.type==='virus'||c.kind==='anestesia'||c.kind==='inmuno')) v-=threat?1.0:2.2;
    if(!threat&&!progress&&c.type==='treatment'&&c.kind!=='adrenalina')v-=.4;
    if(state.turnCount>=state.players.length*12 && progress) v+=1.2;
    return v;
  }
  function cardValues(bot){
    var old=riskCtx; riskCtx=riskMap(bot);
    try{
      var scores={}, base=evalFor(bot);
      bot.hand.forEach(function(c){scores[c.id]=futureCardValue(bot,c);});
      legalActions(bot).forEach(function(a){scores[a.card.id]=Math.max(scores[a.card.id],balancedActionScore(bot,a,base));});
      return scores;
    }finally{riskCtx=old;}
  }
  function decideHardBot(bot){
    riskCtx = riskMap(bot);
    try{ return decideHardInner(bot); } finally{ riskCtx = null; }
  }
  function decideHardInner(bot){
    var acts = legalActions(bot), base = evalFor(bot);
    var playable = {}; acts.forEach(function(a){ playable[a.card.id] = true; });
    var useless = bot.hand.filter(function(c){ return !playable[c.id]; });
    var best = null, bestV = -1e9, ties = [];
    acts.forEach(function(a){
      var v = balancedAI()?balancedActionScore(bot,a,base):simulate(bot,a)-base + .68*preference(bot,a);
      if(v>bestV+.001){ bestV = v; ties = [a]; }
      else if(Math.abs(v-bestV)<=.001){ ties.push(a); }
    });
    if(ties.length) best = pickRandom(ties);
    var discardV = useless.length ? HARD.discardBase + HARD.discardEach*Math.min(3, useless.length) : 0;
    if(best && bestV>discardV) return best;
    if(balancedAI()){
      var ordered=bot.hand.slice().sort(function(a,b){return futureCardValue(bot,a)-futureCardValue(bot,b);});
      var discards=ordered.filter(function(c){return !playable[c.id]&&futureCardValue(bot,c)<1.5;});
      // No forzar una epidemia contraproducente solo porque existe una jugada legal.
      return {type:'discard',cardIds:(discards.length?discards.slice(0,3):ordered.slice(0,1)).map(function(c){return c.id;})};
    }
    if(useless.length) return {type:'discard', cardIds:useless.slice(0,3).map(function(c){ return c.id; })};
    return best || randomDiscard(bot, 1);
  }

  /* Las preferencias son independientes del nivel y solo usan información pública y la mano propia. */
  var profiles = [
    {attack:3.1, finish:1.6, protect:0, grow:0, trick:0, focus:.4},
    {attack:0, finish:0, protect:2.6, grow:.3, trick:0, focus:.4},
    {attack:0, finish:0, protect:0, grow:2.8, trick:.4, focus:.3},
    {attack:.5, finish:0, protect:0, grow:0, trick:2.8, focus:2.6}
  ];
  function profileId(bot){
    return Number.isInteger(bot.persona) && profiles[bot.persona] ? bot.persona :
      Math.max(0,state.players.filter(function(p){return p.isBot;}).indexOf(bot))%4;
  }
  function readyCount(player){
    return COLORS.filter(function(c){return player.board[c] && player.board[c].status!=='infected';}).length;
  }
  function preference(bot,act){
    var p=profiles[profileId(bot)], c=act.card, t=act.target, slot=t.slot||t.color;
    var target=state.players.find(function(o){return o.id===t.playerId;});
    var focus=target && target!==bot && readyCount(target)>=3 ? p.focus : 0;
    if(c.type==='organ' || c.kind==='regen'){
      var matching=bot.hand.some(function(h){return h.type==='medicine' && h.color===slot;});
      var catchUp=readyCount(bot)<2 && opponentsOf(bot).some(function(o){return readyCount(o)>=2;});
      return p.grow+(matching ? .6:0)+(catchUp && p.attack>1 ? 2.5:0);
    }
    if(c.type==='medicine') return p.protect+(bot.board[slot].status==='infected' ? (p.attack>1?2.1:.5):0);
    if(c.type==='virus') return p.attack+focus+(target.board[slot].status==='infected'?p.finish:0);
    if(c.kind==='campana'||c.kind==='barrera') return p.protect;
    if(c.kind==='epidemia') return p.trick+p.attack*.35;
    return p.trick+focus;
  }
  function tacticalScore(bot,act){
    var c=act.card,t=act.target,slot=t.slot||t.color;
    var opponent=state.players.find(function(o){return o.id===t.playerId;});
    var threat=opponent && opponent!==bot && readyCount(opponent)>=3;
    if(c.type==='organ'||c.kind==='regen') return readyCount(bot)===3?100:3;
    if(c.type==='medicine'){
      var health=bot.board[slot].status;
      if(health==='infected') return readyCount(bot)===3?100:3.5;
      return health==='vaccinated'?2.4:1.7;
    }
    if(c.type==='virus'){
      var st=opponent.board[slot].status;
      return (st==='healthy'?(threat?9:2.1):st==='infected'?1.5:.7)+boardStrength(opponent)*.16;
    }
    if(c.kind==='epidemia'){
      return epidemiaHits(slot).reduce(function(score,h){
        var value=h.s.status==='healthy'?(readyCount(h.p)>=3?9:2.2):.7;
        return score+(h.p===bot?-value*1.6:value);
      },0);
    }
    if(c.kind==='anestesia') return threat?6:1.4+boardStrength(opponent)*.22;
    if(c.kind==='inmuno') return threat?2:1;
    if(c.kind==='campana') return 1.45*COLORS.filter(function(k){return bot.board[k] && bot.board[k].status==='healthy';}).length;
    if(c.kind==='adrenalina') return 2.4;
    if(c.kind==='amputacion') return bot.hand.some(function(h){return h.type==='organ' && (h.color===slot||h.color==='wild');})?3.6:.4;
    return .95;
  }
  function decideNormalBot(bot,easy){
    var acts=legalActions(bot);
    if(!acts.length) return randomDiscard(bot,easy?2:3);
    var late=state.turnCount>=state.players.length*12;
    var wins=acts.filter(function(a){return tacticalScore(bot,a)>=100;});
    if(wins.length && (!easy || late || gameRandom()<.65)) return pickRandom(wins);
    if(easy && gameRandom()<(late ? .1:.25)) return randomDiscard(bot,2);
    if(gameRandom()<(easy ? .38:botParam(bot,'slip'))) return pickRandom(acts);
    var best=null, value=0;
    acts.forEach(function(a){
      var base=tacticalScore(bot,a);
      if(base<=0) return;
      var score=base+preference(bot,a)+((typeof paceScore==='function')?paceScore(bot,a):0)+(late && (a.card.type==='organ'||a.card.type==='medicine')?1.8:0)+gameRandom()*(easy?3:botParam(bot,'noise')*.18);
      if(score>value){best=a;value=score;}
    });
    return best||randomDiscard(bot,2);
  }

  /* ================= UI STATE HELPERS ================= */
  var selection = {cardId:null, targets:null};
  var discardMode = false;
  var discardMarks = [];
  function clearSelection(){ selection={cardId:null, targets:null}; closeSheet(); }
  /* Lectura de la carrera: solo información pública, sin simular ni modificar una jugada. */
  function raceEnabled(){
    return GAME_MODE==='local' && !TUTORIAL && state && !state.adv;
  }
  function raceSnapshot(match, humanId){
    var own=match.players.find(function(p){return p.id===humanId;});
    if(!own)return null;
    var rivals=match.players.filter(function(p){return p.id!==humanId;}).map(function(p){
      return {id:p.id,name:p.name,healthy:readyCount(p)};
    });
    var healthy=readyCount(own), lead=rivals.reduce(function(n,p){return Math.max(n,p.healthy);},0);
    return {healthy:healthy,rivals:rivals,gap:lead-healthy,finished:healthy===COLORS.length||lead===COLORS.length};
  }
  function raceTargetKind(match,player,card,target){
    if(!player||!card||!target)return '';
    var owner=match.players.find(function(p){return p.id===target.playerId;});
    if(!owner||readyCount(owner)!==COLORS.length-1)return '';
    var organ=owner.board[target.slot];
    if(owner===player&&((card.type==='organ'&&!organ)||(card.type==='medicine'&&organ&&organ.status==='infected')))return 'win';
    if(owner!==player&&card.type==='virus'&&organ&&organ.status==='healthy')return 'stop';
    return '';
  }
  function selectedRaceCard(){
    if(!raceEnabled()||selection.cardId===null)return null;
    return (me().hand||[]).find(function(c){return c.id===selection.cardId;})||null;
  }
  function raceStatus(match, player, targets, selectedId, discarding){
    if(discarding)return {key:'status.discardMode'};
    if(!player)return null;
    var race=raceSnapshot(match,player.id);
    if(!race||race.finished)return null;
    var near=race.rivals.filter(function(p){return p.healthy===COLORS.length-1;}).length;
    var ownNear=race.healthy===COLORS.length-1;
    var hand=player.hand||[];
    if(selectedId!==null){
      var card=hand.find(function(c){return c.id===selectedId;});
      var choices=targets||[];
      if(choices.some(function(t){return raceTargetKind(match,player,card,t)==='win';}))return {key:'status.raceWinMove',tone:'positive'};
      if(choices.some(function(t){return raceTargetKind(match,player,card,t)==='stop';}))return {key:'status.raceStopMove',tone:'urgent'};
      return null;
    }
    if(hand.length&&!hand.some(function(c){
      return c.type==='treatment'?getTreatmentOptions(player,c).length>0:getValidTargets(player,c).length>0;
    })){
      var recovery=match.recoveryRules===1&&recoverableCards(player).length;
      return {key:recovery?(near?'status.raceNoPlayRecovery':'status.noPlayRecovery'):(near?'status.raceNoPlay':'status.noPlay'),tone:near?'urgent':''};
    }
    if(ownNear&&near)return {key:'status.raceBoth',tone:'urgent'};
    if(ownNear)return {key:'status.raceOwn',tone:'positive'};
    if(near)return {key:near===1?'status.raceRival':'status.raceRivals',tone:'urgent'};
    return null;
  }
  /* El seguimiento es efímero por partida: no cambia guardados, XP, reglas ni el mazo.
     Una remontada requiere haber estado a dos órganos del líder y alcanzar al líder
     gracias a una jugada propia; detener a un rival requiere bajar su cuenta de 3. */
  var raceMemory=null;
  function raceMoment(previous, current, ownAction){
    var behind=!!(previous&&previous.behind);
    var event=null;
    var comeback=!!(previous&&previous.comeback);
    if(previous&&ownAction&&!current.finished){
      var stopped=current.rivals.filter(function(p){
        return p.healthy<COLORS.length-1&&previous.snapshot.rivals.some(function(old){return old.id===p.id&&old.healthy===COLORS.length-1;});
      });
      if(behind&&previous.snapshot.gap>0&&current.gap<=0){event={key:'moment.comeback'};comeback=true;}
      else if(stopped.length===1)event={key:'moment.stopped',params:{n:stopped[0].name}};
      else if(stopped.length>1)event={key:'moment.stoppedMany',params:{n:stopped.length}};
    }
    if(current.gap>=2)behind=true;
    else if(current.gap<=0)behind=false;
    return {snapshot:current,behind:behind,event:event,comeback:comeback};
  }
  function updateRaceMoments(){
    if(!raceEnabled()||state.over){raceMemory=null;return;}
    var snapshot=raceSnapshot(state,MY_ID);
    if(!snapshot){raceMemory=null;return;}
    var previous=raceMemory&&raceMemory.match===state?raceMemory:null;
    var last=state.log[0], logKey=last?JSON.stringify(last):null;
    var ownAction=!!(previous&&previous.logKey!==logKey&&last&&last.p&&last.p.ai===MY_ID);
    var next=raceMoment(previous,snapshot,ownAction);
    next.match=state;next.logKey=logKey;raceMemory=next;
    if(next.event)toast(T(next.event.key,next.event.params),2400);
  }
  function setStatus(msg,tone){
    var el=document.getElementById('statusLine');
    if(el){if(el.innerHTML!==msg)el.innerHTML=msg;el.dataset.moment=tone||'';}
  }
  function updateStatusLine(){
    if(!state) return;
    var info=turnPresentation();
    if(info.mode==='over'){ setStatus(T('status.over')); return; }
    if(info.syncing){ setStatus(T('status.syncing')); return; }
    if(info.mode==='waiting'){ setStatus(T('status.glove')); return; }
    if(info.mode==='mine'){
      var hint=raceEnabled()?raceStatus(state,me(),selection.targets,selection.cardId,discardMode):null;
      if(hint)setStatus(T(hint.key),hint.tone);
      else if(discardMode)setStatus(T('status.discardMode'));
      else setStatus(T('status.mine'));
    }else setStatus(escapeHtml(T('status.other',{n:currentPlayer().name})));
  }
  var lastLogShown = null;
  var seenCardIds = {};
  function toast(msg, ms){
    if(document.querySelector('#overlayRoot .overlay')) return;   /* con una ventana abierta el aviso taparía su texto */
    var t = document.getElementById('toastEl');
    if(!t){ t=document.createElement('div'); t.id='toastEl'; t.className='toast'; t.setAttribute('role','status'); document.getElementById('app').appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(function(){ t.classList.remove('show'); }, ms||1800);
  }
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  /* nickfilter:start */
  /* ---- Filtro de apodos ofensivos (apodo del ranking y nombre en sala) ----
     Normaliza (minusculas, sin tildes, 0->o 3->e 4->a @->a $->s...), ignora separadores y letras repetidas
     ("p.u.u.t.a" cuenta) y busca:
       - NICK_SUB: raices que se buscan dentro del texto;
       - NICK_EXACT: palabras que solo cuentan enteras (con relleno de numeros o x), para no censurar
         "Vergara", "Hancock" o "Peacock";
       - NICK_OK: palabras inocentes que contienen una raiz ("computadora", "Amputacion") y se quitan antes.
     Es un filtro de apodos, no de lenguaje: lo que no esta en la lista pasa, y el rival puede saltarselo
     con una app modificada (por eso tambien se oculta al mostrar el ranking). */
  var NICK_SUB = ['puta','puto','mierda','joder','jodid','cabron','pendej','gilipoll','capullo','zorra','maricon','polla','follar',
    'chingad','chingar','culero','lamecul','conchatu','hijoputa','violador','violacion','pedofil','pederast','hitler','imbecil',
    'subnormal','retrasado','mongolo','negrata','sudaca','bollera',
    'fuck','shit','bitch','cunt','pussy','asshole','bastard','whore','slut','nigger','nigga','faggot','rapist','porn','penis',
    'vagina','blowjob','handjob','cumshot','dickhead','wanker'];
  var NICK_EXACT = ['verga','culo','tetas','nazi','dick','cock','fag','rape','cum','anal','sex','sexy','tits','boob','retard','twat','ass','kkk'];
  var NICK_OK = ['comput','reput','disput','imput','amput','diput','caputo','scunthorpe','shiitake'];
  var NICK_LEET = {'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s','!':'i','|':'i','+':'t'};
  var nickSubRe = null, nickExactRe = null;
  function nickRepeat(w){ return w.split('').map(function(c){ return c+'+'; }).join(''); }
  function nickBlocked(raw){
    if(!nickSubRe){
      nickSubRe = new RegExp(NICK_SUB.map(nickRepeat).join('|'));
      nickExactRe = new RegExp('^x*(?:'+NICK_EXACT.map(nickRepeat).join('|')+')(?:s|es)?x*$');
    }
    var folded = String(raw||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')
      .replace(/[0134578@$!|+]/g, function(ch){ return NICK_LEET[ch]; });
    var tokens = folded.split(/[\s_\-.,;:]+/).map(function(t){ return t.replace(/[^a-z]/g,''); }).filter(Boolean);
    var letters = tokens.join('');
    NICK_OK.forEach(function(ok){ letters = letters.split(ok).join(''); });
    if(nickSubRe.test(letters)) return true;
    return tokens.some(function(t){ return nickExactRe.test(t); });
  }
  /* nickfilter:end */
  function sanitizeName(raw){
    var cleaned = String(raw||'').replace(/[<>&"']/g,'').trim().slice(0,16);
    if(cleaned && nickBlocked(cleaned)) return T('player');   /* nombre ofensivo: se usa el nombre por defecto */
    return cleaned || T('player');
  }

  /* ================= RENDER ================= */
  function typeLabel(type){ return T('type.'+type); }
  var BARRIER_ICON = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2.6" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>';
  var SHIELD_OUTLINE ='<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.4l6.6 2.5v5.2c0 4-2.7 7.3-6.6 8.5-3.9-1.2-6.6-4.5-6.6-8.5V5.9z" fill="#fff" fill-opacity=".85" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  var SHIELD_ICON = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l7.5 2.8v5.6c0 4.6-3.1 8.4-7.5 9.6-4.4-1.2-7.5-5-7.5-9.6V5.8z" fill="currentColor"/><path d="M8.6 12.2l2.5 2.5 4.4-4.9" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function cardColorVar(color){ return color==='wild' ? null : '--c-'+color; }
  function cardTitle(card){
    if(card.type==='treatment') return treatmentTitle(card.kind);
    if(card.type==='organ') return card.color==='wild' ? T('card.organWild') : colorLabel(card.color);
    /* virus y medicina: "Virus corazón" / "Heart virus" (c = en minúsculas, C = tal cual) */
    if(card.color==='wild') return T(card.type==='virus' ? 'card.virusWild' : 'card.medicineWild');
    var lbl = colorLabel(card.color);
    return T(card.type==='virus' ? 'card.virus' : 'card.medicine', {c:lbl.toLowerCase(), C:lbl});
  }
  function cardSub(card){
    if(card.type==='treatment') return treatmentDesc(card.kind);
    return T('card.sub.'+card.type);
  }
  function cardIconHTML(card){
    if(card.type==='organ') return organIcon(card.color==='wild'?'heart':card.color);
    if(card.type==='virus') return trickster();
    if(card.type==='medicine') return guardian();
    if(card.type==='treatment') return TREATMENT_ICONS[card.kind];
  }
  function cardHTML(card, opts){
    opts = opts||{};
    var cls = ['card', card.type];
    if(card.color==='wild') cls.push('wild');
    if(card.type==='treatment') cls.push('k-'+card.kind);
    if(opts.selected) cls.push('selected');
    if(opts.marked) cls.push('marked');
    if(opts.enter) cls.push('enter');
    var styleAttr = '';
    var v = card.type==='treatment' ? '--treatment' : cardColorVar(card.color);
    var fan = opts.rot!==undefined ? ';--rot:'+opts.rot+'deg;--dy:'+opts.dy+'px' : '';
    if(v) styleAttr = ' style="--card-color:var('+v+')'+fan+'"';
    else if(fan) styleAttr = ' style="'+fan.slice(1)+'"';
    return '<button type="button" class="'+cls.join(' ')+'" data-card-id="'+card.id+'"'+styleAttr+' aria-pressed="'+!!(opts.selected||opts.marked)+'" aria-label="'+escapeHtml(cardTitle(card)+'. '+cardSub(card))+'">'+
      (card.type!=='treatment' && CB_MARK[card.color] ? '<span class="cb-mark" aria-hidden="true">'+CB_MARK[card.color]+'</span>' : '')+
      '<div class="card-head"><div class="card-top">'+cardIconHTML(card)+'</div><span class="card-kind">'+typeLabel(card.type)+'</span></div>'+
      '<div class="card-title">'+cardTitle(card)+'</div>'+
      '<div class="card-sub">'+cardSub(card)+'</div>'+
      '</button>';
  }
  /* avatares de los doctores rivales (uno por asiento) */
  var AVATARS = [
    {bg:'#0E8574', skin:'#F1C9A5', cap:'#2BB6A0', extra:''},
    {bg:'#4A63D6', skin:'#C88F62', cap:'#6E5CD6', extra:'<circle cx="13.6" cy="15" r="2.1" fill="none" stroke="#16262A" stroke-width=".8"/><circle cx="18.4" cy="15" r="2.1" fill="none" stroke="#16262A" stroke-width=".8"/><path d="M15.7 15h.6" stroke="#16262A" stroke-width=".8"/>'},
    {bg:'#C99423', skin:'#8A5A3B', cap:'#E25B4A', extra:'<path d="M9.5 23c0 3 1.6 4.6 3.5 4.6" stroke="#16262A" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="13.2" cy="27.8" r="1.2" fill="#16262A"/>'},
    {bg:'#D6483F', skin:'#F6D5B8', cap:'#3E9B52', extra:'<circle cx="16" cy="5.4" r="1.5" fill="#3E9B52"/>'}
  ];
  var BOSS_AVATARS = [
    {bg:'#2A1B3D', skin:'#9DB88A', cap:'#7B1FA2', extra:'<path d=\"M8.5 7.5L6 2.5l5 3zM23.5 7.5L26 2.5l-5 3z\" fill=\"#E0B84A\"/>'},
    {bg:'#3B0A0A', skin:'#C9A28F', cap:'#B71C1C', extra:'<path d=\"M9.5 6.5l2-3.5 2.2 2.6 2.3-3.6 2.3 3.6 2.2-2.6 2 3.5z\" fill=\"#E0B84A\"/>'}
  ];
  // Distinct silhouettes on the existing original characters; same face and mood in every screen.
  var doctorMarks=['⚡','✚','»','✦'];
  function doctorMark(id){return '<span class="doctor-mark ai-'+id+'" aria-hidden="true">'+doctorMarks[id]+'</span>';}
  function avatarHTML(i, mood, boss){
    var a = boss!==undefined ? BOSS_AVATARS[boss] : AVATARS[((i%4)+4)%4];
    var eyes = '<circle cx="13.600" cy="15" r=".95" fill="#16262A"/><circle cx="18.400" cy="15" r=".95" fill="#16262A"/>';
    if(mood==='happy') eyes = '<path d="M12.300 15.500a1.300 1.300 0 0 1 2.600 0M17.100 15.500a1.300 1.300 0 0 1 2.600 0" stroke="#16262A" stroke-width=".9" fill="none" stroke-linecap="round"/>';
    if(mood==='scared') eyes = '<circle cx="13.600" cy="15" r="1.700" fill="#fff" stroke="#16262A" stroke-width=".5"/><circle cx="18.400" cy="15" r="1.700" fill="#fff" stroke="#16262A" stroke-width=".5"/><circle cx="13.600" cy="15" r=".6" fill="#16262A"/><circle cx="18.400" cy="15" r=".6" fill="#16262A"/><path d="M12 12.600l3-.8M20 12.600l-3-.8" stroke="#16262A" stroke-width=".7" stroke-linecap="round"/>';
    return '<svg class="avatar mood-'+(mood||'neutral')+'" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="'+a.bg+'"/>'+
      '<path d="M4.5 32c.8-6.2 5.8-8.6 11.5-8.6s10.700 2.400 11.500 8.600z" fill="#fff"/>'+
      '<circle cx="16" cy="14" r="6.6" fill="'+a.skin+'"/>'+
      '<path d="M9.4 12.600c0-4 3-6.800 6.600-6.800s6.600 2.800 6.600 6.800z" fill="'+a.cap+'"/>'+
      eyes+
      '<rect x="11" y="16.800" width="10" height="4.400" rx="2.100" fill="#E4F4EF" stroke="#9BC7BC" stroke-width=".5"/>'+
      a.extra+'</svg>';
  }
  function slotHTML(owner, color, opts){
    opts=opts||{};
    var s = owner.board[color];
    var cls = ['slot'];
    if(s) cls.push('filled', s.status);
    if(opts.targetable) cls.push('targetable');
    if(opts.decisive) cls.push('decisive-target');
    var ti = touchInfo(owner.id+':'+color); if(ti && ti.by!==MY_ID) cls.push('touched');
    var styleAttr = ' style="--slot-color:var(--c-'+color+')"';
    var icon = organIcon(color,s ? s.status : 'empty');
    var badge = '';
    if(s && s.status==='infected') badge = '<div class="badge virus-badge">'+virusIcon()+'</div>';
    if(s && s.status==='immune') badge = '<div class="badge immune-badge">'+SHIELD_ICON+'</div>';
    if(s && s.status==='vaccinated') badge = '<div class="badge immune-badge vaccine-badge">'+SHIELD_OUTLINE+'</div>';
    if(barrierActive(s)){ cls.push('barrier'); badge += '<div class="badge barrier-badge">'+BARRIER_ICON+'</div>'; }
    var label = colorLabel(color) + (s ? ' · '+statusLabel(s.status) : '') + (opts.targetable?' · '+T('slot.target'):'')+(opts.decisive?' · '+T('race.target.'+opts.decisive):'');
    return '<button type="button" class="'+cls.join(' ')+'" data-owner="'+owner.id+'" data-slot="'+color+'"'+styleAttr+' aria-label="'+escapeHtml(owner.name+': '+label)+'">'+
      '<span class="cb-mark" aria-hidden="true">'+CB_MARK[color]+'</span>'+
      '<div class="slot-icon">'+icon+'</div>'+badge+(opts.decisive?'<span class="decisive-mark" aria-hidden="true">!</span>':'')+
      '<div class="slot-label">'+colorLabel(color)+'</div>'+
      (s ? '<div class="slot-state">'+statusLabel(s.status)+'</div>' : '')+
      '</button>';
  }

  /* ---- Animaciones de las jugadas ----
     No dependen de quién juega ni de si es online: se comparan los tableros antes y después de cada render
     (órgano nuevo, infectado, curado, inmunizado, destruido) y se anima lo que cambió. */
  /* ---- Sonido y vibración ----
     Los sonidos se sintetizan con Web Audio (sin archivos). La vibración usa navigator.vibrate (Android).
     Un único interruptor, recordado en localStorage, activa o silencia ambos. */
  var Sfx = (function(){
    var on = true, haptics=true, ctx = null, master = null, lastAt = {},active=[];
    try{ on = localStorage.getItem('anticuerpos_sfx')!=='0';haptics=localStorage.getItem('anticuerpos_haptics')!=='0'; }catch(e){}
    function ensure(){
      if(!on||document.hidden) return null;
      try{
        if(!ctx){
          var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return null;
          ctx = new AC(); master = ctx.createGain(); master.gain.value = .42; master.connect(ctx.destination);
        }
        if(ctx.state==='suspended') Promise.resolve(ctx.resume()).catch(function(){});
      }catch(e){ return null; }
      return ctx;
    }
    function trackSource(node,other){
      active.push(node);
      node.onended=function(){active=active.filter(function(s){return s!==node;});try{node.disconnect();other.forEach(function(n){n.disconnect();});}catch(e){}};
    }
    function tone(f, dur, type, vol, when, to){
      var c = ensure(); if(!c) return;
      var t = c.currentTime + (when||0), o = c.createOscillator(), g = c.createGain();
      o.type = type||'sine'; o.frequency.setValueAtTime(f, t);
      if(to) o.frequency.exponentialRampToValueAtTime(to, t+dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol||.25, t+.012); g.gain.exponentialRampToValueAtTime(.0001, t+dur);
      o.connect(g); g.connect(master);trackSource(o,[g]);o.start(t);o.stop(t+dur+.03);
    }
    function noise(dur, vol, lp){
      var c = ensure(); if(!c) return;
      var len = Math.floor(c.sampleRate*dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for(var i=0;i<len;i++) d[i] = (Math.random()*2-1)*(1-i/len);
      var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.value = lp||800; g.gain.value = vol||.2;
      s.connect(f); f.connect(g); g.connect(master);trackSource(s,[f,g]);s.start();
    }
    function vib(p){ if(on && haptics && !document.hidden && navigator.vibrate){ try{ navigator.vibrate(p); }catch(e){} } }
    function notes(list, step, type, vol){ list.forEach(function(f,i){ tone(f, i===list.length-1 ? .35 : .16, type||'sine', vol||.22, i*step); }); }
    var sounds = {
      tap:        function(){ tone(880,.05,'triangle',.1); vib(8); },
      place:      function(){ tone(392,.09,'sine',.28); tone(587,.15,'sine',.26,.07); vib(20); },
      infect:     function(){ tone(190,.4,'sawtooth',.14,0,80); noise(.25,.1,500); vib([50,40,70]); },
      destroy:    function(){ noise(.42,.28,700); tone(140,.45,'sawtooth',.18,0,45); vib([120,50,160]); },
      cure:       function(){ notes([523,659,784],.08,'sine',.2); vib(30); },
      vaccinate:  function(){ tone(660,.1,'triangle',.24); tone(990,.2,'triangle',.2,.09); vib([15,30,15]); },
      immune:     function(){ notes([523,659,784,1046],.07,'triangle',.2); vib([20,30,20,30,40]); },
      weaken:     function(){ tone(630,.15,'triangle',.17,0,320);noise(.12,.08,1500);vib([25,25,30]); },
      barrier:    function(){ tone(330,.12,'triangle',.17);tone(660,.22,'sine',.22,.08);vib(35); },
      revive:     function(){ tone(260,.16,'sine',.16,0,520);tone(780,.25,'triangle',.17,.12);vib([20,25,30]); },
      epidemic:   function(){ noise(.25,.12,1000);tone(195,.32,'triangle',.19,0,90);vib([40,25,40]); },
      anesthesia: function(){ tone(440,.36,'sine',.19,0,175);vib(25); },
      adrenaline: function(){ tone(300,.09,'triangle',.19,0,600);tone(510,.19,'triangle',.19,.08,960);vib([20,20,25]); },
      recover:    function(){ tone(370,.1,'sine',.15);tone(740,.2,'triangle',.16,.09);vib(18); },
      campaign:   function(){ notes([392,588,880],.08,'triangle',.17);vib([15,20,15]); },
      power:      function(){ tone(250,.12,'triangle',.15,0,500);tone(750,.2,'sine',.19,.1);vib(25); },
      discard:    function(){ tone(420,.13,'sine',.16,0,260); vib(10); },
      draw:       function(){ tone(780,.05,'triangle',.07); tone(980,.05,'triangle',.06,.07); },
      turn:       function(){ tone(660,.08,'sine',.18); tone(880,.15,'sine',.2,.09); vib(25); },
      win:        function(){ notes([523,659,784,1046],.12,'triangle',.24); vib([60,60,60,60,160]); },
      lose:       function(){ tone(392,.2,'triangle',.2); tone(330,.2,'triangle',.2,.2); tone(262,.5,'triangle',.2,.4,200); vib(200); }
    };
    var api = {
      play: function(name){
        if(!on || document.hidden || !sounds[name]) return;
        var now = Date.now(); if(now-(lastAt[name]||0) < 90) return;   /* evita repeticiones por re-renders */
        lastAt[name] = now; sounds[name]();
      },
      isOn: function(){ return on; },
      hapticsOn:function(){return haptics;},
      setHaptics:function(v){haptics=!!v;try{localStorage.setItem('anticuerpos_haptics',haptics?'1':'0');}catch(e){}if(!haptics&&navigator.vibrate)try{navigator.vibrate(0);}catch(e){}},
      quiet:function(){active.slice().forEach(function(source){try{source.stop();}catch(e){}});active=[];if(navigator.vibrate)try{navigator.vibrate(0);}catch(e){}if(ctx&&ctx.state==='running')Promise.resolve(ctx.suspend()).catch(function(){});},
      set: function(v){
        on = !!v;
        try{ localStorage.setItem('anticuerpos_sfx', on ? '1' : '0'); }catch(e){}
        if(master&&ctx){master.gain.setTargetAtTime(on ? .42 : 0,ctx.currentTime,.01);}
        if(on) api.play('tap');else api.quiet();
        if(typeof Music!=='undefined')Music.sync();
        refreshSoundUI();
      },
      unlock: ensure
    };
    return api;
  })();
  // Pista local, opcional; sólo se reproduce al activarla. El botón general silencia todo.
  var Music=(function(){
    var enabled=false,track=null,starting=false,failed=false,attempt=0;
    try{enabled=localStorage.getItem('anticuerpos_music')==='1';}catch(e){}
    function allowed(){var game=document.getElementById('screenGame');return enabled&&Sfx.isOn()&&!document.hidden&&game&&!game.hidden&&state&&!state.over;}
    function pause(){attempt++;starting=false;if(track)track.pause();}
    function sync(){
      if(!allowed()){pause();return;}
      if(starting||failed)return;
      try{
        if(!track){track=new Audio('audio/laboratory-loop.mp3');track.loop=true;track.preload='none';track.volume=.43;track.addEventListener('error',function(){failed=true;});}
        if(track.paused){var id=++attempt;starting=true;Promise.resolve(track.play()).then(function(){if(id!==attempt)return;starting=false;if(!allowed())pause();},function(){if(id===attempt)starting=false;});}
      }catch(e){starting=false;}
    }
    return {isOn:function(){return enabled;},set:function(v){enabled=!!v;if(!enabled&&failed){track=null;failed=false;}try{localStorage.setItem('anticuerpos_music',enabled?'1':'0');}catch(e){}sync();refreshSoundUI();},sync:sync,pause:pause};
  })();
  function refreshSoundUI(){
    var b = document.getElementById('btnSound');
    if(b){ b.classList.toggle('off', !Sfx.isOn()); b.setAttribute('aria-pressed', Sfx.isOn() ? 'true' : 'false'); }
    var h = document.getElementById('helpSound');
    if(h) h.textContent = T(Sfx.isOn() ? 'sound.on' : 'sound.off');
    var music=document.getElementById('helpMusic');if(music){music.textContent=T(Music.isOn()?'sound.musicOn':'sound.musicOff');music.setAttribute('aria-pressed',String(Music.isOn()));}
  }
  /* el navegador solo deja sonar tras un gesto del usuario */
  document.addEventListener('pointerdown', function(){ Sfx.unlock(); Music.sync(); }, {passive:true});

  /* ================= Ajustes de accesibilidad ================= */
  function loadA11y(){
    var o = {large:false, cb:false, rm:false};
    try{ var s = JSON.parse(localStorage.getItem('anticuerpos_a11y')||'{}'); for(var k in o){ if(typeof s[k]==='boolean') o[k] = s[k]; } }catch(e){}
    return o;
  }
  var A11Y = loadA11y();
  var GRAPHICS = 'balanced';
  try{ var g=localStorage.getItem('anticuerpos_graphics'); if(['low','balanced','high'].indexOf(g)>=0) GRAPHICS=g; }catch(e){}
  function saveGraphics(mode){
    if(['low','balanced','high'].indexOf(mode)<0) return;
    GRAPHICS=mode;
    try{localStorage.setItem('anticuerpos_graphics',mode);}catch(e){}
    applyA11y(); updateScene(document.getElementById('screenGame'),STATS.mat);
  }
  function applyA11y(){
    var h = document.documentElement;
    ['large','cb','rm'].forEach(function(k){ if(A11Y[k]) h.setAttribute('data-'+k, ''); else h.removeAttribute('data-'+k); });
    h.setAttribute('data-graphics',GRAPHICS);
    reduceMotion = GRAPHICS==='low' || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !!A11Y.rm;
    if(reduceMotion&&typeof fxEpoch==='number')clearPlayFx();
  }
  function saveA11y(){ try{ localStorage.setItem('anticuerpos_a11y', JSON.stringify(A11Y)); }catch(e){} applyA11y(); updateScene(document.getElementById('screenGame'),STATS.mat); }
  var CB_MARK = {heart:'♥', brain:'◆', lung:'▲', kidney:'●', wild:'★'};   /* símbolo por color para el modo daltónico */

  /* ================= Estadísticas y logros (solo en este dispositivo) ================= */
  var STAT_DEFAULT = {xp:-1, mat:'classic', cardBack:'standard', title:'intern', collected:[], rewarded:[], games:0, wins:0, losses:0, streak:0, best:0, heals:0, destroys:0, infections:0, immunes:0, barriers:0, cards:0, hardWins:0, onlineWins:0, doctor:[0,0,0,0], doctorWins:[0,0,0,0], ach:{}};
  // Colección cosmética local: los identificadores no dependen del idioma ni del modo de juego.
  var COLLECTION=[
    {id:'standard',kind:'back',level:1},{id:'micro',kind:'back',level:2},{id:'prism',kind:'back',level:4},
    {id:'gold',kind:'back',level:8},{id:'nebula',kind:'back',level:12},{id:'winner',kind:'back',weekly:true},
    {id:'intern',kind:'title',level:1},{id:'healer',kind:'title',ach:'healer'},{id:'fortress',kind:'title',ach:'fortress'},
    {id:'elite',kind:'title',ach:'hard_win'},{id:'campaigner',kind:'title',ach:'adv_campaign'},
    {id:'weekly',kind:'title',weekly:true},{id:'researcher',kind:'title',level:15},
    {id:'trophy_first',kind:'trophy',ach:'first_win'},{id:'trophy_daily',kind:'trophy',ach:'daily_first'},
    {id:'trophy_tower',kind:'trophy',ach:'adv_tower5'},{id:'trophy_weekly',kind:'trophy',weekly:true},
    {id:'trophy_campaign',kind:'trophy',ach:'adv_campaign'},{id:'trophy_elite',kind:'trophy',ach:'hard_win'}
  ];
  function collectionEligible(item,s,weekly){
    return item.level!==undefined?playerLevel(s.xp)>=item.level:item.weekly?
      !!((weekly&&weekly.cleared===3)||(s.ach&&s.ach.weekly_champion)):
      !!(s.ach&&Number.isSafeInteger(s.ach[item.ach])&&s.ach[item.ach]>0);
  }
  function normalizeCollection(s,weekly){
    var old=Array.isArray(s.collected)?s.collected:[];
    var collected=COLLECTION.filter(function(item){return old.indexOf(item.id)!==-1||collectionEligible(item,s,weekly);}).map(function(item){return item.id;});
    s.collected=collected;
    if(!COLLECTION.some(function(item){return item.kind==='back'&&item.id===s.cardBack&&collected.indexOf(item.id)!==-1;}))s.cardBack='standard';
    if(!COLLECTION.some(function(item){return item.kind==='title'&&item.id===s.title&&collected.indexOf(item.id)!==-1;}))s.title='intern';
    return collected.filter(function(id){return old.indexOf(id)===-1;});
  }
  function syncCollection(){
    var before=JSON.stringify([STATS.collected,STATS.cardBack,STATS.title]);
    normalizeCollection(STATS,typeof WEEKLY==='undefined'?null:WEEKLY);
    return before!==JSON.stringify([STATS.collected,STATS.cardBack,STATS.title]);
  }
  function freshStats(){ return JSON.parse(JSON.stringify(STAT_DEFAULT)); }
  function loadStats(){
    var s = freshStats();
    try{ var o = JSON.parse(localStorage.getItem('anticuerpos_stats')||'{}'); for(var k in s){ if(o[k]!==undefined && typeof o[k]===typeof s[k]) s[k] = o[k]; } }catch(e){}
    if(!Number.isSafeInteger(s.xp) || s.xp<0) s.xp=earnedXP(s.games,s.wins);
    if(!Array.isArray(s.rewarded)) s.rewarded=[];
    if(!s.ach||typeof s.ach!=='object'||Array.isArray(s.ach))s.ach={};
    normalizeCollection(s,null);
    return s;
  }
  var STATS = loadStats(), gameFlags = {hit:false};
  var statsWriteTimer=null;
  function saveStats(){
    if(statsWriteTimer!==null){ clearTimeout(statsWriteTimer); statsWriteTimer=null; }
    try{ localStorage.setItem('anticuerpos_stats', JSON.stringify(STATS)); }catch(e){}
  }
  function scheduleStatsSave(){
    if(statsWriteTimer===null) statsWriteTimer=setTimeout(saveStats,200);
  }
  /* Experiencia local y tapetes. Se conservan al reiniciar las estadísticas. */
  var mats = ['classic','lagoon','iris','sunset','forest','cosmos'];
  function earnedXP(games,wins){ return 20*games+30*wins; }
  function playerLevel(xp){ return 1+Math.floor(xp/100); }
  function progressBar(){
    var xp=STATS.xp, level=playerLevel(xp);
    return '<span class="xp-medal">'+level+'</span><span class="xp-track"><span class="xp-caption"><b>'+T('xp.level',{n:level})+'</b><span>'+xp%100+' / 100 XP</span></span><small class="xp-title-text">'+T('collection.'+STATS.title)+'</small><progress max="100" value="'+xp%100+'"></progress></span>';
  }
  function refreshProgress(){
    if(mats.indexOf(STATS.mat)<0 || mats.indexOf(STATS.mat)>=playerLevel(STATS.xp)) STATS.mat='classic';
    if(syncCollection())saveStats();
    var game=document.getElementById('screenGame');game.dataset.cardBack=STATS.cardBack;
    updateScene(game,STATS.mat);
    document.getElementById('btnProgress').innerHTML=progressBar()+'<span class="xp-link">'+T('xp.prizes')+' ›</span>';
  }
  function collectionRequirement(item){
    return item.level!==undefined?T('xp.level',{n:item.level}):item.weekly?T('collection.weeklyRequirement'):T('ach.'+item.ach+'.desc');
  }
  function equipCollection(kind,id){
    var field=kind==='back'?'cardBack':kind==='title'?'title':null;
    if(!field||!COLLECTION.some(function(item){return item.id===id&&item.kind===kind;})||STATS.collected.indexOf(id)===-1)return false;
    STATS[field]=id;return true;
  }
  function showRewards(tab){
    var root=document.getElementById('overlayRoot'),level=playerLevel(STATS.xp),tabs=['scene','back','title','trophy'];
    if(tabs.indexOf(tab)===-1)tab='scene';
    if(syncCollection())saveStats();
    var tiles='',total=0,unlocked=0;
    if(tab==='scene'){
      total=mats.length;unlocked=Math.min(level,total);
      tiles=mats.map(function(id,i){
        var locked=i>=level,active=id===STATS.mat;
        return '<button class="mat-choice" data-mat="'+id+'" aria-pressed="'+active+'" '+(locked?'disabled':'')+'><span class="mat-art">'+(locked?ICON_LOCK:active?ICON_CHECK:'')+'</span><b>'+T('mat.'+id)+'</b><small>'+T(locked?'xp.level':active?'xp.active':'xp.use',{n:i+1})+'</small></button>';
      }).join('');
    }else{
      var items=COLLECTION.filter(function(item){return item.kind===tab;});total=items.length;
      unlocked=items.filter(function(item){return STATS.collected.indexOf(item.id)!==-1;}).length;
      tiles=items.map(function(item){
        var locked=STATS.collected.indexOf(item.id)===-1,active=tab==='back'?STATS.cardBack===item.id:tab==='title'?STATS.title===item.id:false;
        var art=tab==='back'?'<span class="collection-back-art" data-card-back="'+item.id+'" aria-hidden="true">'+DECK_ICON+'</span>':
          '<span class="collection-emblem '+(locked?'locked':'')+'" data-emblem="'+item.id+'" aria-hidden="true">'+(locked?ICON_LOCK:'★')+'</span>';
        var content=art+'<b>'+T('collection.'+item.id)+'</b><small>'+ (tab==='trophy'&&!locked?T('collection.earned'):active?T('xp.active'):locked?collectionRequirement(item):T('collection.equip'))+'</small>';
        if(tab==='trophy')return '<div class="collection-trophy'+(locked?' locked':'')+'">'+content+'</div>';
        return '<button class="collection-choice" data-collection-kind="'+tab+'" data-collection-id="'+item.id+'" aria-pressed="'+active+'" '+(locked?'disabled':'')+'>'+content+'</button>';
      }).join('');
    }
    var nextLevel=Infinity,names=[];
    mats.forEach(function(id,i){if(i+1>level&&(i+1)<nextLevel){nextLevel=i+1;}});
    COLLECTION.forEach(function(item){if(item.level>level&&STATS.collected.indexOf(item.id)===-1&&item.level<nextLevel)nextLevel=item.level;});
    if(Number.isFinite(nextLevel)){
      mats.forEach(function(id,i){if(i+1===nextLevel)names.push(T('mat.'+id));});
      COLLECTION.forEach(function(item){if(item.level===nextLevel&&STATS.collected.indexOf(item.id)===-1)names.push(T('collection.'+item.id));});
    }
    var next=Number.isFinite(nextLevel)?T('collection.next',{n:(nextLevel-1)*100-STATS.xp,items:names.join(' · ')}):T('collection.levelComplete');
    root.innerHTML='<div class="overlay" id="rewardOverlay"><div class="modal rewards" role="dialog" aria-modal="true" aria-labelledby="xpTitle"><h3 id="xpTitle">'+T('xp.prizes')+'</h3><div class="xp-row">'+progressBar()+'</div><p>'+T('xp.rules')+'</p>'+
      '<div class="collection-tabs" role="group" aria-label="'+escapeHtml(T('collection.sections'))+'">'+tabs.map(function(t){return '<button class="collection-tab" data-collection-tab="'+t+'" aria-pressed="'+(t===tab)+'">'+T('collection.tab.'+t)+'</button>';}).join('')+'</div>'+
      '<p class="collection-count">'+T('collection.count',{n:unlocked,total:total})+'</p><div class="mat-grid">'+tiles+'</div><p>'+escapeHtml(next)+'</p><p class="collection-note">'+T('collection.cosmetic')+'</p><button id="xpClose">'+T('help.close')+'</button></div></div>';
    var overlay=document.getElementById('rewardOverlay');
    function close(){root.innerHTML='';document.getElementById('btnProgress').focus();}
    overlay.onclick=function(e){
      if(e.target===overlay||e.target.id==='xpClose')return close();
      var section=e.target.closest('[data-collection-tab]');
      if(section){showRewards(section.dataset.collectionTab);return;}
      var btn=e.target.closest('.mat-choice,.collection-choice');
      if(!btn||btn.disabled||btn.getAttribute('aria-pressed')==='true')return;
      if(btn.classList.contains('mat-choice')){
        var i=mats.indexOf(btn.dataset.mat);if(i<0||i>=playerLevel(STATS.xp))return;
        STATS.mat=btn.dataset.mat;
      }else if(!equipCollection(btn.dataset.collectionKind,btn.dataset.collectionId))return;
      saveStats();refreshProgress();Sfx.play('tap');
      var scroll=overlay.querySelector('.modal').scrollTop;
      showRewards(tab);
      root.querySelector('.modal').scrollTop=scroll;
      var active=root.querySelector('.mat-grid [aria-pressed="true"]');
      if(active)active.focus({preventScroll:true});
    };
    overlay.onkeydown=function(e){if(e.key==='Escape'){e.preventDefault();close();}};
    overlay.querySelector('[data-collection-tab="'+tab+'"]').focus({preventScroll:true});
  }
  function awardMatch(key,won){
    if(key && STATS.rewarded.indexOf(key)!==-1) return false;
    if(key) STATS.rewarded=STATS.rewarded.concat(key).slice(-64);
    STATS.xp+=earnedXP(1,won?1:0);
    return true;
  }
  function rewardSummary(before,previousCollection){
    var fresh=STATS.collected.filter(function(id){return (previousCollection||STATS.collected).indexOf(id)===-1;});
    if(before===STATS.xp&&!fresh.length)return '';
    var level=playerLevel(STATS.xp),up=level>playerLevel(before),scenes=mats.filter(function(id,i){return i>=playerLevel(before)&&i<level;});
    var names=scenes.map(function(id){return T('mat.'+id);}).concat(fresh.map(function(id){return T('collection.'+id);}));
    return '<div class="xp-result"><strong>+'+(STATS.xp-before)+' XP</strong> · '+T(up?'xp.up':'xp.level',{n:level})+
      (names.length?'<div class="collection-new"><b>'+T('collection.unlocked')+'</b><ul>'+names.map(function(name){return '<li>'+escapeHtml(name)+'</li>';}).join('')+'</ul></div>':'')+'</div>';
  }
  function resetStatsKeepRewards(){
    syncCollection();
    STATS=Object.assign(freshStats(),{xp:STATS.xp,mat:STATS.mat,cardBack:STATS.cardBack,title:STATS.title,collected:STATS.collected,rewarded:STATS.rewarded});
    saveStats();
  }
  function statCount(key, actor){
    if(simulatingAction || !actor || actor.id!==MY_ID || TUTORIAL) return;
    if(GAME_MODE==='online'){ onlineStats[key]=(onlineStats[key]||0)+1; return; }
    STATS[key]++; scheduleStatsSave();
  }
  var ACHIEVEMENTS = [
    {id:'first_win', ok:function(s){ return s.wins>=1; }},
    {id:'streak3', ok:function(s){ return s.best>=3; }},
    {id:'veteran', ok:function(s){ return s.games>=10; }},
    {id:'hard_win', ok:function(s){ return s.hardWins>=1; }},
    {id:'online_win', ok:function(s){ return s.onlineWins>=1; }},
    {id:'untouched', ok:function(s,c){ return !!(c && c.won && !c.hit); }},
    {id:'fortress', ok:function(s,c){ return !!(c && c.won && c.immuneCount>=2); }},
    {id:'destroyer', ok:function(s){ return s.destroys>=10; }},
    {id:'healer', ok:function(s){ return s.heals>=10; }},
    {id:'shielder', ok:function(s){ return s.barriers>=5; }},
    {id:'student', ok:function(){ return tutDone(); }},
    {id:'adv_boss', ok:function(){ return ADV.bosses>=1; }},
    {id:'adv_campaign', ok:function(){ return ADV.campDone; }},
    {id:'adv_tower5', ok:function(){ return ADV.towerRecord>=5; }},
    {id:'daily_first', ok:function(){ return DAILY.wins>=1; }},
    {id:'daily_7', ok:function(){ return DAILY.best>=7; }},
    {id:'weekly_champion',ok:function(){return WEEKLY.cleared===3;}}
  ];
  function checkAchievements(ctx){
    var fresh = [];
    ACHIEVEMENTS.forEach(function(a){ if(!STATS.ach[a.id] && a.ok(STATS, ctx||{})){ STATS.ach[a.id] = Date.now(); fresh.push(a.id); } });
    var collectionChanged=syncCollection();
    if(fresh.length||collectionChanged) saveStats();
    return fresh;
  }
  /* se llama una vez al terminar cada partida (no cuenta el tutorial); devuelve los logros nuevos */
  function recordGame(winner){
    if(TUTORIAL || !me()) return [];
    var won = winner.id===MY_ID, humans = state.players.filter(function(p){ return !p.isBot; }).length, pw = powerOf(me());
    var key=GAME_MODE==='online' ? onlineRoomCode+':'+(state.matchId || [state.turnCount,state.winnerId,JSON.stringify(state.log[0])].join(':')) : (state.gameId?'local:'+state.gameId:null);
    if(!awardMatch(key, won)) return [];
    refreshProgress();
    STATS.games++; STATS.doctor[pw]++;
    if(won){
      STATS.wins++; STATS.streak++; STATS.best = Math.max(STATS.best, STATS.streak); STATS.doctorWins[pw]++;
      if(state.difficulty==='hard' && state.players.some(function(p){ return p.isBot; })) STATS.hardWins++;
      if(GAME_MODE==='online' && humans>=2) STATS.onlineWins++;
    } else { STATS.losses++; STATS.streak = 0; }
    var imm = COLORS.filter(function(c){ var o = winner.board[c]; return o && o.status==='immune'; }).length;
    var fresh = checkAchievements({won:won, hit:me().wasInfected!==false, immuneCount:won ? imm : 0});
    saveStats();
    gameFlags = {hit:false};
    return fresh;
  }
  var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.4 12.4l3 3 6.2-6.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_LOCK = '<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="10.5" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  function showStats(){
    var root = document.getElementById('overlayRoot'), s = STATS;
    var fav = '—', max = 0; s.doctor.forEach(function(n,i){ if(n>max){ max = n; fav = T('power.'+i+'.name'); } });
    var cells = [['stats.games', s.games], ['stats.wins', s.wins], ['stats.rate', (s.games ? Math.round(100*s.wins/s.games) : 0)+'%'], ['stats.streak', s.streak], ['stats.best', s.best], ['stats.doctor', fav]]
      .map(function(c){ return '<div class="stat"><b>'+escapeHtml(String(c[1]))+'</b><small>'+T(c[0])+'</small></div>'; }).join('');
    var done = ACHIEVEMENTS.filter(function(a){ return s.ach[a.id]; }).length;
    var list = ACHIEVEMENTS.map(function(a){
      var on = !!s.ach[a.id];
      return '<li class="ach'+(on ? ' on' : '')+'"><span class="ach-ic">'+(on ? ICON_CHECK : ICON_LOCK)+'</span><div><b>'+T('ach.'+a.id+'.name')+'</b><small>'+T('ach.'+a.id+'.desc')+'</small></div></li>';
    }).join('');
    root.innerHTML = '<div class="overlay" id="statsOverlay"><div class="modal stats-modal">'+
      '<h3>'+T('stats.title')+'</h3><div class="stat-grid">'+cells+'</div>'+
      '<h4>'+T('ach.title')+' <span class="ach-count">'+done+'/'+ACHIEVEMENTS.length+'</span></h4><ul class="ach-list">'+list+'</ul>'+
      '<button id="statsClose">'+T('help.close')+'</button>'+
      '<button id="statsBackup" class="modal-sound">'+T('backup.title')+'</button><button id="statsReset" class="modal-sound">'+T('stats.reset')+'</button></div></div>';
    document.getElementById('statsClose').addEventListener('click', function(){ root.innerHTML = ''; });
    document.getElementById('statsBackup').addEventListener('click',showBackupPanel);
    document.getElementById('statsReset').addEventListener('click', function(){
      if(!window.confirm(T('stats.resetConfirm'))) return;
      resetStatsKeepRewards(); showStats();
    });
    document.getElementById('statsOverlay').addEventListener('click', function(e){ if(e.target.id==='statsOverlay') root.innerHTML = ''; });
  }
  function showA11yPanel(){
    var root = document.getElementById('overlayRoot');
    var row = function(k){ return '<label class="a11y-row"><span><b>'+T('a11y.'+k)+'</b><small>'+T('a11y.'+k+'.desc')+'</small></span><input type="checkbox" data-a11y="'+k+'"'+(A11Y[k] ? ' checked' : '')+'></label>'; };
    var qualities=['low','balanced','high'].map(function(mode){
      return '<option value="'+mode+'"'+(GRAPHICS===mode?' selected':'')+'>'+T('graphics.'+mode)+'</option>';
    }).join('');
    root.innerHTML = '<div class="overlay" id="a11yOverlay"><div class="modal"><h3>'+T('a11y.title')+'</h3>'+row('large')+row('cb')+row('rm')+
      '<label class="a11y-row"><span><b>'+T('graphics.title')+'</b><small>'+T('graphics.desc')+'</small></span><select id="graphicsSelect" class="graphics-select">'+qualities+'</select></label>'+
      '<label class="a11y-row"><span><b>'+T('sound.music')+'</b><small>'+T('sound.musicDesc')+'</small></span><input type="checkbox" id="musicToggle"'+(Music.isOn()?' checked':'')+'></label>'+
      '<label class="a11y-row"><span><b>'+T('sound.haptics')+'</b><small>'+T('sound.hapticsDesc')+'</small></span><input type="checkbox" id="hapticsToggle"'+(Sfx.hapticsOn()?' checked':'')+'></label>'+
      '<button id="a11yClose">'+T('help.close')+'</button></div></div>';
    Array.prototype.forEach.call(root.querySelectorAll('input[data-a11y]'), function(i){
      i.addEventListener('change', function(){ A11Y[i.getAttribute('data-a11y')] = i.checked; saveA11y(); });
    });
    document.getElementById('musicToggle').addEventListener('change',function(e){Music.set(e.target.checked);});
    document.getElementById('hapticsToggle').addEventListener('change',function(e){Sfx.setHaptics(e.target.checked);});
    document.getElementById('graphicsSelect').addEventListener('change',function(e){saveGraphics(e.target.value);});
    document.getElementById('a11yClose').addEventListener('click', function(){ root.innerHTML = ''; });
    document.getElementById('a11yOverlay').addEventListener('click', function(e){ if(e.target.id==='a11yOverlay') root.innerHTML = ''; });
  }

  /* ================= Modo aventura: campaña de 10 niveles y torre infinita ================= */
  var ADV_KEY = 'anticuerpos_adv';
  var BOSSES = {
    plaga:   {rules:['headStart','purge'],             avatar:0},
    reina:   {rules:['armored','hydra'],  avatar:1},
    coloso:  {rules:['colossus','noProtect'],          avatar:0},
    colonia: {rules:['headStart','hydra','purge'],     avatar:1}
  };
  var CAMP = [
    {lv:'easy'}, {lv:'easy'},
    {lv:'normal', slip:.4}, {lv:'normal', slip:.25},
    {lv:'normal', slip:.12, boss:'plaga'},
    {lv:'normal', slip:.06},
    {lv:'hard', look:.15}, {lv:'hard', look:.3}, {lv:'hard', look:.5},
    {lv:'hard', look:.6, boss:'reina'}
  ];
  var PERKS = ['seed','hand','first_immune','first_protect','second_wind','first_heal'];
  function loadAdv(){
    var o = {camp:{level:1, perks:[]}, tower:{level:1, lives:3, perks:[]}, campDone:false, bosses:0, towerRecord:0, campBest:0};
    try{
      var s = JSON.parse(localStorage.getItem(ADV_KEY)||'{}');
      if(s.camp) Object.assign(o.camp, s.camp);
      if(s.tower) Object.assign(o.tower, s.tower);
      ['campDone','bosses','towerRecord','campBest'].forEach(function(k){ if(s[k]!==undefined) o[k] = s[k]; });
    }catch(e){}
    return o;
  }
  var ADV = loadAdv(), advRun = null;
  function saveAdv(){ try{ localStorage.setItem(ADV_KEY, JSON.stringify(ADV)); }catch(e){} rankSoon(); }
  function advData(){ return advRun.mode==='campaign' ? ADV.camp : (isChallengeMode(advRun.mode) ? advRun.d : ADV.tower); }
  /* perfil del rival según el modo y el nivel: dificultad, fallos, vista extra y jefe */
  function advProfile(mode, n){
    if(isChallengeMode(mode)) return advRun.def.prof;
    if(mode==='campaign'){ var c = CAMP[Math.min(n, CAMP.length)-1]; return {lv:c.lv, slip:c.slip!==undefined ? c.slip : .2, look:c.look||0, noise:4, boss:c.boss||null}; }
    var boss = (n%5===0) ? ['plaga','reina','coloso','colonia'][((n/5)-1)%4] : null, p = {noise:4, boss:boss, slip:.2, look:0};
    if(n<=2) p.lv = 'easy';
    else if(n<=6){ p.lv = 'normal'; p.slip = Math.max(.05, .5-.09*n); }
    else { p.lv = 'hard'; p.look = Math.min(.95, .12*(n-5)); if(n>12){ p.slip = Math.max(0, .2-.025*(n-12)); p.noise = Math.max(1.5, 4-.2*(n-12)); } }
    return p;
  }
  function advRivalName(mode, n, prof){
    if(isChallengeMode(mode)) return advRun.def.name;
    if(prof.boss) return T('adv.boss.'+prof.boss);
    if(mode==='campaign') return T('adv.rival.'+n);
    var names = botNames(); return names[(n-1)%names.length];
  }
  function advRule(id){ return !!(state && state.adv && state.adv.rules.indexOf(id)>-1); }
  function advPerk(id){ return !!(state && state.adv && state.adv.perks.indexOf(id)>-1); }
  function advHandBonus(p){ return (state && state.adv && p.id===MY_ID && state.adv.perks.indexOf('hand')>-1) ? 1 : 0; }
  /* al colocar un órgano: armadura y coloso del jefe, protección inicial de tu mejora */
  function advOnPlace(actor, org){
    var a = state.adv;
    if(actor.boss){
      if(a.rules.indexOf('armored')>-1) org.status = 'vaccinated';
      if(a.rules.indexOf('colossus')>-1 && !a.used.colossus){ a.used.colossus = true; org.status = 'immune'; }
    } else if(actor.id===MY_ID && a.perks.indexOf('first_protect')>-1 && (a.used.protect||0)<2){
      a.used.protect = (a.used.protect||0)+1; org.status = 'vaccinated';
    }
  }
  function advFirstImmune(actor){
    if(state.adv && actor.id===MY_ID && advPerk('first_immune') && !state.adv.used.immune){ state.adv.used.immune = true; return true; }
    return false;
  }
  function advHealBonus(actor){
    if(state.adv && actor.id===MY_ID && advPerk('first_heal') && (state.adv.used.heal||0)<2 && !state.bonus){
      state.adv.used.heal = (state.adv.used.heal||0)+1; state.bonus = true; addLog('perkAgain', {a:actor.name, ai:actor.id});
    }
  }
  /* el órgano no muere: la hidra del jefe o tu segundo aliento (una vez por partida) */
  function advRevive(owner, s2){
    var a = state.adv; if(!a) return false;
    if(owner.boss && a.rules.indexOf('hydra')>-1 && !a.used.hydra){ a.used.hydra = true; s2.status = 'healthy'; return 'hydra'; }
    if(owner.id===MY_ID && a.perks.indexOf('second_wind')>-1 && !a.used.wind){ a.used.wind = true; s2.status = 'healthy'; return 'wind'; }
    return false;
  }
  /* reglas de jefe que actúan al pasar el turno: turno doble y purga de tu mano */
  function advTurnHooks(){
    var a = state.adv, cur = currentPlayer();
    if(!cur || !cur.boss) return;
    if(a.rules.indexOf('doubleTurn')>-1 && !state.bonus){
      cur.bt = (cur.bt||0)+1;
      if(cur.bt%4===0){ state.bonus = true; addLog('bossAgain', {a:cur.name, ai:cur.id}); }
    }
    if(a.rules.indexOf('purge')>-1){
      cur.pt = (cur.pt||0)+1;
      if(cur.pt%3===0){
        var h = state.players[0];
        if(h.hand.length){ state.discard.push(h.hand.splice(Math.floor(gameRandom()*h.hand.length), 1)[0]); addLog('purge', {a:cur.name, ai:cur.id}); }
      }
    }
  }
  function advLivesText(n){ var s = ''; for(var i=0;i<3;i++) s += i<n ? '♥' : '♡'; return s; }
  function advRulesHTML(rules){
    return rules.map(function(r){ return '<li><b>'+T('adv.rule.'+r+'.name')+':</b> '+T('adv.rule.'+r+'.desc')+'</li>'; }).join('');
  }
  function advPerksHTML(perks){
    if(!perks.length) return '<li class="adv-none">'+T('adv.noPerks')+'</li>';
    return perks.map(function(p){ return '<li><b>'+T('adv.perk.'+p+'.name')+':</b> '+T('adv.perk.'+p+'.desc')+'</li>'; }).join('');
  }
  function openAdvMenu(){
    var root = document.getElementById('overlayRoot'), c = ADV.camp, t = ADV.tower;
    var campLine = ADV.campDone && c.level===1 ? T('adv.camp.done') : T('adv.camp.progress', {n:c.level});
    root.innerHTML = '<div class="overlay" id="advMenu"><div class="modal adv-modal">'+
      '<h3>'+T('adv.title')+'</h3><p class="adv-intro">'+T('adv.intro')+'</p>'+
      '<div class="adv-card campaign-card"><b>'+T('adv.camp')+'</b><small>'+T('adv.camp.desc')+'</small><span class="adv-prog">'+campLine+'</span>'+
        '<button data-adv="campaign">'+T(c.level>1 ? 'adv.continue' : 'adv.begin')+'</button>'+
        (c.level>1 ? '<button class="modal-sound" data-adv-reset="campaign">'+T('adv.restart')+'</button>' : '')+'</div>'+
      '<div class="adv-card tower-card"><b>'+T('adv.tower')+'</b><small>'+T('adv.tower.desc')+'</small><span class="adv-prog">'+T('adv.tower.progress', {n:t.level, l:advLivesText(t.lives), r:ADV.towerRecord})+'</span>'+
        '<button data-adv="tower">'+T(t.level>1 ? 'adv.continue' : 'adv.begin')+'</button>'+
        (t.level>1 ? '<button class="modal-sound" data-adv-reset="tower">'+T('adv.restart')+'</button>' : '')+'</div>'+
      '<button class="modal-sound" id="advRank">'+T('rank.title')+'</button>'+
      '<button class="modal-sound" id="advClose">'+T('help.close')+'</button></div></div>';
    document.getElementById('advRank').addEventListener('click', function(){ openRanking('tower'); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-adv]'), function(b){
      b.addEventListener('click', function(){ root.innerHTML = ''; advRun = {mode:b.getAttribute('data-adv')}; showAdvIntro(); });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-adv-reset]'), function(b){
      b.addEventListener('click', function(){
        if(!window.confirm(T('adv.restartConfirm'))) return;
        var mode=b.getAttribute('data-adv-reset'), saved=readLocalSave();
        if(saved && saved.mode===mode && !removeLocalSave()){toast(T('resume.storageError'));return;}
        if(mode==='campaign') ADV.camp = {level:1, perks:[]}; else ADV.tower = {level:1, lives:3, perks:[]};
        saveAdv(); openAdvMenu();
      });
    });
    document.getElementById('advClose').addEventListener('click', function(){ root.innerHTML = ''; });
    document.getElementById('advMenu').addEventListener('click', function(e){ if(e.target.id==='advMenu') root.innerHTML = ''; });
  }
  /* pantalla de presentación del nivel: rival, reglas del jefe y tus mejoras */
  function showAdvIntro(){
    var root = document.getElementById('overlayRoot'), d = advData(), n = d.level, prof = advProfile(advRun.mode, n);
    var name = advRivalName(advRun.mode, n, prof), rules = advRulesOf(prof);
    var av = prof.daily ? avatarHTML(0, 'neutral', advRun.def.avatar) : (prof.boss ? avatarHTML(0, 'neutral', BOSSES[prof.boss].avatar) : avatarHTML(n, 'neutral'));
    var head = advRun.mode==='event' ? T('event.stage',{n:n}) : advRun.mode==='daily' ? T('daily.title') : (advRun.mode==='campaign' ? T('adv.hud.camp', {n:n}) : T('adv.hud.tower', {n:n, l:advLivesText(d.lives)}));
    root.innerHTML = '<div class="overlay" id="advIntro"><div class="modal adv-modal adv-intro-modal'+(prof.boss ? ' is-boss' : '')+'">'+
      '<div class="adv-head">'+av+'<div><small>'+head+'</small><h3>'+(prof.boss ? '<span class="boss-tag">'+T('adv.boss')+'</span> ' : '')+escapeHtml(name)+'</h3></div></div>'+
      '<p class="adv-level">'+T('adv.level.'+prof.lv)+'</p>'+(advRun.mode==='event'&&advRun.def.goal?'<p class="event-goal">'+T('event.goal')+'</p>':'')+
      (rules.length ? '<h4>'+T(advRun.mode==='event' ? 'event.rules' : prof.daily ? 'daily.rules' : 'adv.bossRules')+'</h4><ul class="adv-list">'+advRulesHTML(rules)+'</ul>' : '')+
      '<h4>'+T('adv.yourPerks')+'</h4><ul class="adv-list">'+advPerksHTML(d.perks)+'</ul>'+
      '<button id="advGo">'+T('adv.start')+'</button><button class="modal-sound" id="advExit">'+T('adv.exit')+'</button></div></div>';
    document.getElementById('advGo').addEventListener('click', function(){ if(startAdvMatch()) root.innerHTML = ''; });
    document.getElementById('advExit').addEventListener('click', function(){ root.innerHTML = ''; advRun = null; goToSetup(); });
  }
  function startAdvMatch(){
    if(onlineJoining){toast(T('online.joining'));return false;}
    if(!isChallengeMode(advRun.mode) && !replaceLocalSave()) return false;
    var d = advData(), n = d.level, prof = advProfile(advRun.mode, n), rules = advRulesOf(prof);
    TUTORIAL = false; GAME_MODE = 'local'; MY_ID = 'human';
    winShown = false; powerToastShown = true; lastLogShown = null; seenCardIds = {}; discardMode = false; discardMarks = []; botTimer = null;
    prevSlots = null; prevCounts = null; prevLogKey = null; touched = {}; gameFlags = {hit:false};
    var human = newPlayer('human', T('you'), false), rival = newPlayer('bot0', advRivalName(advRun.mode, n, prof), true);
    var known=botNames().indexOf(rival.name);
    rival.persona=known>=0 ? known : prof.boss ? ({plaga:0,reina:3,coloso:1,colonia:2})[prof.boss] : (n-1)%4;
    rival.level = prof.lv; rival.ai = {slip:prof.slip, look:prof.look, noise:prof.noise};
    if(prof.daily){ rival.boss = 'daily'; rival.bossAvatar = advRun.def.avatar; }
    else if(prof.boss){ rival.boss = prof.boss; rival.bossAvatar = BOSSES[prof.boss].avatar; } else rival.avatar = n;
    state = {gameId:newLocalGameId(),players:[human, rival], deck:buildDeck(prof.daily ? mulberry32(advRun.def.seed) : null), discard:[], turn:prof.daily ? advRun.def.turn : Math.floor(Math.random()*2), turnCount:0, log:[], over:false, winnerId:null,
      difficulty:prof.lv, adv:{mode:advRun.mode, level:n, boss:prof.boss, rules:rules.slice(), perks:d.perks.slice(), used:{}}};
    /* ventajas de partida: órgano inicial (mejora) y cuerpo adelantado del jefe */
    if(prof.daily) state.randomSeed = hashStr('play-'+advRun.def.key);
    if(isChallengeMode(advRun.mode)) state.adv.challengeKey=advRun.def.key;
    if(advRun.mode==='event'){state.adv.week=advRun.def.week;if(advRun.def.goal)state.adv.goal=advRun.def.goal;}
    var free = shuffle(COLORS.slice(), gameRandom);
    function give(p, color){ p.board[color] = {id:9000+state.players.indexOf(p)*COLORS.length+COLORS.indexOf(color), color:color, wild:false, status:'healthy'}; }
    if(d.perks.indexOf('seed')>-1) give(human, free[0]);
    if(rules.indexOf('headStart')>-1){ var f2 = shuffle(COLORS.slice(), gameRandom); give(rival, f2[0]); give(rival, f2[1]); }
    state.players.forEach(function(p){ if(p.boss && rules.indexOf('armored')>-1) COLORS.forEach(function(c){ if(p.board[c]) p.board[c].status = 'vaccinated'; }); });
    state.players.forEach(function(p){ drawToHand(p); });
    addLog('start');
    showScreen('game');
    beginTurn();
    return true;
  }
  /* abandonar una partida de aventura a medias cuenta como derrota en la torre */
  function advAbandon(){
    if(!advRun || advRun.mode!=='tower') return;
    ADV.tower.lives--;
    if(ADV.tower.lives<=0) ADV.tower = {level:1, lives:3, perks:[]};
    saveAdv();
  }
  /* resultado de una partida de aventura: actualiza el progreso y devuelve el bloque de botones */
  function advEndBlock(iWon){
    var d = advData(), mode = advRun.mode, n = d.level, prof = advProfile(mode, n), html = '', fresh = [];
    if(iWon){
      if(prof.boss) ADV.bosses++;
      if(mode==='campaign'){ ADV.campBest = Math.max(ADV.campBest, n); }
      else { ADV.towerRecord = Math.max(ADV.towerRecord, n); }
      var finished = (mode==='campaign' && n>=CAMP.length);
      if(finished){ ADV.campDone = true; ADV.camp = {level:1, perks:[]}; }
      else d.level = n+1;
      saveAdv();
      fresh = checkAchievements({});
      var opts = PERKS.filter(function(p){ return d.perks.indexOf(p)<0; }).sort(function(){ return Math.random()-.5; }).slice(0, 3);
      if(finished) html = '<p class="adv-msg">'+T('adv.camp.won')+'</p><button id="advMenuBtn">'+T('adv.menu')+'</button>';
      else if(opts.length) html = '<p class="adv-msg">'+T('adv.cleared')+'</p><h4>'+T('adv.pick')+'</h4>'+opts.map(function(p){
        return '<button class="perk-opt" data-perk="'+p+'"><b>'+T('adv.perk.'+p+'.name')+'</b><small>'+T('adv.perk.'+p+'.desc')+'</small></button>'; }).join('');
      else html = '<p class="adv-msg">'+T('adv.cleared')+'</p><button id="advNext">'+T('adv.next')+'</button>';
    } else if(mode==='campaign'){
      html = '<p class="adv-msg">'+T('adv.lost.camp')+'</p><button id="advRetry">'+T('adv.retry')+'</button>';
    } else {
      d.lives--;
      if(d.lives>0) html = '<p class="adv-msg">'+T('adv.lost.life', {l:advLivesText(d.lives)})+'</p><button id="advRetry">'+T('adv.retry')+'</button>';
      else { ADV.towerRecord = Math.max(ADV.towerRecord, n-1); ADV.tower = {level:1, lives:3, perks:[]}; html = '<p class="adv-msg">'+T('adv.lost.end', {n:n, r:ADV.towerRecord})+'</p><button id="advMenuBtn">'+T('adv.menu')+'</button>'; }
      saveAdv(); fresh = checkAchievements({});
    }
    html += '<button class="modal-sound" id="advLeave">'+T('adv.exit')+'</button>';
    var ach = fresh.length ? '<div class="ach-new">'+fresh.map(function(id){ return '<span>★ '+T('ach.'+id+'.name')+'</span>'; }).join('')+'</div>' : '';
    return {html:ach+html, bind:function(root){
      Array.prototype.forEach.call(root.querySelectorAll('[data-perk]'), function(b){
        b.addEventListener('click', function(){ d.perks.push(b.getAttribute('data-perk')); saveAdv(); root.innerHTML = ''; showAdvIntro(); });
      });
      var q = function(id, fn){ var e = document.getElementById(id); if(e) e.addEventListener('click', fn); };
      q('advNext', function(){ root.innerHTML = ''; showAdvIntro(); });
      q('advRetry', function(){ root.innerHTML = ''; showAdvIntro(); });
      q('advMenuBtn', function(){ root.innerHTML = ''; advRun = null; goToSetup(); openAdvMenu(); });
      q('advLeave', function(){ root.innerHTML = ''; advRun = null; goToSetup(); });
    }};
  }
  function advHudSync(){
    var hud = document.getElementById('advHud'); if(!hud) return;
    if(!state || !state.adv){ hud.hidden = true; return; }
    var a = state.adv, d = advRun ? advData() : null;
    hud.hidden = false;
    var txt = a.mode==='event' ? T('event.stage',{n:a.level}) : a.mode==='daily' ? T('daily.title') : (a.mode==='campaign' ? T('adv.hud.camp', {n:a.level}) : T('adv.hud.tower', {n:a.level, l:advLivesText(ADV.tower.lives)}));
    hud.innerHTML = '<span>'+txt+(immuneFinalEnabled()?' · '+T('event.goalShort'):'')+'</span>'+(a.boss ? '<b class="boss-tag">'+T('adv.boss')+'</b>' : '')+'<i>'+T('adv.hud.info')+'</i>';
  }
  function advInfoHTML(){
    var a = state.adv;
    return '<b>'+T('adv.title')+'</b>'+(immuneFinalEnabled()?'<p>'+T('event.goal')+'</p>':'')+(a.rules.length ? '<ul class="plist">'+advRulesHTML(a.rules)+'</ul>' : '')+'<ul class="plist">'+advPerksHTML(a.perks)+'</ul>';
  }
  document.getElementById('advHud').addEventListener('click', function(){
    if(!state || !state.adv) return;
    var root = document.getElementById('overlayRoot');
    root.innerHTML = '<div class="overlay" id="advInfo"><div class="modal adv-modal"><h3>'+T('adv.title')+'</h3>'+(immuneFinalEnabled()?'<p class="event-goal">'+T('event.goal')+'</p>':'')+
      (state.adv.rules.length ? '<h4>'+T('adv.bossRules')+'</h4><ul class="adv-list">'+advRulesHTML(state.adv.rules)+'</ul>' : '')+
      '<h4>'+T('adv.yourPerks')+'</h4><ul class="adv-list">'+advPerksHTML(state.adv.perks)+'</ul><button id="advInfoClose">'+T('help.close')+'</button></div></div>';
    document.getElementById('advInfoClose').addEventListener('click', function(){ root.innerHTML = ''; });
    document.getElementById('advInfo').addEventListener('click', function(e){ if(e.target.id==='advInfo') root.innerHTML = ''; });
  });

  /* ================= Reto diario y ranking opcional ================= */
  var DAILY_KEY = 'anticuerpos_daily', RANK_KEY = 'anticuerpos_rank';
  var DAILY_RULES = [['headStart'], ['purge'], ['armored'], ['doubleTurn'], ['hydra'], ['colossus','noProtect'], ['armored','purge'], ['hydra','purge']];
  function advRulesOf(prof){ return prof.rules ? prof.rules.slice() : (prof.boss ? BOSSES[prof.boss].rules.slice() : []); }
  function dayKey(d){ d = d || new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function yesterdayKey(){ var d = new Date(); d.setDate(d.getDate()-1); return dayKey(d); }
  function hashStr(s){ var h = 2166136261; for(var i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h>>>0; }
  function mulberry32(a){ return function(){ a |= 0; a = a+0x6D2B79F5|0; var t = Math.imul(a^a>>>15, 1|a); t = t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  /* el reto de hoy sale de la fecha: mismo mazo, rival, regla y ayuda para todo el mundo */
  function dailyDef(date){
    date=date||new Date();
    var key = dayKey(date), seed = hashStr('anticuerpos-'+key), r = mulberry32(seed), dow = date.getDay();
    var rules = DAILY_RULES[Math.floor(r()*DAILY_RULES.length)], perk = PERKS[Math.floor(r()*PERKS.length)], names = botNames();
    var perks = [perk]; if(rules.indexOf('headStart')>-1 && perk!=='seed') perks.push('seed');   /* si el rival empieza con ventaja, tú también */
    var easy = (dow>=1 && dow<=3) || rules.indexOf('headStart')>-1;   /* lunes a miércoles (y los días de ventaja), rival normal; el resto, difícil */
    return {key:key, seed:seed, rules:rules, perk:perk, perks:perks, turn:Math.floor(r()*2), avatar:Math.floor(r()*2), name:names[Math.floor(r()*names.length)],
      prof:{lv:easy ? 'normal' : 'hard', slip:easy ? .1 : .15, look:easy ? 0 : .25, noise:4, boss:null, daily:true, rules:rules}};
  }
  var DAILY = (function(){
    var o = {lastWin:'', streak:0, best:0, wins:0};
    try{ var s = JSON.parse(localStorage.getItem(DAILY_KEY)||'{}'); Object.keys(o).forEach(function(k){ if(typeof s[k]===typeof o[k]) o[k] = s[k]; }); }catch(e){}
    return o;
  })();
  function saveDaily(){ try{ localStorage.setItem(DAILY_KEY, JSON.stringify(DAILY)); }catch(e){} rankSoon(); }
  function dailyStreak(){ return (DAILY.lastWin===dayKey() || DAILY.lastWin===yesterdayKey()) ? DAILY.streak : 0; }
  function dailyDone(){ return DAILY.lastWin===dayKey(); }
  /* apunta la victoria de hoy; devuelve true si es la primera de hoy (la que suma a la racha) */
  function dailyRecordWin(key){
    key=key||dayKey();
    // Una partida pertenece a la fecha que fijó su mazo, incluso si termina al día siguiente.
    if(DAILY.lastWin>=key) return false;
    var prev=new Date(key+'T12:00:00'); prev.setDate(prev.getDate()-1);
    DAILY.streak = (DAILY.lastWin===dayKey(prev) ? DAILY.streak : 0)+1;
    DAILY.best = Math.max(DAILY.best, DAILY.streak); DAILY.wins++; DAILY.lastWin = key;
    saveDaily(); return true;
  }
  function dailyEndBlock(iWon){
    var html = '', fresh = [];
    if(iWon){
      var first = dailyRecordWin(advRun.def.key); fresh = checkAchievements({});
      html = '<p class="adv-msg">'+T(advRun.def.key!==dayKey() ? (first?'daily.previousWon':'daily.previousAgain') : first ? 'daily.won' : 'daily.wonAgain', {n:DAILY.streak})+'</p>';
    } else html = '<p class="adv-msg">'+T('daily.lost')+'</p><button id="dlRetry">'+T('daily.retry')+'</button>';
    html += '<button class="modal-sound" id="advLeave">'+T('adv.exit')+'</button>';
    var ach = fresh.length ? '<div class="ach-new">'+fresh.map(function(id){ return '<span>★ '+T('ach.'+id+'.name')+'</span>'; }).join('')+'</div>' : '';
    return {html:ach+html, bind:function(root){
      var q = function(id, fn){ var e = document.getElementById(id); if(e) e.addEventListener('click', fn); };
      q('dlRetry', function(){ root.innerHTML = ''; showAdvIntro(); });
      q('advLeave', function(){ root.innerHTML = ''; advRun = null; goToSetup(); });
    }};
  }
  function openDailyMenu(){
    var root = document.getElementById('overlayRoot'), now=new Date(), def = dailyDef(now), done = DAILY.lastWin===def.key;
    var date = now.toLocaleDateString(getLang()==='es' ? 'es-ES' : 'en-GB', {weekday:'long', day:'numeric', month:'long'});
    root.innerHTML = '<div class="overlay" id="dailyMenu"><div class="modal adv-modal">'+
      '<h3>'+T('event.hub')+'</h3>'+
      '<div class="adv-card event-entry"><b>'+T('event.title')+'</b><small>'+T('event.short')+'</small><span class="adv-prog">'+T('event.progress',{n:eventProgress(weekKey())})+'</span><button id="weeklyGo">'+T('event.open')+'</button></div>'+
      '<h4>'+T('daily.title')+'</h4><p class="adv-intro">'+T('daily.intro')+'</p>'+
      '<div class="adv-card"><b>'+escapeHtml(date)+'</b><small>'+T('daily.rival', {n:escapeHtml(def.name)})+'</small>'+
        '<h4>'+T('daily.rules')+'</h4><ul class="adv-list">'+advRulesHTML(def.rules)+'</ul><h4>'+T('adv.yourPerks')+'</h4><ul class="adv-list">'+advPerksHTML(def.perks)+'</ul>'+
        '<span class="adv-prog">'+T(done ? 'daily.done' : 'daily.todo')+'</span>'+
        '<span class="adv-prog">'+T('daily.streak', {n:dailyStreak(), b:DAILY.best})+'</span>'+
        '<button id="dailyGo">'+T(done ? 'daily.again' : 'daily.play')+'</button></div>'+
      '<button class="modal-sound" id="dailyRank">'+T('rank.title')+'</button>'+
      '<button class="modal-sound" id="dailyClose">'+T('help.close')+'</button></div></div>';
    document.getElementById('dailyGo').addEventListener('click', function(){
      root.innerHTML = ''; var d = def;
      advRun = {mode:'daily', def:d, d:{level:1, lives:1, perks:d.perks.slice()}}; showAdvIntro();
    });
    document.getElementById('weeklyGo').addEventListener('click',openEventMenu);
    document.getElementById('dailyRank').addEventListener('click', function(){ openRanking('streak'); });
    document.getElementById('dailyClose').addEventListener('click', function(){ root.innerHTML = ''; });
    document.getElementById('dailyMenu').addEventListener('click', function(e){ if(e.target.id==='dailyMenu') root.innerHTML = ''; });
  }
  document.getElementById('btnDaily').addEventListener('click', function(){ Sfx.play('tap'); openDailyMenu(); });
  function refreshDailyButton(){ var b = document.getElementById('btnDaily'); if(b) b.classList.toggle('new', !dailyDone()||eventProgress(weekKey())<3); }

  /* ================= Torneo semanal (solo local) ================= */
  var EVENT_KEY='anticuerpos_weekly_v1';
  function isChallengeMode(mode){return mode==='daily'||mode==='event';}
  function weekKey(date){
    var d=new Date((date||new Date()).getTime()); d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return dayKey(d);
  }
  function validEventProgress(v){
    if(!v||typeof v.week!=='string'||!Number.isInteger(v.cleared)||v.cleared<0||v.cleared>3)return false;
    if(v.week==='')return v.cleared===0;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(v.week))return false;
    var d=new Date(v.week+'T12:00:00');return !isNaN(d.getTime())&&dayKey(d)===v.week&&d.getDay()===1;
  }
  function loadEventProgress(){
    try{var v=JSON.parse(localStorage.getItem(EVENT_KEY));if(validEventProgress(v))return {week:v.week,cleared:v.cleared};}catch(e){}
    return {week:'',cleared:0};
  }
  var WEEKLY=loadEventProgress();
  function eventProgress(week){return WEEKLY.week===week?WEEKLY.cleared:0;}
  // Los perfiles son fijos por semana y ronda: sin ventajas por reiniciar, idioma o dispositivo.
  var EVENT_ROUNDS=[
    [{rules:['hydra'],perks:['seed','first_protect']},{rules:['purge'],perks:['hand','seed']},{rules:['headStart'],perks:['seed','first_protect']}],
    [{rules:['armored'],perks:['first_immune','hand','seed']},{rules:['doubleTurn'],perks:['seed','first_heal','hand']},{rules:['hydra','purge'],perks:['hand','second_wind','seed']}],
    [{rules:['colossus'],perks:['seed','first_heal','hand']},{rules:['armored','hydra'],perks:['first_immune','second_wind','seed']},{rules:['doubleTurn','purge'],perks:['hand','first_protect','seed']}]
  ];
  function eventDef(week,stage){
    var key='weekly-v1:'+week+':'+stage, seed=hashStr(key), r=mulberry32(seed);
    var variant=EVENT_ROUNDS[stage-1][Math.floor(r()*EVENT_ROUNDS[stage-1].length)];
    var order=shuffle([0,1,2,3],mulberry32(hashStr('rivals:'+week))), id=order[stage-1];
    return {week:week,key:key,seed:seed,goal:stage===3?'immune3':null,rules:variant.rules.slice(),perks:variant.perks.slice(),turn:Math.floor(r()*2),avatar:id%2,name:botNames()[id],
      prof:{lv:stage===3?'hard':'normal',slip:stage===1?.32:stage===2?.16:.06,look:0,noise:4,boss:null,daily:true,rules:variant.rules.slice()}};
  }
  function eventRecordWin(week,stage){
    if(!validEventProgress({week:week,cleared:stage})||stage<1||WEEKLY.week>week||stage!==eventProgress(week)+1)return 'unchanged';
    var next={week:week,cleared:stage};
    try{localStorage.setItem(EVENT_KEY,JSON.stringify(next));}catch(e){return 'storage';}
    WEEKLY=next; return 'saved';
  }
  function openEventStage(week,stage){
    if(week!==weekKey()){advRun=null;goToSetup();openEventMenu();return;}
    if(stage<1||stage>3||stage>eventProgress(week)+1)return;
    var d=eventDef(week,stage);
    advRun={mode:'event',def:d,d:{level:stage,lives:1,perks:d.perks.slice()}};
    showAdvIntro();
  }
  function eventEndBlock(won){
    var week=advRun.def.week,n=advRun.d.level,result=won?eventRecordWin(week,n):'lost', progress=eventProgress(week);
    if(result==='saved'&&n===3)checkAchievements({});
    var key=result==='storage'?'event.storage':!won?'event.loss':result==='unchanged'?'event.replayWin':n===3?'event.complete':'event.win';
    var html='<p class="adv-msg">'+T(key)+'</p><p class="adv-prog">'+T('event.progress',{n:progress})+'</p>';
    if(!won||result==='storage')html+='<button id="eventRetry">'+T('daily.retry')+'</button>';
    else if(n<3&&week===weekKey()&&progress>=n) html+='<button id="eventNext">'+T('event.next')+'</button>';
    html+='<button class="modal-sound" id="eventReturn">'+T('event.return')+'</button><button class="modal-sound" id="advLeave">'+T('adv.exit')+'</button>';
    return {html:html,bind:function(root){
      function q(id,fn){var e=document.getElementById(id);if(e)e.onclick=fn;}
      q('eventRetry',function(){root.innerHTML='';showAdvIntro();});
      q('eventNext',function(){openEventStage(week,n+1);});
      q('eventReturn',function(){root.innerHTML='';advRun=null;goToSetup();openEventMenu();});
      q('advLeave',function(){root.innerHTML='';advRun=null;goToSetup();});
    }};
  }
  function openEventMenu(){
    var root=document.getElementById('overlayRoot'),week=weekKey(),progress=eventProgress(week);
    var end=new Date(week+'T12:00:00');end.setDate(end.getDate()+6);
    function fmt(d){return d.toLocaleDateString(getLang()==='es'?'es-ES':'en-GB',{day:'numeric',month:'short',year:'numeric'});}
    root.innerHTML='<div class="overlay" id="eventMenu"><div class="modal adv-modal event-modal" role="dialog" aria-modal="true" aria-labelledby="eventHeading">'+
      '<h3 id="eventHeading">'+T('event.title')+'</h3><p class="adv-intro">'+fmt(new Date(week+'T12:00:00'))+' – '+fmt(end)+'</p>'+
      '<p class="adv-intro">'+T('event.intro')+'</p><div class="event-meter" role="progressbar" aria-label="'+escapeHtml(T('event.progress',{n:progress}))+'" aria-valuemin="0" aria-valuemax="3" aria-valuenow="'+progress+'">'+
      [1,2,3].map(function(n){return '<span'+(n<=progress?' class="cleared"':'')+'></span>';}).join('')+'</div><p class="adv-prog">'+T('event.progress',{n:progress})+'</p>'+
      [1,2,3].map(function(n){var d=eventDef(week,n),locked=n>progress+1;return '<section class="adv-card event-round"><div class="event-round-head"><b>'+T('event.stage',{n:n})+' · '+escapeHtml(d.name)+'</b><small>'+T(n<=progress?'event.cleared':locked?'event.locked':n===3?'adv.level.hard':'adv.level.normal')+'</small></div>'+
        '<p class="event-round-rules">'+d.rules.map(function(r){return T('adv.rule.'+r+'.name');}).join(' · ')+'</p>'+(d.goal?'<p class="event-round-rules">'+T('event.goal')+'</p>':'')+
        '<button data-week-stage="'+n+'"'+(locked?' disabled':'')+'>'+T(locked?'event.locked':n<=progress?'daily.again':'event.play')+'</button></section>';}).join('')+
      '<p class="adv-intro">'+T('event.local')+'</p><button id="eventBack" class="modal-sound">'+T('event.back')+'</button><button id="eventClose" class="modal-sound">'+T('help.close')+'</button></div></div>';
    Array.prototype.forEach.call(root.querySelectorAll('[data-week-stage]'),function(b){b.onclick=function(){openEventStage(week,Number(b.getAttribute('data-week-stage')));};});
    document.getElementById('eventBack').onclick=openDailyMenu;
    function close(){root.innerHTML='';document.getElementById('btnDaily').focus();}
    document.getElementById('eventClose').onclick=close;
    document.getElementById('eventMenu').onclick=function(e){if(e.target.id==='eventMenu')close();};
    document.getElementById('eventMenu').onkeydown=function(e){if(e.key==='Escape'){e.preventDefault();close();}};
    root.querySelector('[data-week-stage]:not([disabled])').focus({preventScroll:true});
  }
  refreshDailyButton();

  /* Copias portátiles del progreso local. No incluyen apodos, salas ni credenciales. */
  function makeProgressBackup(){
    var stats=JSON.parse(JSON.stringify(STATS)); delete stats.rewarded;
    return {format:'anticuerpos-progress',version:1,stats:stats,adventure:JSON.parse(JSON.stringify(ADV)),
      daily:JSON.parse(JSON.stringify(DAILY)),weekly:JSON.parse(JSON.stringify(WEEKLY)),tutorial:tutDone()};
  }
  function parseProgressBackup(raw){
    function fail(){ throw new Error('INVALID_PROGRESS_BACKUP'); }
    function obj(v){ if(!v || typeof v!=='object' || Array.isArray(v)) fail();return v; }
    function number(v,min,max){ if(!Number.isSafeInteger(v)||v<min||v>max)fail();return v; }
    function bool(v){ if(typeof v!=='boolean')fail();return v; }
    function perks(v){ if(!Array.isArray(v)||v.length>PERKS.length||v.some(function(p){return PERKS.indexOf(p)<0;})||new Set(v).size!==v.length)fail();return v.slice(); }
    if(typeof raw!=='string'||raw.length>65536)fail();
    var b=obj(JSON.parse(raw));
    if(b.format!=='anticuerpos-progress'||b.version!==1)fail();
    var stats=obj(b.stats), clean=freshStats();
    Object.keys(clean).forEach(function(k){
      if(typeof clean[k]==='number') clean[k]=number(stats[k],0,1000000000);
    });
    if(mats.indexOf(stats.mat)<0||mats.indexOf(stats.mat)>=playerLevel(clean.xp))fail();
    clean.mat=stats.mat;
    ['doctor','doctorWins'].forEach(function(k){
      if(!Array.isArray(stats[k])||stats[k].length!==4)fail();
      clean[k]=stats[k].map(function(v){return number(v,0,1000000000);});
    });
    var ach=obj(stats.ach), allowed=ACHIEVEMENTS.map(function(a){return a.id;});
    Object.keys(ach).forEach(function(k){if(allowed.indexOf(k)<0)fail(); clean.ach[k]=number(ach[k],1,8640000000000000);});
    // No exportar ni importar identificadores de partidas online. Mantener el deduplicador local.
    clean.rewarded=STATS.rewarded.slice();
    var adv=obj(b.adventure),camp=obj(adv.camp),tower=obj(adv.tower),daily=obj(b.daily);
    if(typeof daily.lastWin!=='string'||(daily.lastWin!==''&&!/^\d{4}-\d{2}-\d{2}$/.test(daily.lastWin)))fail();
    if(b.weekly!==undefined&&!validEventProgress(b.weekly))fail();
    var weekly=b.weekly===undefined?WEEKLY:{week:b.weekly.week,cleared:b.weekly.cleared};
    var hasCollection=stats.collected!==undefined||stats.cardBack!==undefined||stats.title!==undefined;
    if(hasCollection){
      if(!Array.isArray(stats.collected)||stats.collected.length>COLLECTION.length||new Set(stats.collected).size!==stats.collected.length||
        stats.collected.some(function(id){return !COLLECTION.some(function(item){return item.id===id;});})||
        !COLLECTION.some(function(item){return item.kind==='back'&&item.id===stats.cardBack;})||
        !COLLECTION.some(function(item){return item.kind==='title'&&item.id===stats.title;}))fail();
      clean.collected=stats.collected.slice();clean.cardBack=stats.cardBack;clean.title=stats.title;
      normalizeCollection(clean,weekly);
      if(clean.cardBack!==stats.cardBack||clean.title!==stats.title)fail();
    }else{
      // Las copias anteriores a la colección no borran cosméticos ya conseguidos.
      clean.collected=STATS.collected.slice();clean.cardBack=STATS.cardBack;clean.title=STATS.title;
      normalizeCollection(clean,weekly);
    }
    return {stats:clean,weekly:weekly,adventure:{camp:{level:number(camp.level,1,CAMP.length),perks:perks(camp.perks)},
      tower:{level:number(tower.level,1,1000000000),lives:number(tower.lives,1,3),perks:perks(tower.perks)},
      campDone:bool(adv.campDone),bosses:number(adv.bosses,0,1000000000),
      towerRecord:number(adv.towerRecord,0,1000000000),campBest:number(adv.campBest,0,CAMP.length)},
      daily:{lastWin:daily.lastWin,streak:number(daily.streak,0,1000000000),best:number(daily.best,0,1000000000),wins:number(daily.wins,0,1000000000)},tutorial:bool(b.tutorial)};
  }
  function restoreProgressBackup(raw){
    var b=parseProgressBackup(raw), previous=JSON.stringify(makeProgressBackup());
    var old={}; var values={'anticuerpos_stats':JSON.stringify(b.stats),'anticuerpos_adv':JSON.stringify(b.adventure),
      'anticuerpos_daily':JSON.stringify(b.daily),'anticuerpos_weekly_v1':JSON.stringify(b.weekly),'anticuerpos_tut':b.tutorial?'1':'0','anticuerpos_previous_backup':previous};
    Object.keys(values).forEach(function(k){old[k]=localStorage.getItem(k);});
    try{Object.keys(values).forEach(function(k){localStorage.setItem(k,values[k]);});}
    catch(e){
      Object.keys(old).forEach(function(k){try{if(old[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[k]);}catch(ignore){}});
      throw e;
    }
    if(statsWriteTimer!==null){ clearTimeout(statsWriteTimer);statsWriteTimer=null; }
    STATS=b.stats; ADV=b.adventure; DAILY=b.daily; WEEKLY=b.weekly;
  }
  function showBackupPanel(){
    var root=document.getElementById('overlayRoot');
    root.innerHTML='<div class="overlay" id="backupOverlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="backupHeading">'+
      '<h3 id="backupHeading">'+T('backup.title')+'</h3><p class="backup-note">'+T('backup.desc')+'</p>'+
      '<textarea id="backupText" class="backup-text" aria-label="'+escapeHtml(T('backup.text'))+'"></textarea>'+
      '<p id="backupStatus" role="status" class="backup-note"></p><button id="backupCopy">'+T('backup.copy')+'</button>'+
      '<button class="modal-sound" id="backupImport">'+T('backup.restore')+'</button>'+
      '<button class="modal-sound" id="backupPrevious">'+T('backup.previous')+'</button>'+
      '<button class="modal-sound" id="backupClose">'+T('help.close')+'</button></div></div>';
    var input=document.getElementById('backupText'), status=document.getElementById('backupStatus');
    input.value=JSON.stringify(makeProgressBackup());
    function restore(raw){
      if(!raw){status.textContent=T('backup.none');return;}
      try{parseProgressBackup(raw);}catch(e){status.textContent=T('backup.invalid');return;}
      if(!window.confirm(T('backup.confirm')))return;
      try{restoreProgressBackup(raw);refreshProgress();refreshTutorialButton();refreshDailyButton();input.value=JSON.stringify(makeProgressBackup());status.textContent=T('backup.restored');}
      catch(e){status.textContent=T('backup.storageError');}
    }
    document.getElementById('backupCopy').onclick=function(){
      input.focus();input.select();
      if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(input.value).then(function(){status.textContent=T('backup.copied');},function(){status.textContent=T('backup.manual');});
      else status.textContent=T('backup.manual');
    };
    document.getElementById('backupImport').onclick=function(){restore(input.value);};
    document.getElementById('backupPrevious').onclick=function(){try{restore(localStorage.getItem('anticuerpos_previous_backup'));}catch(e){status.textContent=T('backup.storageError');}};
    document.getElementById('backupClose').onclick=showStats;
    document.getElementById('backupOverlay').onclick=function(e){if(e.target.id==='backupOverlay')showStats();};
  }

  /* ---- Ranking: opcional, con apodo; un documento por jugador en Firestore (ranking/{uid}) ---- */
  var RANK = (function(){
    var o = {on:false, name:''};
    try{ var s = JSON.parse(localStorage.getItem(RANK_KEY)||'{}'); if(s.on && typeof s.name==='string'){ o.on = true; o.name = s.name; } }catch(e){}
    return o;
  })();
  function saveRank(){ try{ localStorage.setItem(RANK_KEY, JSON.stringify(RANK)); }catch(e){} }
  function rankClean(s){
    s = String(s||'').replace(/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ _-]/g, '').replace(/\s+/g, ' ').trim();
    return (s.length>=3 && s.length<=14) ? s : null;
  }
  var rankTimer = null;
  function rankSoon(){ if(!RANK.on) return; clearTimeout(rankTimer); rankTimer = setTimeout(function(){ rankSync().catch(function(){}); }, 1500); }
  var rankPending = null, rankLeaving = false;
  window.addEventListener('online', rankSoon);
  function rankSync(){
    if(!RANK.on || rankLeaving) return Promise.resolve();
    if(rankPending) return rankPending;
    if(nickBlocked(RANK.name)){ RANK = {on:false, name:''}; saveRank(); return Promise.resolve(); }
    var db = ensureFirebase(); if(!db) return Promise.reject(new Error(T('online.notConfigured')));
    var profile = RANK;
    rankPending = ensureAuth().then(function(uid){
      var ref = db.collection('ranking').doc(uid);
      // Cada transacción vuelve a leer el récord por si cambió desde otro dispositivo.
      function step(remaining){
        if(rankLeaving || profile!==RANK) return;
        return db.runTransaction(function(tx){
          return tx.get(ref).then(function(snap){
            if(rankLeaving || profile!==RANK) return;
            var old = snap.exists ? snap.data() : null;
            var tower = Math.max(old ? old.tower : 0, Math.min(99, Math.max(0, Math.floor(Number(ADV.towerRecord)||0))));
            var streak = Math.max(old ? old.streak : 0, Math.min(999, Math.max(0, Math.floor(Number(DAILY.best)||0))));
            if(old && old.name===profile.name && tower===old.tower && streak===old.streak) return;
            var nextTower = old ? Math.min(tower, old.tower+3) : tower;
            var nextStreak = old ? Math.min(streak, old.streak+3) : streak;
            tx.set(ref, {name:profile.name, tower:nextTower, streak:nextStreak, updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
            return nextTower<tower || nextStreak<streak;
          });
        }).then(function(more){
          if(!more || rankLeaving || profile!==RANK) return;
          if(remaining>1) return step(remaining-1);
          rankSoon(); // Las diferencias grandes siguen en segundo plano.
        });
      }
      return step(4);
    }).finally(function(){ rankPending = null; });
    return rankPending;
  }
  /* Denuncias: se guardan en reports/{tuUid_suUid} (las reglas solo dejan crearlas; se revisan en la consola de Firebase)
     y el apodo denunciado deja de verse en este dispositivo. */
  var HIDDEN_KEY = 'anticuerpos_rank_hidden';
  function rankHiddenList(){ try{ var a = JSON.parse(localStorage.getItem(HIDDEN_KEY)||'[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
  function rankHide(uid){ var a = rankHiddenList(); if(a.indexOf(uid)<0) a.push(uid); try{ localStorage.setItem(HIDDEN_KEY, JSON.stringify(a.slice(-300))); }catch(e){} }
  function rankReport(db, targetUid, name){
    return ensureAuth().then(function(me){
      return db.collection('reports').doc(me+'_'+targetUid).set({target:targetUid, name:String(name||'').slice(0,14), createdAt:firebase.firestore.FieldValue.serverTimestamp()});
    });
  }
  var FLAG_ICON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 21V4m0 0h10.5l-2 4 2 4H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function openRanking(tab){
    var root = document.getElementById('overlayRoot'); tab = tab==='streak' ? 'streak' : 'tower';
    var tabs = ['tower','streak'].map(function(t){ return '<button class="rank-tab'+(t===tab ? ' on' : '')+'" data-tab="'+t+'">'+T('rank.tab.'+t)+'</button>'; }).join('');
    var mine = RANK.on
      ? '<p class="adv-intro">'+T('rank.in', {n:escapeHtml(RANK.name)})+'</p><button class="modal-sound" id="rankLeave">'+T('rank.leave')+'</button>'
      : '<p class="adv-intro">'+T('rank.intro')+'</p><label class="rank-nick"><small>'+T('rank.nick')+'</small><input id="rankName" maxlength="14" autocomplete="off" value="'+escapeHtml(sanitizeName(document.getElementById('nameInput') ? document.getElementById('nameInput').value : ''))+'"></label><p class="rank-err" id="rankErr" role="alert" hidden></p><button id="rankJoin">'+T('rank.join')+'</button>';
    root.innerHTML = '<div class="overlay" id="rankOverlay"><div class="modal adv-modal"><h3>'+T('rank.title')+'</h3>'+
      '<p class="adv-intro">'+T('rank.unverified')+'</p><div class="rank-tabs">'+tabs+'</div><ol class="rank-list" id="rankList"><li class="rank-msg">'+T('rank.loading')+'</li></ol><p class="rank-note" id="rankNote" role="status" hidden></p>'+mine+
      '<button class="modal-sound" id="rankClose">'+T('help.close')+'</button></div></div>';
    Array.prototype.forEach.call(root.querySelectorAll('[data-tab]'), function(b){ b.addEventListener('click', function(){ openRanking(b.getAttribute('data-tab')); }); });
    document.getElementById('rankClose').addEventListener('click', function(){ root.innerHTML = ''; });
    document.getElementById('rankOverlay').addEventListener('click', function(e){ if(e.target.id==='rankOverlay') root.innerHTML = ''; });
    var list = document.getElementById('rankList'), db = ensureFirebase();
    var msg = function(k){ list.innerHTML = '<li class="rank-msg">'+T(k)+'</li>'; };
    if(!db){ msg('online.notConfigured'); }
    else {
      var field = tab, myUid = null;
      rankSync().catch(function(){}).then(function(){ return ensureAuth(); }).then(function(uid){
        myUid = uid; return db.collection('ranking').orderBy(field, 'desc').limit(20).get();
      }).then(function(snap){
        var hidden = rankHiddenList(), rows = [];
        snap.forEach(function(d){ var v = d.data(); if(v[field]>0 && hidden.indexOf(d.id)<0) rows.push({id:d.id, name:v.name, v:v[field]}); });
        if(!document.getElementById('rankList')) return;
        if(!rows.length){ msg('rank.empty'); return; }
        list.innerHTML = rows.map(function(r, i){
          return '<li'+(r.id===myUid ? ' class="me"' : '')+'><span>'+(i+1)+'</span><b>'+escapeHtml(nickBlocked(r.name) ? T('rank.hidden') : String(r.name||'?'))+(r.id===myUid ? ' <em>'+T('rank.you')+'</em>' : '')+'</b><i>'+T('rank.unit.'+field, {n:r.v})+'</i>'+(r.id===myUid ? '' : '<button class="rank-flag" data-uid="'+escapeHtml(r.id)+'" aria-label="'+escapeHtml(T('rank.report'))+'" title="'+escapeHtml(T('rank.report'))+'">'+FLAG_ICON+'</button>')+'</li>';
        }).join('');
        list.onclick = function(e){
          var btn = e.target.closest ? e.target.closest('.rank-flag') : null; if(!btn) return;
          var uid = btn.getAttribute('data-uid'), row = rows.find(function(x){ return x.id===uid; });
          if(!row || !window.confirm(T('rank.reportConfirm', {n:nickBlocked(row.name) ? T('rank.hidden') : String(row.name||'?')}))) return;
          var note = document.getElementById('rankNote');
          btn.disabled = true;
          rankReport(db, uid, row.name).then(function(){
            rankHide(uid);
            var li = btn.closest('li'); if(li) li.remove();
            note.textContent = T('rank.reported'); note.hidden = false;
          }).catch(function(){ btn.disabled = false; note.textContent = T('rank.reportFail'); note.hidden = false; });
        };
      }).catch(function(){ if(document.getElementById('rankList')) msg('rank.err'); });
    }
    var join = document.getElementById('rankJoin');
    if(join) join.addEventListener('click', function(){
      var rawNm = document.getElementById('rankName').value, nm = rankClean(rawNm), err = document.getElementById('rankErr');
      /* el aviso va dentro de la ventana: toast() no se muestra con una ventana abierta */
      var fail = function(k){ err.textContent = T(k); err.hidden = false; };
      if(!nm){ fail('rank.nickBad'); return; }
      if(nickBlocked(rawNm) || nickBlocked(nm)){ fail('rank.nickBlocked'); return; }
      err.hidden = true;
      join.disabled = true; RANK = {on:true, name:nm};
      rankSync().then(function(){ saveRank(); toast(T('rank.joined', {n:nm})); openRanking(tab); })
        .catch(function(e){ RANK = {on:false, name:''}; join.disabled = false; toast(T('online.syncFail', {m:e.message})); });
    });
    var leave = document.getElementById('rankLeave');
    if(leave) leave.addEventListener('click', function(){
      if(!window.confirm(T('rank.leaveConfirm'))) return;
      if(rankLeaving || !db) return;
      rankLeaving = true;
      clearTimeout(rankTimer);
      Promise.resolve(rankPending).catch(function(){}).then(ensureAuth).then(function(uid){ return db.collection('ranking').doc(uid).delete(); }).then(function(){
        rankLeaving = false; RANK = {on:false, name:''}; saveRank(); openRanking(tab);
      }).catch(function(e){ rankLeaving = false; toast(T('online.syncFail', {m:e.message})); });
    });
  }

  /* ================= Aviso de turno, destello de borde y marca de lo que acaba de tocar un rival ================= */
  function showBanner(html, kind){
    if(document.getElementById('doctorProfileOverlay'))return;
    var b = document.getElementById('turnBanner'); if(!b) return;
    b.className = 'turn-banner '+(kind||''); b.innerHTML = html; b.hidden = false;
    clearTimeout(b._h);
    if(window.Element && Element.prototype.animate && !reduceMotion){
      b.getAnimations().forEach(function(a){ a.cancel(); });
      b.animate([
        {transform:'translate(-50%,-14px) scale(.92)', opacity:0},
        {transform:'translate(-50%,0) scale(1)', opacity:1, offset:.18},
        {transform:'translate(-50%,0) scale(1)', opacity:1, offset:.78},
        {transform:'translate(-50%,-8px) scale(.98)', opacity:0}
      ], {duration:1500, easing:'ease-out'});
    }
    b._h = setTimeout(function(){ b.hidden = true; }, 1500);
  }
  function edgeGlow(kind){
    var g = document.getElementById('edgeGlow');
    if(!g || reduceMotion || !g.animate) return;
    g.className = kind || 'me';
    g.animate([{opacity:0},{opacity:1, offset:.25},{opacity:0}], {duration:900, easing:'ease-out'});
  }
  var touched = {};   /* 'dueño:color' -> {until, by}: lo que acaba de cambiar un rival */
  function markTouched(key, by){ touched[key] = {until:Date.now()+2600, by:by}; }
  function touchInfo(key){
    var t = touched[key]; if(!t) return null;
    if(t.until<Date.now()){ delete touched[key]; return null; }
    return t;
  }
  function moodOf(p){
    var hit = COLORS.some(function(c){ var t = touchInfo(p.id+':'+c); return t && t.by!==p.id; });
    if(hit) return 'scared';
    var ok = 0, inf = 0;
    COLORS.forEach(function(c){ var o = p.board[c]; if(o){ if(o.status==='infected') inf++; else ok++; } });
    return ok>=3 ? 'happy' : (inf>=2 ? 'scared' : 'neutral');
  }
  /* Escenarios animados. Solo se crea la capa del escenario elegido. */
  function sceneLayer(mat){
    var layer=document.createElement('div');
    layer.className='ambient';
    layer.setAttribute('aria-hidden','true');
    var seed=316, visualCount=0;
    function random(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n);}
    function add(kind,x,y,size,period,phase,art){
      if(GRAPHICS==='balanced' && visualCount++%2===1) return;
      var el=document.createElement('span');
      el.className='sc-'+kind;
      el.style.cssText='left:'+x+'%;top:'+y+'%;width:'+size+'px;--period:'+period+'s;--phase:-'+phase+'s';
      if(art) el.innerHTML=art;
      layer.appendChild(el);
    }
    function svg(body){return '<svg viewBox="0 0 100 60" fill="none">'+body+'</svg>';}
    function bubbles(x,y,n,kind){
      for(var i=0;i<n;i++) add(kind,x+random(7)-3,y,4+random(9),4+random(5),i*2.7+random(3));
    }
    var i;
    if(mat==='classic'){
      add('pulse',0,0,0,5,1,'<svg viewBox="0 0 400 500" preserveAspectRatio="none"><path stroke="#008889" stroke-width="4" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray="14 86" d="M0 275H58L68 258 83 306 99 230 114 275H400"/></svg>');
      for(i=0;i<5;i++) bubbles(8+i*22,69,3,'vapor');
      for(i=0;i<3;i++) add('cell',4+i*39,19+i*16,31+random(20),9+i,3*i);
    }else if(mat==='lagoon'){
      add('light',0,0,0,10,3);
      for(i=0;i<4;i++) bubbles(5+i*28,95,5,'bubble');
      for(i=0;i<6;i++) add('fish',108,44+(i%3)*6+(i>2?19:0),32+random(19),i<3?17:24,i<3?5+i*1.6:16+(i-3)*2,
        svg('<path class="fin" d="M67 30Q83 14 98 11L93 30L98 48Q80 44 67 30" fill="#ffb24c"/><path d="M3 30Q34-7 77 30Q32 69 3 30" fill="'+(i%2?'#ff855e':'#ffce61')+'" stroke="#b85145" stroke-width="2"/><path d="M31 14Q23 30 31 46M54 16Q46 30 54 44" stroke="#fff9df" stroke-width="6"/><circle cx="17" cy="27" r="4" fill="#123255"/>'));
    }else if(mat==='iris'){
      for(i=0;i<14;i++) add('petal',106,8+random(66),6+random(7),12+random(10),random(21));
      for(i=0;i<4;i++) add('butterfly',8+i*24,42+random(30),24+random(14),8+i,2*i,
        svg('<g class="wings" fill="'+(i%2?'#fff5b0':'#ffb4e1')+'" stroke="#7b467e" stroke-width="3"><path d="M50 32C-3-31-7 39 22 35C6 54 43 70 50 32ZM50 32C103-31 107 39 78 35C94 54 57 70 50 32Z"/></g><path d="M50 43V26L44 19M50 26L56 19" stroke="#512451" stroke-width="4" stroke-linecap="round"/>'));
    }else if(mat==='sunset'){
      for(i=0;i<5;i++) add('gull',-15,18+i*5,25+random(17),28,5+i*1.75,svg('<path class="gull-wing" d="M4 13Q36 12 50 42Q66 12 96 13" stroke="#572e54" stroke-width="6" stroke-linecap="round"/>'));
      for(i=0;i<17;i++) add('glint',9+random(28),56+random(18),10+random(34),2+random(5),random(8));
      add('boat',-24,54,60,44,22,svg('<path fill="#522f56" d="M8 48H93L76 59H27ZM50 1V46H47Z"/><path fill="#fff2c5" d="M44 4L15 44H44ZM54 13V44H80Z"/>'));
    }else if(mat==='forest'){
      for(i=0;i<19;i++) add('fly',random(98),36+random(53),3+random(5),5+random(8),random(10));
      for(i=0;i<8;i++) add('leaf',random(109),-5,10+random(8),14+random(10),random(22));
      add('light',0,0,0,15,4);
    }else if(mat==='cosmos'){
      add('aurora',0,0,0,17,7);
      for(i=0;i<17;i++) add('star',random(99),6+random(83),5+random(9),3+random(5),random(7));
      for(i=0;i<3;i++) add('meteor',110,4+i*17,95,18,3+i*6);
      add('satellite',-20,55,52,32,12,svg('<g transform="rotate(-16 50 30)"><path fill="#4975c9" stroke="#caf5ff" stroke-width="2" d="M2 19H36V42H2ZM64 19H98V42H64Z"/><path stroke="#caf5ff" d="M13 19V42M24 19V42M75 19V42M86 19V42M2 30H98"/><rect x="36" y="12" width="28" height="36" rx="6" fill="#ffd47f"/><circle cx="50" cy="29" r="9" fill="#102b55" stroke="white" stroke-width="3"/></g>'));
    }
    return layer;
  }
  function updateScene(game,mat){
    var quality=reduceMotion?'static':GRAPHICS, prior=game.querySelector('.ambient');
    if(game.dataset.mat===mat && game.dataset.sceneQuality===quality && (quality==='static'?!prior:!!prior)) return;
    game.dataset.mat=mat; game.dataset.sceneQuality=quality;
    if(prior) prior.remove();
    if(quality!=='static') game.prepend(sceneLayer(mat));
  }
  /* Una onda por jugada. Se dibuja bajo el tablero, sobre el paisaje. */
  var sceneMotions = {
    classic:['.sc-cell,.sc-vapor','M-8 0H-3L0-6L3 5L5 0H9'],
    lagoon:['.sc-fish,.sc-bubble','M-8 1Q-4-5 0 1T8 1M-6 5Q-3 1 0 5T6 5'],
    iris:['.sc-butterfly,.sc-petal','M0 5Q-10-2-3-7Q5-3 0 5ZM0 5Q0-4 8-3Q9 4 0 5Z'],
    sunset:['.sc-gull,.sc-glint,.sc-boat','M-8 3H8M-5 0A5 5 0 0 1 5 0M-3 6H3'],
    forest:['.sc-fly,.sc-leaf','M-6 5Q-9-5 7-7Q8 7-6 5L2-2'],
    cosmos:['.sc-star,.sc-satellite','M0-8L2-2L8 0L2 2L0 8L-2 2L-8 0L-2-2Z']
  };
  var sceneColors={place:'#86edff',infect:'#d859fa',cure:'#21efbd',shield:'#5bb7ff',immune:'#ffdc60',weaken:'#e6ab55',destroy:'#ff705b'};
  function reactToPlay(game,ch,rect){
    var layer=game.querySelector('.ambient'), motion=sceneMotions[game.dataset.mat];
    if(GRAPHICS!=='high' || !layer || !motion || game.hidden || document.hidden || document.documentElement.hasAttribute('data-rm') ||
       window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.Element.prototype.animate) return;
    var bounds=layer.getBoundingClientRect();
    if(!bounds.width || !bounds.height) return;
    var x=rect.left+rect.width/2-bounds.left, y=rect.top+rect.height/2-bounds.top;
    var kind=ch.type==='shield' && ch.to==='immune'?'immune':ch.type;
    var bad=kind==='infect'||kind==='destroy'||kind==='weaken', guarded=kind==='shield'||kind==='immune';
    var color=sceneColors[kind], radius=Math.min(210,bounds.width*.4);
    var old=layer.querySelector('.reaction');
    if(old) old.remove();
    var fx=document.createElement('div');
    fx.className='reaction rx-'+kind;
    fx.style.cssText='left:'+x+'px;top:'+y+'px;--glow:'+color;
    var shield='<path d="M0-40L32-29V-6Q32 21 0 40Q-32 21-32-6V-29Z" fill="currentColor" fill-opacity=".29" stroke="white" stroke-width="2"/><path d="M-14-2L-3 10L16-12" stroke="white" stroke-width="6" fill="none"/>';
    var shape=guarded?shield:'<circle r="38" fill="none" stroke="currentColor" stroke-width="2"/><circle r="35" fill="none" stroke="white" stroke-opacity=".65"/>';
    fx.innerHTML='<div class="rx-aura"></div><svg class="rx-wave" viewBox="-45 -45 90 90">'+shape+'</svg>';
    for(var i=0;i<12;i++){
      var a=i*Math.PI/6, distance=radius*(i%2 ? .78 : 1);
      var piece=document.createElement('b');
      piece.style.cssText='--tx:'+Math.round(Math.cos(a)*distance)+'px;--ty:'+Math.round(Math.sin(a)*distance)+'px;--lag:'+(i%3)*65+'ms';
      if(i%2===0) piece.innerHTML='<svg viewBox="-10 -10 20 20"><path d="'+motion[1]+'" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      else piece.className='rx-spark';
      fx.appendChild(piece);
    }
    layer.appendChild(fx);
    setTimeout(function(){fx.remove();},1550);
    // Desplazamiento independiente de la animación continua de cada elemento.
    var offsets={classic:[14,-32],lagoon:[-50,-14],iris:[22,-38],sunset:[27,-12],forest:[12,-33],cosmos:[21,-18]};
    var v=offsets[game.dataset.mat];
    var nodes=layer.querySelectorAll(motion[0]);
    for(var n=0;n<nodes.length && n<12;n++){
      var dx=bad?(n%2?34:-34):v[0], dy=bad?17:v[1];
      nodes[n].animate([{translate:'0px 0px'},{translate:dx+'px '+dy+'px',offset:.32},{translate:'0px 0px'}],
        {duration:1050,delay:(n%4)*40,easing:'ease-in-out'});
    }
  }
  /* Fin de las reacciones */
  var prevSlots = null, prevCounts = null, lastTurnSound = null, powerToastShown = false;
  var reduceMotion = false;
  applyA11y();
  function slotSnapshot(){
    var m = {};
    state.players.forEach(function(p){ COLORS.forEach(function(c){ var s = p.board[c]; m[p.id+':'+c] = s ? s.status + (barrierActive(s) ? '!' : '') : ''; }); });
    return m;
  }
  function slotEl(key){
    var i = key.lastIndexOf(':');
    return document.querySelector('[data-owner="'+key.slice(0,i)+'"][data-slot="'+key.slice(i+1)+'"]');
  }
  /* ---- Capa de efectos: cartas que vuelan, partículas y ondas (Web Animations; se omite con "reducir movimiento") ---- */
  var fxLayer = document.createElement('div'); fxLayer.id = 'fxLayer'; document.body.appendChild(fxLayer);
  var canFx = !!(window.Element && Element.prototype.animate);
  var prevLogKey = null,fxEpoch=0,FX_LIMIT=48;
  function clearPlayFx(){
    fxEpoch++;
    if(fxLayer){
      Array.prototype.forEach.call(fxLayer.children,function(el){if(el.getAnimations)el.getAnimations().forEach(function(a){a.cancel();});});
      fxLayer.innerHTML='';
    }
    var reaction=document.querySelector('#screenGame .reaction');if(reaction)reaction.remove();
  }
  function fxRoom(){return fxLayer.children.length<FX_LIMIT;}
  function fxDone(el, anim){
    var timer=setTimeout(function(){el.remove();},1700);
    anim.onfinish=anim.oncancel=function(){clearTimeout(timer);el.remove();};
  }
  /* copia flotante de una carta (a partir de su HTML) colocada sobre un rectángulo de la pantalla */
  function cardGhost(html, rect){
    var g = document.createElement('div'); g.className = 'fly-real'; g.setAttribute('aria-hidden','true');
    g.style.cssText = 'left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px';
    g.innerHTML = html;
    var c = g.firstElementChild;
    if(c){
      c.classList.remove('selected','marked','enter','tut-hl');
      c.removeAttribute('data-card-id'); c.tabIndex=-1; c.setAttribute('aria-hidden','true');
      c.style.cssText += ';transform:none;margin:0;width:100%;height:100%;min-height:0;';
    }
    fxLayer.appendChild(g);
    return g;
  }
  /* la carta jugada viaja hasta su destino: se agranda un instante y se encoge al llegar */
  function flyRealCard(html, from, to){
    if(!canFx || !html || !from || !fxRoom()) return;
    var g = cardGhost(html, from);
    var fx = from.left+from.width/2, fy = from.top+from.height/2;
    var mx = (to.x-fx)*.28, my = (to.y-fy)*.28 - 26;
    var a = g.animate([
      {transform:'translate(0,0) scale(1) rotate(0deg)', opacity:1, offset:0, easing:'cubic-bezier(.3,0,.2,1)'},
      {transform:'translate('+mx.toFixed(1)+'px,'+my.toFixed(1)+'px) scale(1.16) rotate(-4deg)', opacity:1, offset:.3, easing:'cubic-bezier(.5,0,.2,1)'},
      {transform:'translate('+(to.x-fx).toFixed(1)+'px,'+(to.y-fy).toFixed(1)+'px) scale(.34) rotate(7deg)', opacity:.2, offset:1}
    ], {duration:720});
    fxDone(g, a);
  }
  var FXCFG = {
    place:   {n:7,  shape:'dot',   color:'var(--accent)',    spread:26, dur:540, ring:true},
    infect:  {n:11, shape:'drop',  color:'var(--treatment)', spread:40, dur:780, ring:true},
    cure:    {n:10, shape:'spark', color:'var(--ok)',        spread:28, rise:-38, dur:920, ring:true},
    vaccinate:{n:7,shape:'spark',color:'#3596db',spread:32,dur:660,ring:true},
    immune:  {n:12,shape:'spark',color:'#e4ae35',spread:43,dur:920,ring:true},
    barrier: {n:8,shape:'shield',color:'#21ada3',spread:33,dur:760,ring:true},
    weaken:  {n:8,shape:'shard',color:'#d89445',spread:34,dur:620,ring:true},
    revive:  {n:10,shape:'spark',color:'#59c6a5',spread:32,rise:-25,dur:840,ring:true},
    destroy: {n:13, shape:'shard', color:'var(--c-heart)',   spread:50, fall:34, dur:840, ring:false}
  };
  function burst(rect, kind, tint){
    var cfg = FXCFG[kind]; if(!cfg || !canFx || reduceMotion || document.hidden) return;
    var cx = rect.left+rect.width/2, cy = rect.top+rect.height/2, col = tint || cfg.color, i;
    if(cfg.ring&&fxRoom()){
      var r = document.createElement('i'); r.className = 'fxring';
      r.style.cssText = 'left:'+cx+'px;top:'+cy+'px;border-color:'+col;
      fxLayer.appendChild(r);
      fxDone(r, r.animate([{transform:'translate(-50%,-50%) scale(.5)', opacity:.85},{transform:'translate(-50%,-50%) scale(2.1)', opacity:0}], {duration:cfg.dur*.8, easing:'ease-out'}));
    }
    for(i=0;i<(GRAPHICS==='balanced'?Math.ceil(cfg.n/2):cfg.n)&&fxRoom();i++){
      var p = document.createElement('i'); p.className = 'fxp '+cfg.shape;
      p.style.cssText = 'left:'+cx+'px;top:'+cy+'px;background:'+col;
      fxLayer.appendChild(p);
      var ang = Math.random()*Math.PI*2, dist = cfg.spread*(.55+Math.random()*.7);
      var dx = Math.cos(ang)*dist, dy = Math.sin(ang)*dist + (cfg.rise||0) + (cfg.fall||0)*Math.random();
      fxDone(p, p.animate([
        {transform:'translate(-50%,-50%) scale(.3) rotate(0deg)', opacity:1},
        {transform:'translate(calc(-50% + '+dx.toFixed(1)+'px), calc(-50% + '+dy.toFixed(1)+'px)) scale(1) rotate('+Math.round(Math.random()*540-270)+'deg)', opacity:0}
      ], {duration:cfg.dur*(.8+Math.random()*.5), delay:Math.round(Math.random()*70), easing:'cubic-bezier(.15,.8,.3,1)', fill:'both'}));
    }
  }
  /* Cuarentena: una onda que recorre la mesa */
  function quarantineWave(){
    if(!canFx || reduceMotion || !fxRoom() || document.hidden) return;
    var t = document.querySelector('.table'), r = t ? t.getBoundingClientRect() : {left:innerWidth/2, top:innerHeight/2, width:0, height:0};
    var w = document.createElement('i'); w.className = 'fxwave';
    w.style.cssText = 'left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px';
    fxLayer.appendChild(w);
    fxDone(w, w.animate([{transform:'translate(-50%,-50%) scale(.2)', opacity:.7},{transform:'translate(-50%,-50%) scale(10)', opacity:0}], {duration:1000, easing:'cubic-bezier(.2,.6,.3,1)'}));
  }
  /* qué carta se ha jugado, según el registro (para dibujar la carta del rival, cuya mano es privada) */
  function cardForLog(entry){
    if(!entry || typeof entry==='string') return null;
    var c = entry.p && entry.p.c, k = entry.k;
    var tr = {barrier:'barrera', weaken:'inmuno', regen:'regen', epidemic:'epidemia', amputate:'amputacion', adrenaline:'adrenalina', anesthesia:'anestesia', campaign:'campana'};
    if(tr[k]) return {id:-1, type:'treatment', kind:tr[k]};
    if(k==='organ') return {id:-1, type:'organ', color:c};
    if(k==='infect' || k==='destroy' || k==='unvaccinate') return {id:-1, type:'virus', color:c};
    if(k==='heal' || k==='vaccinate' || k==='immunize') return {id:-1, type:'medicine', color:c};
    return null;
  }
  function handRects(){
    var m = {};
    document.querySelectorAll('#hand .card').forEach(function(c){ m[c.getAttribute('data-card-id')] = {rect:c.getBoundingClientRect(), html:c.outerHTML}; });
    return m;
  }
  // Comparar sólo el historial público. Se omiten entradas auxiliares de robo y turno.
  function publicPlayEntries(previous,log){
    var keys=log.map(function(entry){return JSON.stringify(entry);});
    if(!Array.isArray(previous))return {keys:keys,entries:[]};
    var overlap=Math.min(previous.length,keys.length);
    for(;overlap>0;overlap--){
      if(keys.slice(keys.length-overlap).every(function(k,i){return k===previous[i];}))break;
    }
    return {keys:keys,entries:log.slice(0,keys.length-overlap)};
  }
  function primaryPlay(entries){
    var actions=['organ','infect','destroy','unvaccinate','heal','vaccinate','immunize','barrier','weaken','regen','epidemic','amputate','adrenaline','anesthesia','campaign','discard','hydra','wind','glove','recover.organ','recover.virus','recover.medicine','recover.treatment'];
    return entries.find(function(e){return e&&(actions.indexOf(e.k)!==-1||String(e.k).indexOf('recover.')===0);})||entries.find(function(e){return e&&e.k==='power';})||null;
  }
  function playDeltas(prev,cur,action){
    if(!prev)return [];
    var list=[];
    Object.keys(cur).forEach(function(k){
      if(prev[k]===undefined||prev[k]===cur[k])return;
      var ps=prev[k].replace('!',''),cs=cur[k].replace('!',''),pb=prev[k].indexOf('!')>-1,cb=cur[k].indexOf('!')>-1,type;
      if(ps===cs){if(cb&&!pb)type='barrier';else return;} // Expirar no es un ataque.
      else if(!cs)type='destroy';
      else if(!ps)type='place';
      else if(cs==='infected')type='infect';
      else if(ps==='infected'&&cs==='healthy')type=action&&(action.k==='hydra'||action.k==='wind')?'revive':'cure';
      else if((ps==='immune'&&cs==='vaccinated')||(ps==='vaccinated'&&cs==='healthy')||(ps==='immune'&&cs==='healthy'))type='weaken';
      else if(cs==='immune')type='immune';
      else if(cs==='vaccinated')type='vaccinate';
      else type='cure';
      list.push({key:k,type:type,to:cs});
    });
    return list;
  }
  function topPlayChange(changes){
    var priorities=['destroy','infect','weaken','immune','barrier','vaccinate','revive','cure','place'];
    for(var i=0;i<priorities.length;i++){var found=changes.find(function(ch){return ch.type===priorities[i];});if(found)return found;}
    return null;
  }
  function playCue(action,top){
    var special={epidemic:'epidemic',anesthesia:'anesthesia',adrenaline:'adrenaline',campaign:'campaign',regen:'revive',hydra:'revive',wind:'revive',barrier:'barrier',weaken:'weaken',amputate:'destroy',discard:'discard',glove:'epidemic',power:'power'};
    if(action&&action.k.indexOf('recover.')===0)return 'recover';
    return action&&special[action.k]||top&&top.type||null;
  }
  function playBadge(rect,kind){
    if(!fxRoom()||!rect||!rect.width||reduceMotion||document.hidden)return;
    var el=document.createElement('span');el.className='play-badge fx-'+kind;el.setAttribute('aria-hidden','true');
    el.style.cssText='left:'+Math.max(58,Math.min(innerWidth-58,rect.left+rect.width/2))+'px;top:'+Math.max(38,rect.top-3)+'px';
    el.textContent=T('fx.'+kind);fxLayer.appendChild(el);
    fxDone(el,el.animate([{transform:'translate(-50%,8px) scale(.92)',opacity:0},{transform:'translate(-50%,0px) scale(1)',opacity:1,offset:.18},{transform:'translate(-50%,-6px)',opacity:1,offset:.73},{transform:'translate(-50%,-11px)',opacity:0}],{duration:880,easing:'ease-out'}));
  }
  function actionRect(action){
    if(action&&action.p){
      var id=action.p.oi||action.p.ai;
      if(id&&id===MY_ID){var my=document.getElementById('myBoard');if(my)return my.getBoundingClientRect();}
      // No mirar cartas privadas: los jugadores y sus posiciones son públicos.
      var idx=opponentsOf(me()).findIndex(function(p){return p.id===id;});
      var rival=document.querySelectorAll('.oppcard')[idx];if(rival)return rival.getBoundingClientRect();
    }
    var table=document.querySelector('.table');return table?table.getBoundingClientRect():null;
  }
  function animatePlays(before){
    var cur=slotSnapshot(),counts={deck:state.deck.length,discard:state.discard.length},prev=prevSlots,pc=prevCounts;
    prevSlots=cur;prevCounts=counts;
    var recent=publicPlayEntries(prevLogKey,state.log);prevLogKey=recent.keys;
    if(!prev||state.log.length<=1)return;
    var latest=primaryPlay(recent.entries),changes=playDeltas(prev,cur,latest),top=topPlayChange(changes),cue=playCue(latest,top);
    if(!latest&&!changes.length)return;
    if(cue)Sfx.play(cue);
    var animationScene=sceneSession,epoch=++fxEpoch,actor=latest&&latest.p&&latest.p.ai,from=null,html=null;
    function stillPlaying(){return state&&!state.over&&!document.hidden&&!reduceMotion&&sceneSession===animationScene&&fxEpoch===epoch;}
    if(actor&&changes.length<=6){
      changes.forEach(function(ch){
        markTouched(ch.key,actor);
        var te=slotEl(ch.key);if(te&&actor!==MY_ID)te.classList.add('touched');
        setTimeout(function(){if(sceneSession!==animationScene)return;var t2=slotEl(ch.key);if(t2&&!touchInfo(ch.key))t2.classList.remove('touched');},2700);
      });
      if(changes.length)setTimeout(function(){if(sceneSession===animationScene&&state&&!state.over)renderOpponents();},2750);
    }
    if(reduceMotion||!canFx||document.hidden||state.over)return;
    var handIds=me()?me().hand.map(function(c){return String(c.id);}):[],gone=Object.keys(before||{}).filter(function(id){return handIds.indexOf(id)<0;});
    if(latest&&latest.k!=='discard'&&latest.k.indexOf('recover.')!==0){
      if(actor===MY_ID&&gone.length){from=before[gone[0]].rect;html=before[gone[0]].html;}
      else if(actor&&actor!==MY_ID){
        var idx=opponentsOf(me()).findIndex(function(p){return p.id===actor;});
        var oc=document.querySelectorAll('.oppcard')[idx],synth=cardForLog(latest);
        if(oc&&synth){var orc=oc.getBoundingClientRect();from={left:orc.left+orc.width/2-52,top:orc.top+orc.height/2-70,width:104,height:146};html=cardHTML(synth,{});}
      }
    }
    if(changes.length&&changes.length<=6){
      var first=slotEl((top||changes[0]).key);
      if(html&&first){var r1=first.getBoundingClientRect();flyRealCard(html,from,{x:r1.left+r1.width/2,y:r1.top+r1.height/2});}
      changes.forEach(function(ch){
        setTimeout(function(){
          if(!stillPlaying())return;
          var el=slotEl(ch.key);if(!el)return;
          // Another action may have changed this organ before the animation arrived.
          if(slotSnapshot()[ch.key]!==cur[ch.key])return;
          var rect=el.getBoundingClientRect();
          if(!rect.width||rect.right<0||rect.left>innerWidth)return;
          var anim=ch.type==='vaccinate'||ch.type==='immune'||ch.type==='barrier'?'shield':ch.type==='revive'?'cure':ch.type;
          el.classList.add('anim-'+anim);burst(rect,ch.type,ch.type==='place'?(el.style.getPropertyValue('--slot-color').trim()||null):null);
          if(ch===top){
            playBadge(rect,cue||ch.type);
            var sceneType=ch.type==='immune'||ch.type==='vaccinate'||ch.type==='barrier'?'shield':ch.type==='revive'?'cure':ch.type;
            reactToPlay(document.getElementById('screenGame'),{type:sceneType,to:ch.to},rect);
          }
          setTimeout(function(){el.classList.remove('anim-'+anim);},900);
        },html?420:140);
      });
    }else if(latest&&cue&&cue!=='discard'){
      var rect=actionRect(latest);
      if(rect&&html)flyRealCard(html,from,{x:rect.left+rect.width/2,y:rect.top+rect.height/2});
      setTimeout(function(){if(!stillPlaying())return;var target=actionRect(latest);if(target){playBadge(target,cue);if(cue==='epidemic')quarantineWave();}},html?400:100);
    }
    if(pc){if(counts.discard>pc.discard)bump('discardPile');if(counts.deck<pc.deck)bump('drawPile');}
  }
  function bump(id){
    var el = document.getElementById(id); if(!el) return;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  function render(){
    if(!state) return;
    var before = reduceMotion || !canFx || document.hidden ? {} : handRects();
    /* aviso sonoro cuando pasa a ser tu turno */
    var turnMode=turnPresentation().mode, turnReady=turnMode==='mine'||turnMode==='rival';
    if(!turnReady){
      var banner=document.getElementById('turnBanner'), glow=document.getElementById('edgeGlow');
      if(banner && !banner.hidden){clearTimeout(banner._h);banner.hidden=true;}
      if(glow && glow.getAnimations) glow.getAnimations().forEach(function(a){a.cancel();});
    }
    if(state.turnCount!==lastTurnSound && turnReady){
      lastTurnSound = state.turnCount;
      if(state.log.length>1 && !state.over && !glovePending() && !TUTORIAL){
        var cp0 = currentPlayer(), lg0 = state.log[0], isPow = lg0 && typeof lg0==='object' && lg0.k==='power';
        if(isHumanTurn()){
          Sfx.play('turn');
          showBanner(isPow ? escapeHtml(logText(lg0)) : T('turn.you'), isPow ? 'power' : 'me');
          edgeGlow('me');
        } else if(cp0){
          showBanner((isPow ? escapeHtml(logText(lg0)) : avatarHTML(state.players.indexOf(cp0), 'neutral')+T('turn.of',{n:escapeHtml(cp0.name)})), isPow ? 'power' : 'rival');
          if(isPow) edgeGlow('power');
        }
      }
    }
    renderTopbar();
    renderOpponents();
    renderPiles();
    renderMyBoard();
    renderHand();
    renderActionBar();
    updateStatusLine();
    animatePlays(before);
    updateRaceMoments();
    tutorialSync();
    advHudSync();
    /* al empezar, recuerda qué doctor eres y cuál es tu poder */
    if(!powerToastShown && state.log.length<=1 && !state.over && me()){
      powerToastShown = true;
      var pwi = powerOf(me());
      toast(T('power.mine',{p:T('power.'+pwi+'.name'), d:powerDescription(pwi)}), 5200);
    }
  }
  /* No sustituir nodos si el contenido lógico es idéntico. Conserva el foco,
     los efectos en curso y evita que un latido online reconstruya todo el tablero. */
  function renderMarkup(el, html){
    if(el._acMarkup===html) return false;
    var focused=document.activeElement, key=null;
    if(focused && el.contains(focused)){
      if(focused.hasAttribute('data-slot')) key=['data-owner',focused.getAttribute('data-owner'),'data-slot',focused.getAttribute('data-slot')];
      else if(focused.hasAttribute('data-rival')) key=['data-rival',focused.getAttribute('data-rival')];
    }
    el.innerHTML=html; el._acMarkup=html;
    if(key){
      var restored=Array.from(el.querySelectorAll('button')).find(function(c){
        return c.getAttribute(key[0])===key[1] && (key.length===2 || c.getAttribute(key[2])===key[3]);
      });
      if(restored) restored.focus({preventScroll:true});
    }
    return true;
  }
  /* Una única fuente para los indicadores de turno, también durante reconexiones. */
  function turnPresentation(){
    if(state.over) return {mode:'over', syncing:false};
    var p=currentPlayer(), glove=glovePending(), mine=p.id===MY_ID;
    var syncing=GAME_MODE==='online' && (onlinePending || !onlineRoomFresh || (mine && !isHumanTurn() && !glove));
    return {mode:syncing || glove || (mine && !isHumanTurn())?'waiting':mine?'mine':'rival', syncing:syncing};
  }
  function renderTopbar(){
    var t=document.getElementById('turnIndicator'), p=currentPlayer(), info=turnPresentation();
    t.dataset.turn=info.mode;
    renderMarkup(t,info.mode==='over'?T('turn.over'):info.mode==='waiting'?T(info.syncing?'turn.syncing':'turn.waiting'):info.mode==='mine'?T('turn.you'):T('turn.of',{n:escapeHtml(p.name)}));
  }
  function renderOpponents(){
    var el = document.getElementById('opponents');
    var scrollLeft = el.scrollLeft;   /* evita que la lista salte al inicio al re-renderizar */
    var targets = (selection.cardId!==null && isHumanTurn()) ? selection.targets||[] : [];
    var selected=selectedRaceCard();
    var rivalActive=turnPresentation().mode==='rival' ? currentPlayer() : null;
    var markup = opponentsOf(me()).map(function(p){
      var active = p===rivalActive ? ' active' : '';
      var slots = COLORS.map(function(c){
        var targetable = targets.some(function(t){ return t.playerId===p.id && t.slot===c; });
        return slotHTML(p, c, {targetable:targetable,decisive:targetable&&selected?raceTargetKind(state,me(),selected,{playerId:p.id,slot:c}):''});
      }).join('');
      var personality=p.isBot && !TUTORIAL ? '<button class="rival-style ai-'+profileId(p)+'" data-rival="'+state.players.indexOf(p)+'"'+([1,2].includes(state.doctorRules)&&GAME_MODE==='local'&&!state.adv?' aria-haspopup="dialog"':'')+' aria-label="'+escapeHtml(p.name+' · '+T('ai.style.'+profileId(p)))+'">'+doctorMark(profileId(p))+T('ai.style.'+profileId(p))+' ›</button>' : '';
      var progress='';
      if(raceEnabled()){
        var n=readyCount(p),close=!state.over&&n===COLORS.length-1;
        var label=T(close?'race.nearLabel':'myBody.progress',{n:n});
        progress='<span class="rival-progress" data-close="'+close+'" aria-label="'+escapeHtml(label)+'" title="'+escapeHtml(label)+'">'+n+'/'+COLORS.length+(close?' !':'')+'</span>';
      }
      var handCount = p.hand ? p.hand.length : ((state.handCounts && state.handCounts[p.id]) || 0);
      var backs = ''; for(var b=0;b<handCount;b++) backs += '<span class="cardback"></span>';
      return '<div class="oppcard'+active+(p.isBot&&!TUTORIAL?' doctor-rival ai-'+profileId(p):'')+'"'+(active?' aria-current="true"':'')+'>'+
        '<div class="opphead"><div class="oppwho" title="'+escapeHtml(T('power.'+powerOf(p)+'.name')+': '+powerDescription(powerOf(p))+' · '+powerStatus(p))+'">'+avatarHTML(p.avatar!==undefined ? p.avatar : state.players.indexOf(p), moodOf(p), p.boss ? p.bossAvatar : undefined)+'<div class="rival-id"><div class="oppname">'+escapeHtml(p.name)+'</div>'+(GAME_MODE==='online'&&state.onlineProtocol===2&&!p.isBot?presenceBadge(p.id):'')+personality+'</div></div><div class="oppmetrics">'+progress+'<div class="opphand mono">'+backs+' '+handCount+'</div></div></div>'+
        '<div class="oppslots">'+slots+'</div>'+
      '</div>';
    }).join('');
    if(renderMarkup(el,markup)) el.scrollLeft = scrollLeft;
  }
  function renderPiles(){
    renderMarkup(document.getElementById('drawPile'),DECK_ICON+'<div class="pile-count mono">'+state.deck.length+'</div>');
    renderMarkup(document.getElementById('discardPile'),'<div class="pile-count mono" style="font-size:.9rem;">🗑</div><div class="pile-count mono">'+state.discard.length+'</div>');
    var logEl = document.getElementById('log');
    renderMarkup(logEl,state.log.slice(0,8).map(function(m,i){ return '<div class="log-line'+(i===0?' latest':'')+'">'+escapeHtml(logText(m))+'</div>'; }).join(''));
    /* avisa de lo que han hecho los demás, para no perderse jugadas rápidas de los bots */
    var latest = state.log[0];
    var latestKey = latest ? (typeof latest==='string' ? latest : JSON.stringify(latest)) : null;
    if(latest && latestKey!==lastLogShown){
      var mine = typeof latest==='string' ? (me() && latest.indexOf(me().name)===0) : !!(latest.p && latest.p.ai===MY_ID);
      if(lastLogShown!==null && !mine && !state.over) toast(logText(latest), 2600);
      lastLogShown = latestKey;
    }
  }
  function renderMyBoard(){
    var targets = (selection.cardId!==null && isHumanTurn()) ? selection.targets||[] : [];
    var el = document.getElementById('myBoard');
    var selected=selectedRaceCard();
    var progress=document.getElementById('bodyProgress');
    if(progress){var n=readyCount(me());progress.textContent=T('myBody.progress',{n:n});progress.dataset.complete=String(n===COLORS.length);progress.dataset.close=String(!!(raceEnabled()&&!state.over&&n===COLORS.length-1));}
    renderMarkup(el,COLORS.map(function(c){
      var targetable = targets.some(function(t){ return t.playerId===me().id && t.slot===c; });
      return slotHTML(me(), c, {targetable:targetable,decisive:targetable&&selected?raceTargetKind(state,me(),selected,{playerId:MY_ID,slot:c}):''});
    }).join(''));
  }
  function renderHand(){
    var el = document.getElementById('hand');
    var handKey=JSON.stringify([getLang(),me().hand,selection.cardId,discardMarks]);
    if(el._acHandKey===handKey && me().hand.every(function(c){return seenCardIds[c.id];})) return;
    el._acHandKey=handKey;
    var n = me().hand.length, step = n<=3 ? 3 : (n<=5 ? 2.2 : 1.4);   /* la mano se abre en abanico */
    var focused=el.contains(document.activeElement)?document.activeElement.getAttribute('data-card-id'):null;
    var scrollLeft=el.scrollLeft;
    el.innerHTML = me().hand.map(function(card, i){
      var selected = selection.cardId===card.id;
      var marked = discardMarks.indexOf(card.id)>-1;
      var enter = !seenCardIds[card.id];
      seenCardIds[card.id] = true;
      var off = i-(n-1)/2;
      return cardHTML(card, {selected:selected, marked:marked, enter:enter, rot:(off*step).toFixed(1), dy:(off*off*1.6).toFixed(1)});
    }).join('');
    fitHand(el);
    el.scrollLeft=scrollLeft;
    if(focused!==null){
      var restored=Array.from(el.children).find(function(c){return c.getAttribute('data-card-id')===focused;}) || el.firstElementChild;
      if(restored) restored.focus({preventScroll:true});
    }
    flyInNewCards(el);
  }
  /* Si no caben, se desplaza la mano sin ocultar títulos ni descripciones. */
  function fitHand(el){
    var cards=el.children, n=cards.length, cs=getComputedStyle(el);
    var gap=parseFloat(cs.columnGap)||0;
    var avail=el.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
    var width=Array.from(cards).reduce(function(sum,c){return sum+c.offsetWidth;},0);
    var scroll=n>0 && width+Math.max(0,n-1)*gap+8>avail;
    el.style.setProperty('--hand-ov','0px');
    el.classList.toggle('hand-scroll',scroll);
    var hint=document.getElementById('handScrollHint');
    if(hint) hint.hidden=!scroll;
  }
  window.addEventListener('resize', function(){var h=document.getElementById('hand');if(h) fitHand(h);});
  /* las cartas recién robadas vuelan desde el mazo hasta la mano (una copia flotante: la mano recorta lo que se sale) */
  function flyInNewCards(handEl){
    var enters = handEl.querySelectorAll('.card.enter'), pile = document.getElementById('drawPile');
    if(!enters.length || !canFx || reduceMotion || document.hidden || !pile) return;
    var pr = pile.getBoundingClientRect(), k = 0;
    if(!pr.width) return;
    Array.prototype.forEach.call(enters, function(c){
      var r = c.getBoundingClientRect(); if(!r.width || c===document.activeElement) return;
      var w = c.offsetWidth, h = c.offsetHeight, cx = r.left+r.width/2, cy = r.top+r.height/2;
      c.style.visibility = 'hidden';
      var g = cardGhost(c.outerHTML, {left:cx-w/2, top:cy-h/2, width:w, height:h});
      g.firstElementChild.style.transform = 'rotate('+(c.style.getPropertyValue('--rot') || '0deg')+')';   /* aterriza con la inclinación del abanico */
      var dx = pr.left+pr.width/2-cx, dy = pr.top+pr.height/2-cy;
      var a = g.animate([
        {transform:'translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px) scale(.34) rotate(-14deg)', opacity:0},
        {opacity:1, offset:.18},
        {transform:'translate(0,0) scale(1) rotate(0deg)', opacity:1}
      ], {duration:540, delay:k*120, easing:'cubic-bezier(.2,.85,.3,1.08)', fill:'backwards'});
      a.onfinish = a.oncancel = function(){ g.remove(); c.style.visibility = ''; };
      k++;
    });
    if(k) Sfx.play('draw');
  }
  function renderActionBar(){
    var canAct = isHumanTurn();
    document.getElementById('btnDiscard').hidden = !canAct;
    document.getElementById('btnDiscard').textContent = discardMode ? T('btn.discardConfirm',{n:discardMarks.length}) : T('btn.discard');
    document.getElementById('btnCancel').hidden = !(canAct && (discardMode || selection.cardId!==null));
    document.getElementById('btnPass').hidden = !(canAct && me().hand.length===0);
    var recoveryButton=document.getElementById('btnRecovery');
    if(recoveryButton)recoveryButton.hidden=!(canAct&&!discardMode&&selection.cardId===null&&recoverableCards(me()).length);
    var skip = skipTarget();
    var btnSkip = document.getElementById('btnSkip');
    btnSkip.hidden = !skip;
    if(skip) btnSkip.textContent = T(skip.glove ? 'btn.skipGlove' : 'btn.skipTurn', {n:skip.name});
  }

  /* ---- Jugador que no responde (solo el anfitrión, solo online) ----
     Si el turno (o un Guante de Látex pendiente) lleva SKIP_DELAY_MS sin cambiar y depende de otra
     persona, el anfitrión puede saltarlo. No hay detección de "desconectado": es una decisión suya. */
  var SKIP_DELAY_MS = 20000, turnKey = null, turnSince = 0, skipTimer = null;
  function skipTarget(){
    if(GAME_MODE!=='online' || !isOnlineHost || !state || state.over || state.onlineProtocol===2 || onlinePending || !onlineRoomFresh){
      turnKey=null; clearTimeout(skipTimer); return null;
    }
    var key = state.matchId+'|'+state.turnCount+'|'+(state.revision||0)+'|'+(state.gloveFor||[]).join(',');
    if(key!==turnKey){
      turnKey = key; turnSince = Date.now();
      clearTimeout(skipTimer);
      skipTimer = setTimeout(function(){ if(state) renderActionBar(); }, SKIP_DELAY_MS+200);
    }
    var glove = glovePending(), target = null;
    if(glove){
      target = state.players.find(function(p){ return !p.isBot && p.id!==MY_ID && state.gloveFor.indexOf(p.id)>-1; });
    } else {
      var cp = currentPlayer();
      if(cp && !cp.isBot && cp.id!==MY_ID) target = cp;
    }
    if(!target || Date.now()-turnSince<SKIP_DELAY_MS) return null;
    return {id:target.id, name:target.name, glove:glove};
  }
  function skipAbsent(){
    var t = skipTarget(); if(!t || !onlineRoomRef) return;
    if(!window.confirm(T(t.glove ? 'confirm.skipGlove' : 'confirm.skipTurn', {n:t.name}))) return;
    var ref = onlineRoomRef, base=onlineConfirmed;
    var current=skipTarget(); if(!current || current.id!==t.id || current.glove!==t.glove) return;
    fbDb.runTransaction(function(tx){
      return tx.get(ref).then(function(snap){
        var data=snap.exists && snap.data(), gs=data && data.gameState;
        if(!gs || gs.over || data.hostId!==MY_ID || !sameOnlineState(gs,base)) return;
        var upd = {}, n = gs.players.length;
        if((gs.gloveFor||[]).length){
          if(gs.gloveFor.indexOf(t.id)<0) return;
          var remaining = gs.gloveFor.filter(function(x){ return x!==t.id; });
          upd['gameState.gloveFor'] = remaining;
          if(!remaining.length){ upd['gameState.turn'] = (gs.turn+1)%n; upd['gameState.turnCount'] = (gs.turnCount||0)+1; }
        } else {
          if(gs.players[gs.turn].id!==t.id) return;
          upd['gameState.turn'] = (gs.turn+1)%n;
          upd['gameState.turnCount'] = (gs.turnCount||0)+1;
        }
        upd['gameState.log'] = [{k:(t.glove?'skipGlove':'skipTurn'), p:{a:t.name, ai:t.id}}].concat(gs.log||[]).slice(0,40);
        tx.update(ref, upd);
      });
    }).catch(function(err){ toast(T('err.skip',{m:err.message})); });
  }
  document.getElementById('btnSkip').addEventListener('click', skipAbsent);

  /* ================= RECUPERACIÓN TÁCTICA ================= */
  function showRecovery(){
    if(!isHumanTurn()||discardMode||selection.cardId!==null)return;
    var options=recoverableCards(me());
    if(!options.length)return;
    var root=document.getElementById('overlayRoot'), session=state, turn=state.turnCount;
    var wanted=null, offered=null;
    var tEl=document.getElementById('toastEl');if(tEl){clearTimeout(tEl._h);tEl.remove();}
    var banner=document.getElementById('turnBanner');
    if(banner){clearTimeout(banner._h);banner.hidden=true;if(banner.getAnimations)banner.getAnimations().forEach(function(a){a.cancel();});}
    function choices(cards,field){
      return cards.map(function(c){
        var tone=c.type==='treatment'?'--treatment':cardColorVar(c.color)||'--accent-strong';
        return '<button type="button" class="recovery-choice" data-'+field+'="'+c.id+'" aria-pressed="false">'+
          '<span class="recovery-icon" style="--recovery-tone:var('+tone+')" aria-hidden="true">'+cardIconHTML(c)+'</span><span class="recovery-copy"><strong>'+escapeHtml(cardTitle(c))+'</strong><small>'+escapeHtml(cardSub(c))+'</small></span></button>';
      }).join('');
    }
    root.innerHTML='<div class="overlay" id="recoveryOverlay"><div class="modal recovery-modal"><h3>'+T('recovery.title')+'</h3>'+
      '<p class="recovery-rule">'+T('recovery.rule')+'</p>'+
      '<div class="recovery-group" role="group" aria-labelledby="recoverInLabel"><h4 id="recoverInLabel">'+T('recovery.take')+'</h4>'+choices(options,'recover-in')+'</div>'+
      '<div class="recovery-group" role="group" aria-labelledby="recoverOutLabel"><h4 id="recoverOutLabel">'+T('recovery.give')+'</h4>'+choices(me().hand,'recover-out')+'</div>'+
      '<button id="recoverConfirm" disabled>'+T('recovery.confirm')+'</button>'+
      '<button id="recoveryClose" class="modal-sound">'+T('btn.cancel')+'</button></div></div>';
    var confirm=document.getElementById('recoverConfirm');
    function close(){root.innerHTML='';}
    function update(){
      root.querySelectorAll('[data-recover-in]').forEach(function(btn){btn.setAttribute('aria-pressed',String(Number(btn.dataset.recoverIn)===wanted));});
      root.querySelectorAll('[data-recover-out]').forEach(function(btn){btn.setAttribute('aria-pressed',String(Number(btn.dataset.recoverOut)===offered));});
      confirm.disabled=wanted===null||offered===null;
    }
    root.querySelectorAll('[data-recover-in]').forEach(function(btn){btn.addEventListener('click',function(){wanted=Number(btn.dataset.recoverIn);update();});});
    root.querySelectorAll('[data-recover-out]').forEach(function(btn){btn.addEventListener('click',function(){offered=Number(btn.dataset.recoverOut);update();});});
    document.getElementById('recoveryClose').addEventListener('click',close);
    document.getElementById('recoveryOverlay').addEventListener('click',function(e){if(e.target.id==='recoveryOverlay')close();});
    confirm.addEventListener('click',function(){
      if(confirm.disabled||state!==session||state.turnCount!==turn||!isHumanTurn())return;
      confirm.disabled=true;
      if(!applyRecovery(me(),wanted,offered)){close();render();toast(T('recovery.unavailable'));return;}
      close();clearSelection();finishHumanAction();
    });
  }
  var recoveryControl=document.getElementById('btnRecovery');
  if(recoveryControl)recoveryControl.addEventListener('click',showRecovery);

  /* ================= TARGET SHEET ================= */
  function closeSheet(){ var s=document.getElementById('sheetEl'); if(s) s.remove(); }
  function openSheet(card){
    closeSheet();
    var opts = getTreatmentOptions(me(), card);
    var sheet = document.createElement('div');
    sheet.className='sheet'; sheet.id='sheetEl';
    sheet.setAttribute('role','region'); sheet.setAttribute('aria-labelledby','sheetTitle');
    var body = '<h3 id="sheetTitle">'+treatmentTitle(card.kind)+'</h3>';
    if(!opts.length){
      body += '<div class="empty">'+T('sheet.empty')+'</div>';
    } else {
      body += opts.map(function(o,i){ return '<button class="opt" data-opt="'+i+'">'+escapeHtml(o.label)+'</button>'; }).join('');
    }
    body += '<button class="cancel" id="sheetCancel">'+T('btn.cancel')+'</button>';
    sheet.innerHTML = body;
    document.getElementById('screenGame').appendChild(sheet);
    sheet.querySelectorAll('.opt').forEach(function(btn){
      btn.addEventListener('click', function(){
        if(!isHumanTurn() || selection.cardId!==card.id) return;
        var current = me().hand.find(function(c){ return c.id===card.id; });
        var opt = opts[Number(btn.dataset.opt)];
        if(!current || !opt || !getTreatmentOptions(me(),current).some(function(o){ return JSON.stringify(o.choice)===JSON.stringify(opt.choice); })){
          clearSelection(); render(); toast(T('toast.noTarget')); return;
        }
        playTreatment(me(), current, opt.choice);
        clearSelection();
        finishAction();
      });
    });
    document.getElementById('sheetCancel').addEventListener('click', function(){ clearSelection(); render(); var c=document.querySelector('#hand [data-card-id="'+card.id+'"]'); if(c) c.focus(); });
    sheet.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();document.getElementById('sheetCancel').click();}});
  }

  /* ================= MODE-AWARE ACTION COMMIT ================= */
  function finishAction(){
    if(GAME_MODE==='online') commitOnlineAction();
    else finishHumanAction();
  }
  /* Cierra el turno online. Tras un Guante de Látex el turno NO avanza: lo avanza la última víctima
     al descartar su mano (respondGlove). Así nadie sobrescribe la sala con una copia vieja mientras
     las víctimas escriben, que era lo que hacía perder o duplicar cartas.
     Cada jugador roba al empezar SU turno. */
  function endOnlineTurn(){
    var w = checkAnyWin();
    if(w){ state.turnCount=(state.turnCount||0)+1; state.over=true; state.winnerId=w.id; return; }
    if((state.gloveFor||[]).length>0) return;
    state.turnCount = (state.turnCount||0)+1;
    if(state.bonus){ state.bonus = false; }   /* poder de doctor: vuelve a jugar el mismo */
    else state.turn = nextTurnIndex();
  }
  function commitOnlineAction(){
    endOnlineTurn();
    pushOnlineState([me()]);
  }

  /* ================= EVENT WIRING (game screen) ================= */
  function handleCardTap(cardId){
    if(!isHumanTurn()) return;
    if(discardMode){
      var idx = discardMarks.indexOf(cardId);
      if(idx>-1) discardMarks.splice(idx,1);
      else if(discardMarks.length<3) discardMarks.push(cardId);
      render();
      return;
    }
    var card = me().hand.find(function(c){ return c.id===cardId; });
    if(!card) return;
    if(raceEnabled()){var notice=document.getElementById('toastEl');if(notice){clearTimeout(notice._h);notice.classList.remove('show');}}
    if(TUTORIAL && selection.cardId!==cardId && !tutCardOk(card)){ toast(T('tut.wrong')); return; }
    if(selection.cardId===cardId){ clearSelection(); render(); return; }
    Sfx.play('tap');
    selection.cardId = cardId;
    if(card.type==='treatment'){
      selection.targets = null;
      render();
      openSheet(card);
    } else {
      closeSheet();
      var targets = getValidTargets(me(), card);
      if(targets.length===0){ toast(T('toast.noTarget')); clearSelection(); render(); return; }
      selection.targets = targets;
      render();
    }
  }
  function handleSlotTap(ownerId, slotColor){
    if(!isHumanTurn() || selection.cardId===null) return;
    var card = me().hand.find(function(c){ return c.id===selection.cardId; });
    if(!card) return;
    var valid = getValidTargets(me(),card).some(function(t){ return t.playerId===ownerId && t.slot===slotColor; });
    if(!valid) return;
    if(TUTORIAL && !tutSlotOk(ownerId, slotColor)){ toast(T('tut.wrong')); return; }
    playCard(me(), card, {playerId:ownerId, slot:slotColor});
    clearSelection();
    finishAction();
  }

  /* ---- Ver una carta en grande: se mantiene pulsada y se suelta para cerrar ---- */
  var zoomTimer = null, zoomShown = false, zoomFrom = null, suppressTap = false;
  function hideZoom(){
    clearTimeout(zoomTimer); zoomTimer = null; zoomFrom = null;
    var z = document.getElementById('zoomLayer'); if(z) z.remove();
    if(zoomShown){ zoomShown = false; suppressTap = true; setTimeout(function(){ suppressTap = false; }, 350); }
  }
  function showZoom(cardEl){
    if(!state || !me()) return;
    var card = me().hand.find(function(c){ return c.id===Number(cardEl.getAttribute('data-card-id')); });
    if(!card) return;
    var help = card.type==='organ' ? T('help.organ') : card.type==='virus' ? T('help.virus') : card.type==='medicine' ? T('help.medicine') : '';
    var z = document.createElement('div'); z.id = 'zoomLayer'; z.className = 'zoom-layer';
    z.innerHTML = '<div class="zoom-box">'+cardHTML(card, {})+'</div>'+(help ? '<div class="zoom-help">'+help+'</div>' : '')+'<div class="zoom-hint">'+T('zoom.hint')+'</div>';
    document.body.appendChild(z);
    z.setAttribute('aria-hidden','true');
    var box = z.firstChild, c = box.firstElementChild, S = Math.min(2.1, (window.innerWidth-48)/c.offsetWidth);
    box.style.cssText = 'width:'+Math.round(c.offsetWidth*S)+'px;height:'+Math.round(c.offsetHeight*S)+'px';
    c.removeAttribute('data-card-id'); c.tabIndex=-1; c.setAttribute('aria-hidden','true');
    c.style.cssText += ';position:absolute;left:50%;top:0;margin:0;transition:none;transform-origin:50% 0;transform:translateX(-50%) scale('+S.toFixed(2)+')';
    zoomShown = true;
    Sfx.play('tap');
  }
  (function(){
    var hand = document.getElementById('hand');
    hand.addEventListener('pointerdown', function(e){
      var c = e.target.closest('.card'); if(!c || discardMode) return;
      zoomFrom = {x:e.clientX, y:e.clientY};
      clearTimeout(zoomTimer);
      zoomTimer = setTimeout(function(){ if(zoomFrom) showZoom(c); }, 430);
    });
    hand.addEventListener('pointermove', function(e){
      if(zoomFrom && !zoomShown && Math.abs(e.clientX-zoomFrom.x)+Math.abs(e.clientY-zoomFrom.y) > 12){ clearTimeout(zoomTimer); zoomFrom = null; }
    });
    ['pointerup','pointercancel','pointerleave'].forEach(function(t){ document.addEventListener(t, function(){ if(zoomShown || zoomTimer) hideZoom(); }, true); });
    /* tras soltar, el clic que sigue no debe elegir la carta */
    hand.addEventListener('click', function(e){ if(suppressTap){ e.stopPropagation(); e.preventDefault(); suppressTap = false; } }, true);
    hand.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  })();
  document.getElementById('hand').addEventListener('click', function(e){
    var c = e.target.closest('.card'); if(!c) return;
    handleCardTap(Number(c.dataset.cardId));
    if(e.detail===0 && selection.cardId===Number(c.dataset.cardId)){
      var target=document.querySelector('#sheetEl .opt, #sheetEl .cancel') || document.querySelector('#screenGame .slot.decisive-target') || document.querySelector('#screenGame .slot.targetable');
      if(target) target.focus();
    }
  });
  document.getElementById('myBoard').addEventListener('click', function(e){
    var s = e.target.closest('.slot'); if(!s) return;
    handleSlotTap(s.dataset.owner, s.dataset.slot);
  });
  document.getElementById('opponents').addEventListener('click', function(e){
    var s = e.target.closest('.slot'); if(!s) return;
    handleSlotTap(s.dataset.owner, s.dataset.slot);
  });
  document.getElementById('btnCancel').addEventListener('click', function(){
    discardMode=false; discardMarks=[]; clearSelection(); render();
  });
  document.getElementById('btnPass').addEventListener('click', function(){
    if(!isHumanTurn()) return;
    if(TUTORIAL){ toast(T('tut.wrong')); return; }
    addLog('pass', {a:me().name, ai:MY_ID});
    if(GAME_MODE==='online') commitPassOnline(); else advanceTurn();
  });
  function commitPassOnline(){
    state.turnCount=(state.turnCount||0)+1;
    state.turn=nextTurnIndex();
    pushOnlineState([]);
  }
  document.getElementById('btnDiscard').addEventListener('click', function(){
    if(!isHumanTurn()) return;
    if(TUTORIAL){ toast(T('tut.wrong')); return; }
    if(!discardMode){
      discardMode = true; discardMarks=[]; clearSelection(); render();
      setStatus(T('status.discardMode'));
      return;
    }
    if(discardMarks.length===0){ toast(T('toast.pickOne')); return; }
    var ids = discardMarks.slice();
    discardMode=false; discardMarks=[];
    discardAndRedraw(me(), ids);
    finishAction();
  });
  document.getElementById('btnHelp').addEventListener('click', showHelp);

  function showHelp(){
    var root = document.getElementById('overlayRoot');
    var tEl = document.getElementById('toastEl'); if(tEl) tEl.classList.remove('show');
    root.innerHTML = '<div class="overlay" id="helpOverlay"><div class="modal">'+
      '<h3>'+T('help.title')+'</h3>'+
      '<ul>'+
      '<li>'+T('help.organ')+'</li>'+
      '<li>'+T('help.virus')+'</li>'+
      '<li>'+T('help.medicine')+'</li>'+
      '<li>'+T('help.action')+'</li>'+(recoveryEnabled()?'<li>'+T('help.recovery')+'</li>':'')+
      '<li>'+T('help.win')+'</li>'+
      '<li>'+T('help.doctors')+'<ul class="plist">'+[0,1,2,3].map(function(i){
        return '<li'+(i===powerOf(me()) ? ' class="mine-power"' : '')+'><b>'+T('power.'+i+'.name')+':</b> '+powerDescription(i)+(i===powerOf(me())?' <b>· '+escapeHtml(powerStatus(me()))+'</b>':'')+'</li>';
      }).join('')+'</ul></li>'+
      (state && state.adv ? '<li>'+advInfoHTML()+'</li>' : '')+
      '</ul>'+
      '<button id="helpClose">'+T('help.close')+'</button>'+
      '<button id="helpSound" class="modal-sound"></button><button id="helpMusic" class="modal-sound" aria-pressed="false"></button>'+(canSaveLocal()?'<button id="helpSaveExit" class="modal-sound">'+T('resume.saveExit')+'</button>':'')+
      '<button id="helpLeave" class="modal-secondary">'+T('help.leave')+'</button>'+
      '</div></div>';
    refreshSoundUI();
    document.getElementById('helpSound').addEventListener('click', function(){ Sfx.set(!Sfx.isOn()); });
    document.getElementById('helpMusic').addEventListener('click',function(){Music.set(!Music.isOn());});
    document.getElementById('helpClose').addEventListener('click', function(){ root.innerHTML=''; });
    var saveExit=document.getElementById('helpSaveExit');
    if(saveExit) saveExit.addEventListener('click',function(){
      if(!persistLocalGame()){ window.alert(T('resume.storageError')); return; }
      clearTimeout(botTimer); botTimer=null; clearSelection(); discardMode=false; discardMarks=[];
      root.innerHTML=''; state=null; advRun=null; goToSetup();
    });
    document.getElementById('helpLeave').addEventListener('click', function(){
      if(!window.confirm(T('help.leaveConfirm'))) return;
      if(canSaveLocal() && !clearCurrentLocalSave()){window.alert(T('resume.storageError'));return;}
      root.innerHTML='';
      if(state && state.adv && !state.over) advAbandon();
      clearTimeout(botTimer);
      clearSelection(); discardMode=false; discardMarks=[];
      leaveOnlineRoomSilently(true);
      state = null;
      goToSetup();
    });
    document.getElementById('helpOverlay').addEventListener('click', function(e){ if(e.target.id==='helpOverlay') root.innerHTML=''; });
  }

  function localMatchRecap(player){
    var healthy=readyCount(player), infected=0, immune=0;
    COLORS.forEach(function(c){
      var organ=player.board[c];
      if(organ&&organ.status==='infected')infected++;
      if(organ&&organ.status==='immune')immune++;
    });
    return {healthy:healthy,infected:infected,immune:immune,
      tip:healthy===COLORS.length?'win.tipComplete':healthy===COLORS.length-1?(infected?'win.tipCloseCure':'win.tipClose'):infected?'win.tipCure':'win.tipBuild'};
  }
  function localRecapHTML(player){
    var recap=localMatchRecap(player);
    return '<section class="match-recap" aria-label="'+T('win.yourResult')+'">'+
      '<h3>'+T('win.yourResult')+'</h3><div class="match-recap-grid">'+
      '<div><strong>'+recap.healthy+'/'+COLORS.length+'</strong><span>'+T('win.healthy')+'</span></div>'+
      '<div><strong>'+recap.infected+'</strong><span>'+T('win.infected')+'</span></div>'+
      '<div><strong>'+recap.immune+'</strong><span>'+T('win.immune')+'</span></div></div>'+
      '<p class="match-tip">'+T(recap.tip)+'</p></section>';
  }

  function showWin(winner){
    var comebackVictory=typeof raceMemory!=='undefined'&&raceMemory&&raceMemory.match===state&&winner.id===MY_ID&&(raceMemory.comeback||raceMemory.behind);
    state.over = true;
    clearPlayFx();Music.pause();
    var endedMatch=state, replay=localRematchOptions(state,GAME_MODE,TUTORIAL);
    render();
    var tEl = document.getElementById('toastEl'); if(tEl) tEl.classList.remove('show');
    var root = document.getElementById('overlayRoot');
    var iWon = winner.id===MY_ID;
    Sfx.play(iWon ? 'win' : 'lose');
    var previousXP=STATS.xp,previousCollection=(STATS.collected||[]).slice();
    var fresh = recordGame(winner);   /* estadísticas y logros de esta partida */
    var advBlock = (state.adv && advRun) ? (advRun.mode==='event' ? eventEndBlock(iWon) : advRun.mode==='daily' ? dailyEndBlock(iWon) : advEndBlock(iWon)) : null;   /* aventura: progreso, mejoras y vidas */
    if(GAME_MODE==='local' && state.gameId) clearCurrentLocalSave();
    var achHTML = fresh.length ? '<div class="ach-new">'+fresh.map(function(id){ return '<span>★ '+T('ach.'+id+'.name')+'</span>'; }).join('')+'</div>' : '';
    var immuneWin=immuneFinalEnabled()&&immuneFinalReady(winner)&&readyCount(winner)<COLORS.length;
    var msg = iWon ? T(immuneWin?'event.immuneWin':'win.meMsg') : escapeHtml(T(immuneWin?'event.immuneLoss':'win.otherMsg',{n:winner.name}));
    /* el cuerpo completo del ganador, órgano a órgano; el escudo marca los inmunes */
    var body = COLORS.filter(function(c){return !immuneWin||(winner.board[c]&&winner.board[c].status==='immune');}).map(function(c, i){
      var s = winner.board[c];
      return '<div class="win-organ'+(s && s.status==='immune' ? ' immune' : '')+'" style="--slot-color:var(--c-'+c+');--i:'+i+'">'+organIcon(c)+
        (s && s.status==='immune' ? '<span class="win-shield">'+SHIELD_ICON+'</span>' : '')+'</div>';
    }).join('');
    var rain = '';
    var tournamentVictory=iWon&&state.adv&&state.adv.mode==='event'&&state.adv.level===3;
    if(iWon && !reduceMotion){
      for(var n=0;n<(GRAPHICS==='balanced'?20:40);n++){
        rain += '<i class="cf" style="left:'+(Math.random()*100).toFixed(1)+'%;--d:'+(Math.random()*1.6).toFixed(2)+'s;--t:'+(2.6+Math.random()*2).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;--x:'+Math.round(Math.random()*120-60)+'px;background:var(--c-'+COLORS[n%4]+')"></i>';
      }
    }
    root.innerHTML = '<div class="overlay"><div class="confetti-rain" aria-hidden="true">'+rain+'</div><div class="modal win-modal'+(iWon?' won':'')+(tournamentVictory?' tournament-win':'')+'">'+
      '<div class="win-body" aria-hidden="true">'+body+'</div>'+
      '<h2>'+(iWon ? T('win.me') : escapeHtml(T('win.other',{n:winner.name}))) +'</h2>'+
      '<p>'+msg+'</p>'+(comebackVictory?'<p class="comeback-win">'+T('win.comeback')+'</p>':'')+(replay?localRecapHTML(me()):'')+rewardSummary(previousXP,previousCollection)+achHTML+
      (advBlock ? advBlock.html :
      GAME_MODE==='online'
        ? (isOnlineHost ? '<button id="rematch">'+T('win.rematch')+'</button>' : '<p class="rematch-wait">'+T('win.waitRematch')+'</p>')+
          '<button id="playAgain" class="modal-sound">'+T('btn.leaveLobby')+'</button>'
        : replay?'<button id="localRematch">'+T('win.localRematch')+'</button>'+
          '<p class="rematch-note">'+T('win.newHand')+'</p><button id="playAgain" class="modal-sound">'+T('win.changeMatch')+'</button>'
        : '<button id="playAgain">'+T('win.again')+'</button>')+
      '</div></div>';
    if(advBlock) advBlock.bind(root);
    var localReplay=document.getElementById('localRematch');
    if(localReplay) localReplay.addEventListener('click',function(){
      if(localReplay.disabled||state!==endedMatch)return;
      localReplay.disabled=true;
      if(startGameLocal(replay.roster.length,replay))root.innerHTML='';
      else localReplay.disabled=false;
    });
    var pa = document.getElementById('playAgain');
    if(pa) pa.addEventListener('click', function(){
      root.innerHTML='';
      leaveOnlineRoomSilently(true);
      goToSetup();
    });
    var rb = document.getElementById('rematch');
    if(rb) rb.addEventListener('click', function(){
      /* revancha: el anfitrión devuelve la sala al lobby con los mismos jugadores (las CPU se quedan) */
      rb.disabled = true;
      if(!onlineRoomRef) return;
      onlineRoomRef.update(Object.assign({status:'lobby',gameState:firebase.firestore.FieldValue.delete()},state.onlineProtocol===2?{gameStartedAt:firebase.firestore.FieldValue.delete()}:{})).catch(function(err){
        rb.disabled = false; toast(T('online.syncFail',{m:err.message}));
      });
    });
  }

  /* ================= Guardado de partidas locales ================= */
  var LOCAL_SAVE_KEY='anticuerpos_match_v1';
  function newLocalGameId(){
    return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
  }
  function canSaveLocal(){
    return GAME_MODE==='local' && !TUTORIAL && state && !state.over && !!state.gameId &&
      (!state.adv || state.adv.mode==='campaign'||state.adv.mode==='tower');
  }
  function checkpointSignature(mode){
    var d=mode==='campaign'?ADV.camp:ADV.tower;
    return JSON.stringify([d.level,d.perks,mode==='tower'?d.lives:null]);
  }
  function parseLocalSave(raw){
    function fail(){throw Error('INVALID_LOCAL_MATCH');}
    function integer(n,min,max){return Number.isSafeInteger(n)&&n>=min&&n<=max;}
    if(typeof raw!=='string'||raw.length>200000)fail();
    var b=JSON.parse(raw), m=b&&b.match;
    if(!b||b.version!==1||!m||!['local','campaign','tower'].includes(b.mode)||
      typeof m.gameId!=='string'||!/^[-a-z0-9]{3,48}$/.test(m.gameId)||
      m.over!==false||m.winnerId!==null||!Array.isArray(m.players)||m.players.length<2||m.players.length>5||
      !integer(m.turn,0,m.players.length-1)||!integer(m.turnCount,0,1000000000)||
      !['easy','normal','hard'].includes(m.difficulty)||!Array.isArray(m.deck)||!Array.isArray(m.discard)||
      !Array.isArray(m.log)||m.log.length>40)fail();
    if(b.mode==='local' && m.adv)fail();
    if(m.openingTurn!==undefined&&(b.mode!=='local'||!integer(m.openingTurn,0,m.players.length-1)))fail();
    if(m.powerRules!==undefined && (m.powerRules!==POWER_RULES_V2 || b.mode!=='local'))fail();
    if(m.doctorRules!==undefined&&(b.mode!=='local'||![1,2].includes(m.doctorRules)))fail();
    if(m.quick!==undefined&&(b.mode!=='local'||m.quick!==true||m.players.length!==2||m.difficulty!=='normal'))fail();
    if(m.recoveryRules!==undefined||m.recoveryUsed!==undefined){
      if(b.mode!=='local'||m.recoveryRules!==1||!Array.isArray(m.recoveryUsed)||
        m.recoveryUsed.length>m.players.length||new Set(m.recoveryUsed).size!==m.recoveryUsed.length||
        m.recoveryUsed.some(function(id){return typeof id!=='string'||!m.players.some(function(p){return p&&p.id===id;});}))fail();
    }
    if(b.mode!=='local' && (!m.adv||m.adv.mode!==b.mode||!integer(m.adv.level,1,1000000000)||
        !Array.isArray(m.adv.rules)||!Array.isArray(m.adv.perks)||!m.adv.used||typeof b.signature!=='string'))fail();
    var legal=Object.create(null), ids=new Set();
    buildDeck(function(){return 0;}).forEach(function(c){legal[c.id]=c;});
    function checkCard(c){
      if(!c||!integer(c.id,0,9019)||ids.has(c.id))fail();
      var ref=legal[c.id];
      if(ref){
        if(c.type!==ref.type||c.color!==ref.color||c.kind!==ref.kind)fail();
      }else if(b.mode==='local'||c.id<9000||c.type!=='organ'||COLORS.indexOf(c.color)<0)fail();
      ids.add(c.id);
    }
    m.deck.forEach(checkCard); m.discard.forEach(checkCard);
    m.players.forEach(function(p,i){
      if(!p||p.id!==(i===0?'human':'bot'+(i-1))||p.isBot!==(i!==0)||typeof p.name!=='string'||p.name.length>100||
        !p.board||!Array.isArray(p.hand)||p.hand.length>4)fail();
      p.hand.forEach(checkCard);
      COLORS.forEach(function(c){
        var o=p.board[c];
        if(o===null)return;
        if(!o||o.color!==c||typeof o.wild!=='boolean'||!['healthy','vaccinated','infected','immune'].includes(o.status))fail();
        checkCard({id:o.id,type:'organ',color:o.wild?'wild':c});
      });
      if(COLORS.every(function(c){return p.board[c]&&p.board[c].status!=='infected';}))fail();
    });
    if(Object.keys(legal).some(function(id){return !ids.has(Number(id));}))fail();
    return b;
  }
  function readLocalSave(){
    try{var raw=localStorage.getItem(LOCAL_SAVE_KEY);return raw?parseLocalSave(raw):null;}catch(e){return null;}
  }
  function persistLocalGame(){
    if(!canSaveLocal())return false;
    try{
      var mode=state.adv?state.adv.mode:'local';
      var snapshot={version:1,mode:mode,signature:mode==='local'?null:checkpointSignature(mode),match:state};
      saveStats(); localStorage.setItem(LOCAL_SAVE_KEY,JSON.stringify(snapshot)); return true;
    }catch(e){return false;}
  }
  function removeLocalSave(){
    try{localStorage.removeItem(LOCAL_SAVE_KEY);return true;}catch(e){return false;}
  }
  function clearCurrentLocalSave(){
    var saved=readLocalSave();
    return !saved||saved.match.gameId!==state.gameId||removeLocalSave();
  }
  function replaceLocalSave(){
    var saved=readLocalSave(); if(!saved)return true;
    if(!window.confirm(T(saved.mode==='tower'?'resume.discardTower':'resume.discardConfirm')))return false;
    if(!removeLocalSave()){window.alert(T('resume.storageError'));return false;}
    if(saved.mode==='tower' && saved.signature===checkpointSignature('tower')){
      ADV.tower.lives--;
      if(ADV.tower.lives<=0)ADV.tower={level:1,lives:3,perks:[]};
      saveAdv();
    }
    return true;
  }
  function refreshResumeUI(){
    var b=document.getElementById('resumePanel'); if(!b)return;
    var saved=readLocalSave(); b.hidden=!saved;
    if(saved)document.getElementById('resumeDetails').textContent=T('resume.info',{
      mode:T('resume.mode.'+saved.mode),n:saved.match.turnCount+1});
  }
  function resumeLocalGame(){
    if(onlineJoining){toast(T('online.joining'));return false;}
    var saved=readLocalSave();
    if(!saved){refreshResumeUI();return;}
    if(saved.mode!=='local' && saved.signature!==checkpointSignature(saved.mode)){
      window.alert(T('resume.incompatible'));return;
    }
    if(STATS.rewarded.indexOf('local:'+saved.match.gameId)!==-1){
      removeLocalSave();refreshResumeUI();return;
    }
    resetGameUi(); clearTimeout(botTimer);botTimer=null;
    TUTORIAL=false; GAME_MODE='local'; MY_ID='human';
    advRun=saved.mode==='local'?null:{mode:saved.mode};
    state=saved.match;state.players[0].name=T('you'); powerToastShown=true;
    lastTurnSound=state.turnCount; showScreen('game');
    // La mano se guardó DESPUÉS del robo: no llamar a beginTurn al restaurar.
    persistLocalGame();render();scheduleLocalBot();
  }

  /* ================= SCREEN SWITCHING ================= */
  var sceneSession=0;
  function showScreen(name){
    sceneSession++;clearPlayFx();
    document.getElementById('screenSetup').hidden = name!=='setup';
    document.getElementById('screenLobby').hidden = name!=='lobby';
    document.getElementById('screenGame').hidden = name!=='game';
    Music.sync();
    /* entrada suave de la pantalla que aparece */
    var target = document.getElementById({setup:'screenSetup', lobby:'screenLobby', game:'screenGame'}[name]);
    if(target && !reduceMotion){
      target.classList.remove('enter'); void target.offsetWidth; target.classList.add('enter');
      setTimeout(function(){ target.classList.remove('enter'); }, 450);
    }
  }
  function goToSetup(){
    TUTORIAL = false;
    var coach = document.getElementById('coach'); if(coach) coach.hidden = true;
    refreshTutorialButton();
    refreshDailyButton(); refreshResumeUI();
    showScreen('setup');
  }
  function refreshTutorialButton(){
    var b = document.getElementById('btnTutorial'); if(b) b.classList.toggle('new', !tutDone());
  }

  /* ================= SETUP SCREEN WIRING ================= */
  var FAN_ROT = [-13,-4.5,4.5,13], FAN_DY = [9,0,0,9];
  document.getElementById('setupGlyphs').innerHTML = COLORS.map(function(c,i){
    return '<div class="fcard" style="--gc:var(--c-'+c+');--rot:'+FAN_ROT[i]+'deg;--dy:'+FAN_DY[i]+'px;--i:'+i+'">'+organIcon(c)+'</div>';
  }).join('') + '<div class="fvirus">'+trickster()+'</div>';
  document.getElementById('brandIcon').innerHTML = virusIcon();

  /* idioma: textos estáticos del HTML y botón ES/EN */
  // Adaptar la ilustración a la altura de la mano y al tamaño del texto.
  if(window.ResizeObserver){
    var handObserver = new ResizeObserver(function(entries){
      var height = entries[0].target.offsetHeight;
      if(height) document.getElementById('screenGame').style.setProperty('--hand-height',Math.max(0,height-20)+'px');
    });
    handObserver.observe(document.querySelector('.handbar'));
  }
  document.addEventListener('visibilitychange',function(){
    document.documentElement.toggleAttribute('data-background',document.hidden);
    if(document.hidden){clearPlayFx();Sfx.quiet();Music.pause();}else Music.sync();
    if(document.hidden && statsWriteTimer!==null) saveStats();
    if(document.hidden && GAME_MODE==='local'){clearTimeout(botTimer);botTimer=null;}
    else if(!document.hidden && GAME_MODE==='local') scheduleLocalBot();
  });
  window.addEventListener('pagehide',function(){ Music.pause();Sfx.quiet();if(statsWriteTimer!==null) saveStats(); });
  applyStaticI18n();
  refreshProgress();
  document.getElementById('btnProgress').addEventListener('click',showRewards);
  refreshSoundUI();
  document.getElementById('btnSound').addEventListener('click', function(){ Sfx.set(!Sfx.isOn()); });
  document.getElementById('btnLang').addEventListener('click', function(){
    setLang(getLang()==='es' ? 'en' : 'es'); refreshProgress(); refreshDoctor();
    MY_NAME = T('you'); refreshResumeUI();
  });

  document.getElementById('modeSelect').addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    Array.from(document.querySelectorAll('#modeSelect button')).forEach(function(x){ x.classList.toggle('active', x===b); x.setAttribute('aria-pressed',String(x===b)); });
    var mode = b.dataset.mode;
    document.getElementById('localOptions').hidden = mode!=='local';
    document.getElementById('onlineOptions').hidden = mode!=='online';
  });

  var firstDoctor=-1;
  try{
    var storedDoctor=localStorage.getItem('anticuerpos_doctor');
    if(storedDoctor!==null && /^[0-3]$/.test(storedDoctor)) firstDoctor=Number(storedDoctor);
  }catch(e){}
  function refreshDoctor(){
    var name=firstDoctor<0?T('ai.random'):botNames()[firstDoctor];
    document.getElementById('pickDoctor').innerHTML='<span>'+T('ai.first')+'</span><b>'+escapeHtml(name)+' ›</b>';
  }
  function doctorPicker(){
    var root=document.getElementById('overlayRoot');
    root.innerHTML='<div class="overlay" id="doctorOverlay"><div class="modal doctor-list" role="dialog" aria-modal="true" aria-labelledby="doctorHeading"><h3 id="doctorHeading">'+T('ai.first')+'</h3><p>'+T('ai.intro')+'</p>'+
      [-1,0,1,2,3].map(function(id){
        var title=id<0?T('ai.random'):botNames()[id], hint=id<0?T('ai.shuffle'):T('ai.desc.'+id);
        return '<button class="doctor-option ai-'+id+'" data-doctor="'+id+'" aria-pressed="'+(firstDoctor===id)+'">'+(id<0?'<span class="ai-dice">⚄</span>':avatarHTML(id+1,'happy')+doctorMark(id))+'<span><b>'+escapeHtml(title)+'</b>'+(id<0?'':' · '+T('ai.style.'+id))+'<small>'+hint+'</small></span></button>';
      }).join('')+'<button id="closeDoctors">'+T('help.close')+'</button></div></div>';
    var overlay=document.getElementById('doctorOverlay');
    function close(){root.innerHTML='';document.getElementById('pickDoctor').focus();}
    overlay.onclick=function(e){
      if(e.target===overlay || e.target.id==='closeDoctors') return close();
      var btn=e.target.closest('[data-doctor]'); if(!btn) return;
      firstDoctor=Number(btn.dataset.doctor);
      try{localStorage.setItem('anticuerpos_doctor',String(firstDoctor));}catch(err){}
      refreshDoctor(); close(); Sfx.play('tap');
    };
    overlay.onkeydown=function(e){if(e.key==='Escape') close();};
    overlay.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  refreshDoctor();
  document.getElementById('pickDoctor').addEventListener('click',doctorPicker);
  function recentDoctorMoves(match,doctorId){
    return match.log.filter(function(m){
      return m&&m.p&&m.p.ai===doctorId&&(['organ','vaccinate','barrier','weaken','regen','unvaccinate','immunize','heal','infect','destroy','anesthesia','epidemic','amputate','adrenaline','campaign','discard','pass'].indexOf(m.k)!==-1||String(m.k).indexOf('recover.')===0);
    }).slice(0,3);
  }
  function showDoctorProfile(p){
    var id=profileId(p),root=document.getElementById('overlayRoot');
    var mood=readyCount(p)>=3?'near':COLORS.some(function(c){return p.board[c]&&p.board[c].status==='infected';})?'hurt':'say';
    var recent=recentDoctorMoves(state,p.id);
    var notice=document.getElementById('toastEl');if(notice){clearTimeout(notice._h);notice.remove();}
    var banner=document.getElementById('turnBanner');
    if(banner){clearTimeout(banner._h);banner.hidden=true;if(banner.getAnimations)banner.getAnimations().forEach(function(a){a.cancel();});}
    root.innerHTML='<div class="overlay" id="doctorProfileOverlay"><div class="modal doctor-profile"><div class="doctor-profile-head ai-'+id+'">'+
      avatarHTML(p.avatar!==undefined?p.avatar:id+1,moodOf(p))+doctorMark(id)+'<div><h3>'+escapeHtml(p.name)+'</h3><span>'+T('ai.style.'+id)+'</span></div></div>'+
      '<p class="doctor-quote">'+T('ai.'+mood+'.'+id)+'</p>'+
      '<p class="doctor-description">'+T('ai.behavior.'+id)+'</p>'+
      '<section class="doctor-counter"><h4>'+T('ai.counterTitle')+'</h4><p>'+T('ai.counter.'+id)+'</p></section>'+
      '<h4>'+T('ai.recent')+'</h4>'+
      (recent.length?'<ul class="doctor-recent">'+recent.map(function(m){return '<li>'+escapeHtml(logText(m))+'</li>';}).join('')+'</ul>':'<p class="doctor-no-moves">'+T('ai.noMoves')+'</p>')+
      '<button id="closeDoctorProfile">'+T('help.close')+'</button></div></div>';
    function close(){root.innerHTML='';}
    document.getElementById('closeDoctorProfile').addEventListener('click',close);
    document.getElementById('doctorProfileOverlay').addEventListener('click',function(e){if(e.target.id==='doctorProfileOverlay')close();});
  }
  document.getElementById('opponents').addEventListener('click',function(e){
    var btn=e.target.closest('[data-rival]'); if(!btn || !state) return;
    var p=state.players[Number(btn.dataset.rival)]; if(!p || !p.isBot) return;
    if(doctorPersonalityEnabled()){showDoctorProfile(p);return;}
    var id=profileId(p), mood=readyCount(p)>=3?'near':COLORS.some(function(c){return p.board[c] && p.board[c].status==='infected';})?'hurt':'say';
    toast(p.name+' · '+T('ai.style.'+id)+' — '+T('ai.'+mood+'.'+id)+' '+T('ai.desc.'+id),4600);
  });
  var chosenOpponents = 1;
  document.getElementById('oppSelect').addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    chosenOpponents = Number(b.dataset.n);
    Array.from(document.querySelectorAll('#oppSelect button')).forEach(function(x){ x.classList.toggle('active', x===b); x.setAttribute('aria-pressed',String(x===b)); });
  });
  document.getElementById('btnQuick').addEventListener('click',function(){
    Sfx.play('tap');
    startGameLocal(1,{roster:shuffle([0,1,2,3]).slice(0,1),difficulty:'normal',openingTurn:null,quick:true});
  });
  document.getElementById('btnStartLocal').addEventListener('click', function(){
    startGameLocal(chosenOpponents);
  });
  /* dificultad de las CPU: se recuerda; el anfitrión la elige también en la sala online */
  var DIFFS = ['easy','normal','hard'];
  var difficulty = 'normal';
  try{ var savedDiff = localStorage.getItem('anticuerpos_diff'); if(DIFFS.indexOf(savedDiff)>-1) difficulty = savedDiff; }catch(e){}
  function refreshDifficultyUI(){
    ['diffSelect','lobbyDiff'].forEach(function(id){
      Array.prototype.forEach.call(document.querySelectorAll('#'+id+' button'), function(b){ b.classList.toggle('active', b.dataset.d===difficulty); b.setAttribute('aria-pressed',String(b.dataset.d===difficulty)); });
    });
  }
  ['diffSelect','lobbyDiff'].forEach(function(id){
    document.getElementById(id).addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b || DIFFS.indexOf(b.dataset.d)<0) return;
      difficulty = b.dataset.d;
      try{ localStorage.setItem('anticuerpos_diff', difficulty); }catch(err){}
      refreshDifficultyUI();
    });
  });
  refreshDifficultyUI();
  document.getElementById('btnTutorial').addEventListener('click', function(){ Sfx.play('tap'); startTutorial(); });
  document.getElementById('btnAdventure').addEventListener('click', function(){ Sfx.play('tap'); openAdvMenu(); });
  document.getElementById('btnStats').addEventListener('click', function(){ Sfx.play('tap'); showStats(); });
  document.getElementById('btnA11y').addEventListener('click', function(){ Sfx.play('tap'); showA11yPanel(); });
  refreshTutorialButton(); refreshResumeUI();
  document.getElementById('btnResume').addEventListener('click',resumeLocalGame);
  document.getElementById('btnDiscardSave').addEventListener('click',function(){replaceLocalSave();refreshResumeUI();});

  var savedName = localStorage.getItem('anticuerpos_name');
  if(savedName) document.getElementById('nameInput').value = savedName;

  document.getElementById('btnShowJoin').addEventListener('click', function(){
    document.getElementById('joinRow').hidden = false;
    document.getElementById('btnShowJoin').setAttribute('aria-expanded','true');
  });
  document.getElementById('codeInput').addEventListener('input', function(e){
    e.target.value = e.target.value.toUpperCase();
  });
  document.getElementById('btnCreateRoom').addEventListener('click', createOnlineRoom);
  document.getElementById('btnJoinRoom').addEventListener('click', joinOnlineRoom);
  document.getElementById('btnLeaveLobby').addEventListener('click', function(){
    leaveOnlineRoomSilently(true);
    goToSetup();
  });

  function onlineHint(msg, isError){
    var el = document.getElementById('onlineHint');
    el.textContent = msg||'';
    el.classList.toggle('error', !!isError);
  }

  /* ---- Invitar por enlace ---- */
  var SHARE_BASE = 'https://cristiya.github.io/anticuerpos/';
  function shareUrl(code){
    /* en la web se usa su propia dirección; en la app Android (o en local) la oficial */
    var web = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
    return (web ? location.origin+location.pathname : SHARE_BASE) + '?sala=' + encodeURIComponent(code);
  }
  function applyInvite(){
    var code = '';
    try{ var q = new URLSearchParams(location.search); code = String(q.get('sala')||q.get('room')||'').trim().toUpperCase(); }catch(e){}
    if(!validOnlineCode(code)) return null;
    document.querySelector('#modeSelect button[data-mode="online"]').click();
    document.getElementById('joinRow').hidden = false;
    document.getElementById('codeInput').value = code;
    var nameInput = document.getElementById('nameInput');
    onlineHint(T(nameInput.value ? 'invite.hintName' : 'invite.hint', {c:code}));
    try{ history.replaceState(null, '', location.pathname); }catch(e){}   /* el enlace no se queda en la barra */
    /* en pantallas pequeñas el código y el botón quedan bajo la ilustración: se baja hasta ellos */
    setTimeout(function(){
      var row = document.getElementById('joinRow');
      if(row && row.scrollIntoView) row.scrollIntoView({block:'center'});
      if(!nameInput.value) nameInput.focus({preventScroll:true});
    }, 300);
    return code;
  }
  function copyText(text, done){
    function legacy(){
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try{ ok = document.execCommand('copy'); }catch(e){}
      document.body.removeChild(ta);
      if(ok) done(); else window.prompt(T('share.copyPrompt'), text);
    }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, legacy);
    else legacy();
  }
  function shareRoom(){
    if(!onlineRoomCode) return;
    var url = shareUrl(onlineRoomCode), text = T('share.text', {c:onlineRoomCode});
    var copied = function(){ toast(T('share.copied'), 2600); };
    if(navigator.share){
      navigator.share({title:'Anticuerpos', text:text, url:url}).catch(function(err){
        if(err && err.name==='AbortError') return;   /* el usuario cerró el menú: no hay nada que hacer */
        copyText(url, copied);
      });
    } else {
      copyText(url, copied);
    }
  }
  document.getElementById('btnShare').addEventListener('click', function(){ Sfx.play('tap'); shareRoom(); });

  /* ================= FIREBASE / ONLINE ================= */
  var fbDb = null;
  var onlineRoomCode = null;
  var onlineRoomRef = null;
  var onlineUnsub = null;
  var isOnlineHost = false;
  var hostBotScheduledTurn = -1;
  var onlineConfirmed=null, onlineLatestData=null, onlineRoomFresh=false, onlinePending=null, onlineStats={};
  /* Comparación independiente del orden de las claves de Firestore. */
  function canonicalOnline(v){
    if(Array.isArray(v)) return '['+v.map(canonicalOnline).join(',')+']';
    if(v && typeof v==='object') return '{'+Object.keys(v).sort().map(function(k){ return JSON.stringify(k)+':'+canonicalOnline(v[k]); }).join(',')+'}';
    return JSON.stringify(v);
  }
  function sameOnlineState(a,b){ return canonicalOnline(a)===canonicalOnline(b); }
  function onlineClone(v){ return JSON.parse(JSON.stringify(v)); }
  function resetOnlineSync(){
    onlineConfirmed=null; onlineLatestData=null; onlineRoomFresh=false; onlinePending=null; onlineStats={};
  }

  /* La versión actual conserva el protocolo de las salas existentes. Cada prefijo
     fija sus reglas; B-XXXX aísla el nuevo equilibrio de los clientes anteriores. */
  function supportedOnlineGame(gs,code){
    return !!gs && (isPresenceRoom(code) ? gs.onlineProtocol===2 && gs.powerRules===(isBalancedOnlineRoom(code)?2:1) :
      (gs.onlineProtocol===undefined || gs.onlineProtocol===1) && (gs.powerRules===undefined || gs.powerRules===1));
  }
  function isPresenceRoom(code){return /^[PB]-[A-HJ-NP-Z2-9]{4}$/.test(code||'');}
  function isBalancedOnlineRoom(code){return /^B-[A-HJ-NP-Z2-9]{4}$/.test(code||'');}
  function validOnlineCode(code){return /^[A-HJ-NP-Z2-9]{4}$/.test(code||'') || isPresenceRoom(code);}
  function presenceEndpoint(){
    var url=window.ANTICUERPOS_PRESENCE_URL;
    return typeof url==='string' && (/^https:\/\//.test(url) ||
      (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /^http:\/\/(localhost|127\.0\.0\.1):5001\//.test(url))) ? url : null;
  }
  var onlineListenerEpoch=0, onlineRetryTimer=null, onlineRetryCount=0, onlineJoining=false;
  function cancelOnlineRetry(){
    clearTimeout(onlineRetryTimer); onlineRetryTimer=null;
  }
  function onlineHealthy(){
    if(!onlineRoomFresh || !onlineLatestData || (onlineLatestData.status==='playing' && !myHandReady)) return;
    if(onlineLatestData.status==='playing' && isOnlineHost && onlineLatestData.gameState.players.some(function(p){return p.isBot && !botHandReady[p.id];})) return;
    onlineRetryCount=0;
  }
  function retryOnlineListeners(ref, epoch, err){
    if(ref!==onlineRoomRef || epoch!==onlineListenerEpoch) return;
    if(onlineRetryTimer!==null) return;
    epoch=++onlineListenerEpoch; // invalidar callbacks de listeners que han fallado
    onlineRoomFresh=false; myHandReady=false; botHandReady={};
    if(state && GAME_MODE==='online') render();
    else if(lastRoom && lastRoom.status==='lobby') renderLobby(lastRoom);
    if(err) toast(T('online.reconnecting'), 3000);
    var delay=Math.min(30000,1000*Math.pow(2,Math.min(onlineRetryCount++,5)));
    onlineRetryTimer=setTimeout(function(){
      onlineRetryTimer=null;
      if(ref!==onlineRoomRef || epoch!==onlineListenerEpoch) return;
      subscribeOnlineRoom();
    },delay);
  }
  // Presencia V2: salas P-XXXX/B-XXXX y función configurada. La hora se confirma con
  // el latido propio; jamás se autoriza una sustitución mediante el reloj del cliente.
  var presenceUnsub=null,presenceTimer=null,presenceSession=0,presenceRows={},presenceFresh=false;
  var presenceLastBeat=0,presenceBeatBusy=false,presenceOwnAt=null,presenceOwnSeen=null,presenceCpuBusy=false,presenceCpuAt=0;
  var PRESENCE_BEAT_MS=15000,PRESENCE_GRACE_MS=60000;
  function presenceMillis(t){return t&&typeof t.toMillis==='function'?t.toMillis():null;}
  function presenceNow(){return presenceOwnSeen===null?null:presenceOwnSeen+Math.max(0,Date.now()-presenceOwnAt);}
  function presenceStatus(id){
    if(!presenceFresh || !onlineRoomFresh || !lastRoom) return 'unknown';
    var now=presenceNow();if(now===null)return 'unknown';
    var row=presenceRows[id], seen=row&&row.roomCreatedAt===lastRoom.createdAt?presenceMillis(row.seenAt):null;
    var start=presenceMillis(lastRoom.gameStartedAt);
    if(seen===null && start===null)return 'unknown';
    // Antes del inicio una persona sin latido confirmado aún está conectándose.
    var age=now-Math.max(seen===null?-Infinity:seen,start===null?-Infinity:start);
    return age>=PRESENCE_GRACE_MS?'absent':seen===null?'joining':age>=30000?'waiting':'online';
  }
  function presenceBadge(id){
    var status=presenceStatus(id);
    return ' <span class="presence-badge presence-'+status+'">'+escapeHtml(T('presence.'+status))+'</span>';
  }
  function presenceCanPlay(){
    var row=presenceRows[MY_ID],now=presenceNow(),seen=row&&presenceMillis(row.seenAt);
    return !document.hidden && presenceFresh && onlineRoomFresh && !!lastRoom && row && row.roomCreatedAt===lastRoom.createdAt &&
      now!==null && seen!==null && now-seen<PRESENCE_GRACE_MS;
  }
  function stopPresence(){
    ++presenceSession;
    if(presenceUnsub)presenceUnsub();
    if(presenceTimer)clearInterval(presenceTimer);
    presenceUnsub=null;presenceTimer=null;presenceRows={};presenceFresh=false;
    presenceLastBeat=0;presenceBeatBusy=false;presenceOwnAt=null;presenceOwnSeen=null;presenceCpuBusy=false;presenceCpuAt=0;
  }
  function presenceRefreshUi(){
    if(!onlineRoomRef || !lastRoom)return;
    if(lastRoom.status==='lobby')renderLobby(lastRoom);
    else if(state && GAME_MODE==='online'){render();onlineTurnHooks();}
  }
  function subscribePresence(){
    if(!onlineRoomRef || !isPresenceRoom(onlineRoomCode))return;
    if(presenceUnsub)presenceUnsub();
    var ref=onlineRoomRef,session=presenceSession;
    presenceUnsub=ref.collection('presence').onSnapshot({includeMetadataChanges:true},function(snap){
      if(ref!==onlineRoomRef||session!==presenceSession)return;
      presenceFresh=!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites;
      if(presenceFresh){
        var rows={};snap.forEach(function(doc){rows[doc.id]=doc.data();});presenceRows=rows;
        var own=rows[MY_ID],seen=own&&presenceMillis(own.seenAt);
        if(own&&lastRoom&&own.roomCreatedAt===lastRoom.createdAt&&seen!==null&&seen!==presenceOwnSeen){
          presenceOwnSeen=seen;presenceOwnAt=Date.now();
        }
      }
      presenceRefreshUi();
    },function(){
      if(ref!==onlineRoomRef||session!==presenceSession)return;
      presenceFresh=false;presenceUnsub=null;presenceRefreshUi();
    });
  }
  function presenceTick(){
    if(!onlineRoomRef||!isPresenceRoom(onlineRoomCode)||!lastRoom||!onlineRoomFresh||lastRoom.status==='over')return;
    if(!presenceUnsub)subscribePresence();
    if(!document.hidden&&!presenceBeatBusy&&Date.now()-presenceLastBeat>=PRESENCE_BEAT_MS){
      var ref=onlineRoomRef,session=presenceSession;
      presenceLastBeat=Date.now();presenceBeatBusy=true;
      ref.collection('presence').doc(MY_ID).set({roomCreatedAt:lastRoom.createdAt,
        seenAt:firebase.firestore.FieldValue.serverTimestamp(),expireAt:expiresIn(HAND_TTL_MS)}).then(done,done);
      function done(){if(ref===onlineRoomRef&&session===presenceSession)presenceBeatBusy=false;}
    }
    requestAbsentCpu();
  }
  function startPresence(){
    stopPresence();
    subscribePresence();
    presenceTimer=setInterval(function(){presenceTick();presenceRefreshUi();},5000);
  }
  function requestAbsentCpu(){
    if(document.hidden||!isOnlineHost||!state||state.over||state.onlineProtocol!==2||!onlineRoomFresh||!presenceFresh||onlinePending||presenceCpuBusy)return;
    if(Date.now()-presenceCpuAt<5000)return;
    var ids=(state.gloveFor||[]).length?state.gloveFor:[currentPlayer().id];
    var target=state.players.find(function(p){return !p.isBot&&p.id!==MY_ID&&ids.indexOf(p.id)!==-1&&presenceStatus(p.id)==='absent';});
    var url=presenceEndpoint();if(!target||!url||!presenceCanPlay())return;
    var ref=onlineRoomRef,session=presenceSession,req={room:onlineRoomCode,actor:target.id,
      matchId:state.matchId,revision:state.revision,turnCount:state.turnCount};
    presenceCpuBusy=true;presenceCpuAt=Date.now();
    var user=firebase.auth().currentUser;
    if(!user){presenceCpuBusy=false;return;}
    var abort=typeof AbortController==='function'?new AbortController():null;
    var timeout=setTimeout(function(){if(abort)abort.abort();},20000);
    user.getIdToken().then(function(token){
      if(ref!==onlineRoomRef||session!==presenceSession)return;
      return fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
        body:JSON.stringify({data:req}),signal:abort?abort.signal:undefined}).then(function(resp){if(!resp.ok)throw Error('CPU '+resp.status);return resp.json();});
    }).catch(function(){/* reintento limitado en el siguiente tick; nunca se lee la mano ajena */}).then(function(){
      clearTimeout(timeout);
      if(ref===onlineRoomRef&&session===presenceSession)presenceCpuBusy=false;
    });
  }
  window.addEventListener('online',function(){presenceLastBeat=0;presenceTick();});
  document.addEventListener('visibilitychange',function(){if(!document.hidden){presenceLastBeat=0;presenceTick();}});
  function ensureFirebase(){
    if(fbDb) return fbDb;
    if(typeof firebase==='undefined') return null;
    var cfg = window.FIREBASE_CONFIG;
    if(!cfg || !cfg.apiKey || cfg.apiKey.indexOf('TU_')===0){ return null; }
    try{
      if(!firebase.apps || !firebase.apps.length) firebase.initializeApp(cfg);
      fbDb = firebase.firestore();
      if(window.ANTICUERPOS_EMULATORS===true && /^demo-/.test(cfg.projectId) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
        firebase.auth().useEmulator('http://127.0.0.1:9099',{disableWarnings:true});
        fbDb.useEmulator('127.0.0.1',8080);
      }
      return fbDb;
    }catch(e){ console.error(e); return null; }
  }
  /* La identidad del jugador es su usuario anónimo de Firebase Auth: las reglas de
     Firestore la usan para saber quién es el anfitrión, quién está sentado y de quién es el turno. */
  var authPromise = null;
  function ensureAuth(){
    if(authPromise) return authPromise;
    authPromise = new Promise(function(resolve, reject){
      if(typeof firebase==='undefined' || !firebase.auth){ reject(new Error('Firebase Auth no está cargado')); return; }
      var unsub = firebase.auth().onAuthStateChanged(function(user){
        if(user){ unsub(); resolve(user.uid); }
        else firebase.auth().signInAnonymously().catch(reject);
      }, reject);
    });
    authPromise.catch(function(){ authPromise = null; });
    return authPromise;
  }
  function matchmakingEndpoint(){
    var url=window.ANTICUERPOS_MATCHMAKING_URL;
    return presenceEndpoint()&&typeof url==='string'&&(/^https:\/\//.test(url)||
      (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1):5001\//.test(url)))?url:null;
  }
  var publicSearch=null;
  var publicButton=document.getElementById('btnPublicDuel');
  publicButton.hidden=!matchmakingEndpoint();
  publicButton.addEventListener('click',startPublicDuel);
  function publicCall(search,action){
    var user=firebase.auth().currentUser;
    if(!user)return Promise.reject(Error('AUTH'));
    var abort=new AbortController(),timer=setTimeout(function(){abort.abort();},12000);
    return user.getIdToken().then(function(token){
      return fetch(search.url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
        body:JSON.stringify({data:{action:action,session:search.session}}),signal:abort.signal});
    }).then(function(resp){if(!resp.ok)throw Error('MATCH');return resp.json();}).then(function(json){
      if(!json||!json.result||typeof json.result.status!=='string')throw Error('MATCH');
      return json.result;
    }).finally(function(){clearTimeout(timer);});
  }
  function finishPublicSearch(search,message,result){
    if(publicSearch!==search)return;
    clearTimeout(search.timer);clearTimeout(search.authTimer);publicSearch=null;onlineJoining=false;
    document.getElementById('overlayRoot').innerHTML='';
    if(result&&result.status==='matched'&&isBalancedOnlineRoom(result.room)){
      MY_ID=search.uid;
      onlineRoomCode=result.room;onlineRoomRef=fbDb.collection('rooms').doc(result.room);
      isOnlineHost=false;
      try{localStorage.setItem('anticuerpos_room',result.room);}catch(e){}
      onlineHint('');enterLobby();return;
    }
    onlineHint(T(message),message==='public.error');
    publicButton.focus({preventScroll:true});
  }
  function cancelPublicSearch(search,message){
    if(publicSearch!==search)return;
    search.cancelled=true;search.message=message;clearTimeout(search.timer);
    var cancel=document.getElementById('cancelPublicDuel');if(cancel)cancel.disabled=true;
    if(!search.uid){finishPublicSearch(search,message);return;}
    if(search.busy)return; // A serialized cancel avoids racing a search started by this client.
    search.busy=true;
    publicCall(search,'cancel').then(function(result){
      finishPublicSearch(search,message,result);
    }).catch(function(){finishPublicSearch(search,'public.cancelPending');});
  }
  function pollPublicSearch(search){
    if(publicSearch!==search)return;
    if(search.cancelled){cancelPublicSearch(search,search.message);return;}
    if(Date.now()>=search.deadline||document.hidden){cancelPublicSearch(search,'public.timeout');return;}
    search.busy=true;
    publicCall(search,'search').then(function(result){
      search.busy=false;
      if(publicSearch!==search)return;
      if(search.cancelled){cancelPublicSearch(search,search.message);return;}
      if(result.status==='matched'&&isBalancedOnlineRoom(result.room)){finishPublicSearch(search,'public.found',result);return;}
      if(result.status==='busy'){finishPublicSearch(search,'public.busy');return;}
      if(result.status!=='waiting'&&result.status!=='retry'){cancelPublicSearch(search,'public.error');return;}
      search.failures=0;
      search.timer=setTimeout(function(){pollPublicSearch(search);},5000);
    }).catch(function(){
      search.busy=false;if(publicSearch!==search)return;
      if(search.cancelled){cancelPublicSearch(search,search.message);return;}
      if(++search.failures>=2){cancelPublicSearch(search,'public.error');return;}
      search.timer=setTimeout(function(){pollPublicSearch(search);},5000);
    });
  }
  function startPublicDuel(){
    if(onlineJoining||onlineRoomRef)return;
    var url=matchmakingEndpoint(),db=ensureFirebase();
    if(!url||!db||!window.crypto||!window.crypto.getRandomValues){onlineHint(T('online.notConfigured'),true);return;}
    var bytes=new Uint8Array(16);window.crypto.getRandomValues(bytes);
    var search={uid:null,url:url,session:Array.from(bytes,function(n){return n.toString(16).padStart(2,'0');}).join(''),
      deadline:Date.now()+90000,busy:true,failures:0,timer:null,cancelled:false};
    publicSearch=search;onlineJoining=true;
    document.getElementById('overlayRoot').innerHTML='<div class="overlay" id="publicSearchOverlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="publicSearchTitle"><h3 id="publicSearchTitle">'+T('public.searching')+'</h3><p role="status">'+T('public.wait')+'</p><button id="cancelPublicDuel">'+T('public.cancel')+'</button></div></div>';
    var cancel=document.getElementById('cancelPublicDuel');
    cancel.onclick=function(){cancelPublicSearch(search,'public.cancelled');};
    document.getElementById('publicSearchOverlay').onkeydown=function(e){if(e.key==='Escape')cancelPublicSearch(search,'public.cancelled');if(e.key==='Tab'){e.preventDefault();cancel.focus();}};
    cancel.focus();
    search.authTimer=setTimeout(function(){finishPublicSearch(search,'public.error');},12000);
    ensureAuth().then(function(uid){if(publicSearch!==search)return;clearTimeout(search.authTimer);search.busy=false;search.uid=uid;pollPublicSearch(search);}).catch(function(){finishPublicSearch(search,search.cancelled?search.message:'public.error');});
  }

  function generateRoomCode(){
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var s=presenceEndpoint()?'B-':'';
    for(var i=0;i<4;i++) s += alphabet[Math.floor(Math.random()*alphabet.length)];
    return s;
  }

  function createOnlineRoom(){
    if(onlineJoining) return;
    var db = ensureFirebase();
    if(!db){ onlineHint(T('online.notConfigured'), true); return; }
    MY_NAME = sanitizeName(document.getElementById('nameInput').value);
    localStorage.setItem('anticuerpos_name', MY_NAME);
    onlineJoining=true;
    var code = generateRoomCode();
    onlineHint(T('online.creating'));
    ensureAuth().then(function(uid){
      MY_ID = uid;
      function reserve(attempt){
        var ref=db.collection('rooms').doc(code);
        return db.runTransaction(function(tx){
          return tx.get(ref).then(function(snap){
            if(snap.exists) return false;
            tx.set(ref,{
              status:'lobby', hostId:MY_ID,
              hostPing:firebase.firestore.FieldValue.serverTimestamp(),
              expireAt:expiresIn(ROOM_TTL_MS),
              seats:[{clientId:MY_ID,name:MY_NAME,isBot:false}],
              uids:[MY_ID],createdAt:Date.now()
            });
            return true;
          });
        }).then(function(ok){
          if(ok){ onlineRoomRef=ref; return; }
          if(attempt>=5) throw new Error(T('online.stale'));
          code=generateRoomCode(); return reserve(attempt+1);
        },function(err){
          if(err.code==='permission-denied' && attempt<5){ code=generateRoomCode(); return reserve(attempt+1); }
          throw err;
        });
      }
      return reserve(0);
    }).then(function(){
      onlineJoining=false;
      onlineRoomCode = code;
      isOnlineHost = true;
      localStorage.setItem('anticuerpos_room', code);
      onlineHint('');
      enterLobby();
    }).catch(function(err){ onlineJoining=false; onlineHint(T('online.createFail',{m:err.message}), true); });
  }

  function joinOnlineRoom(){
    if(onlineJoining) return;
    var db = ensureFirebase();
    if(!db){ onlineHint(T('online.notConfigured'), true); return; }
    var code = (document.getElementById('codeInput').value||'').trim().toUpperCase();
    if(!validOnlineCode(code)){ onlineHint(T('online.codeLen'), true); return; }
    if(isPresenceRoom(code) && !presenceEndpoint()){onlineHint(T('online.version'),true);return;}
    MY_NAME = sanitizeName(document.getElementById('nameInput').value);
    localStorage.setItem('anticuerpos_name', MY_NAME);
    onlineJoining=true;
    var ref = db.collection('rooms').doc(code);
    onlineHint(T('online.joining'));
    ensureAuth().then(function(uid){
      MY_ID = uid;
      return db.runTransaction(function(tx){
        return tx.get(ref).then(function(snap){
          if(!snap.exists) throw new Error('NOT_FOUND');
          var data = snap.data();
          if(data.gameState && !supportedOnlineGame(data.gameState,code)) throw new Error('VERSION');
          var seats = data.seats||[];
          var already = seats.some(function(s){ return s.clientId===MY_ID; });
          /* quien ya estaba sentado puede volver a entrar aunque la partida haya empezado */
          if(data.status!=='lobby' && !already) throw new Error('STARTED');
          if(!already){
            if(seats.length>=5) throw new Error('FULL');
            seats = seats.concat([{clientId:MY_ID, name:MY_NAME, isBot:false}]);
            tx.update(ref, {seats:seats, uids:(data.uids||[]).concat([MY_ID])});
          }
          isOnlineHost = data.hostId===MY_ID;
        });
      });
    }).then(function(){
      onlineJoining=false;
      onlineRoomCode = code;
      onlineRoomRef = ref;
      localStorage.setItem('anticuerpos_room', code);
      onlineHint('');
      enterLobby();
    }).catch(function(err){
      onlineJoining=false;
      var m = err && err.message;
      var msg = m==='NOT_FOUND' ? T('online.notFound')
        : m==='STARTED' ? T('online.started')
        : m==='FULL' ? T('online.full')
        : m==='VERSION' ? T('online.version')
        : T('online.joinFail',{m:m});
      onlineHint(msg, true);
    });
  }

  /* deja a cero lo de la partida anterior (revancha) */
  function resetGameUi(){
    state = null; winShown = false; powerToastShown = false; lastLogShown = null; seenCardIds = {};
    prevSlots = null; prevCounts = null; prevLogKey = null; touched = {}; gameFlags = {hit:false};
    hostBotScheduledTurn = -1; drawGuard = -1;
    clearSelection(); discardMode = false; discardMarks = [];
  }
  function enterLobby(){
    resetOnlineSync(); resetGameUi();
    winShown = false; powerToastShown = false; lastLogShown = null; seenCardIds = {};
    showScreen('lobby');
    cancelOnlineRetry(); onlineRetryCount=0;
    subscribeOnlineRoom();
    startHostWatch();
    if(isPresenceRoom(onlineRoomCode)) startPresence();
  }
  function subscribeOnlineRoom(){
    if(!onlineRoomRef) return;
    var epoch=++onlineListenerEpoch;
    if(onlineUnsub) onlineUnsub();
    onlineRoomFresh=false; hostBotScheduledTurn=-1;
    startHandListeners();
    var listeningRoom=onlineRoomRef;
    onlineUnsub = listeningRoom.onSnapshot({includeMetadataChanges:true},function(snap){
      if(onlineRoomRef!==listeningRoom || epoch!==onlineListenerEpoch) return;
      onlineRoomFresh=!snap.metadata.fromCache && !snap.metadata.hasPendingWrites;
      if(!snap.exists){
        if(!onlineRoomFresh){if(state && GAME_MODE==='online') render(); else if(lastRoom && lastRoom.status==='lobby') renderLobby(lastRoom); return;}
        document.getElementById('overlayRoot').innerHTML='';
        toast(T('online.closed')); leaveOnlineRoomSilently(); state=null; goToSetup(); return;
      }
      var data = snap.data();
      /* Una copia de caché no confirma una expulsión, cambio de anfitrión o revancha. */
      if(!onlineRoomFresh){
        if(state && GAME_MODE==='online') render();
        else if(lastRoom && lastRoom.status==='lobby') renderLobby(lastRoom);
        return;
      }
      if(!(data.seats||[]).some(function(s){return s.clientId===MY_ID;})){
        document.getElementById('overlayRoot').innerHTML=''; toast(T('online.kicked')); leaveOnlineRoomSilently(); state=null; goToSetup(); return;
      }
      if(data.gameState && !supportedOnlineGame(data.gameState,onlineRoomCode)){
        document.getElementById('overlayRoot').innerHTML=''; toast(T('online.version'),4000); leaveOnlineRoomSilently(); state=null; goToSetup(); return;
      }
      trackHost(data);
      onlineLatestData=data;
      if(isPresenceRoom(onlineRoomCode)) presenceTick();
      if(data.status==='lobby'){
        if(document.getElementById('screenLobby').hidden){   /* revancha: vuelven todos a la sala */
          resetOnlineSync(); onlineRoomFresh=!snap.metadata.fromCache && !snap.metadata.hasPendingWrites;
          document.getElementById('overlayRoot').innerHTML = '';
          resetGameUi();
          showScreen('lobby');
          toast(T('online.rematch'), 2600);
        }
        onlineLatestData=data; onlineHealthy(); renderLobby(data);
      } else if(data.status==='playing' || data.status==='over'){
        onlineLatestData=data;
        if(onlineRoomFresh) onlineConfirmed=onlineClone(data.gameState);
        onlineHealthy();
        if(onlinePending){ settleOnlineWrite(); return; }
        applyOnlineRoomState(data);
      }
    }, function(err){ retryOnlineListeners(listeningRoom,epoch,err); });
  }
  function applyOnlineRoomState(data){
    GAME_MODE = 'online';
    isOnlineHost = data.hostId===MY_ID;
    state = onlineClone(data.gameState);
    if(isOnlineHost) startBotHandListeners();
    else if(botListening){
      botHandUnsubs.forEach(function(u){ u(); });
      botHandUnsubs = []; botHands = {}; botHandReady = {}; botListening = false;
    }
    attachHands();
    if(document.getElementById('screenGame').hidden) showScreen('game');
    render();
    if(onlineRoomFresh && data.status==='over' && !winShown){
      winShown = true;
      var w = state.players.find(function(p){ return p.id===state.winnerId; });
      if(w) showWin(w);
    }
    onlineTurnHooks();
  }

  function renderLobby(data){
    document.getElementById('roomCodeDisplay').textContent = onlineRoomCode;
    document.getElementById('presenceInfo').hidden = !isPresenceRoom(onlineRoomCode);
    isOnlineHost = data.hostId===MY_ID;
    var seats = data.seats||[];
    if(!seats.some(function(s){ return s.clientId===MY_ID; })){
      toast(T('online.kicked'));
      leaveOnlineRoomSilently(); goToSetup();
      return;
    }
    document.getElementById('seatsList').innerHTML = seats.map(function(s){
      var isHost = s.clientId===data.hostId;
      var canRemove = onlineRoomFresh && isOnlineHost && !isHost;
      return '<div class="seat-row">'+
        '<span class="seat-name">'+escapeHtml(s.name)+(isPresenceRoom(onlineRoomCode)&&!s.isBot?presenceBadge(s.clientId):'')+(isHost?' <b class="host-badge">'+T('badge.host')+'</b>':'')+(s.isBot?' <b class="bot-badge">'+T('badge.bot')+'</b>':'')+'</span>'+
        (canRemove? '<button class="seat-remove" data-id="'+s.clientId+'">✕</button>' : '')+
      '</div>';
    }).join('');
    document.getElementById('lobbyHostActions').hidden = !isOnlineHost;
    document.getElementById('lobbyWaitingMsg').hidden = isOnlineHost;
    document.getElementById('btnStartOnline').disabled = !onlineRoomFresh || seats.length<2;
    document.getElementById('btnAddBot').disabled = !onlineRoomFresh || seats.length>=5;
  }

  document.getElementById('seatsList').addEventListener('click', function(e){
    var btn = e.target.closest('.seat-remove'); if(!btn || !onlineRoomRef || !onlineRoomFresh || !isOnlineHost) return;
    var idToRemove = btn.dataset.id;
    var ref=onlineRoomRef;
    fbDb.runTransaction(function(tx){return tx.get(ref).then(function(snap){
      if(!snap.exists || ref!==onlineRoomRef) return;
      var data = snap.data();
      if(data.status!=='lobby' || data.hostId!==MY_ID || idToRemove===MY_ID) return;
      var seats = (data.seats||[]).filter(function(s){ return s.clientId!==idToRemove; });
      var uids = (data.uids||[]).filter(function(u){ return u!==idToRemove; });
      tx.update(ref,{seats:seats, uids:uids});
    });}).catch(function(err){toast(T('online.syncFail',{m:err.message}));});
  });
  document.getElementById('btnAddBot').addEventListener('click', function(){
    if(!onlineRoomRef || !onlineRoomFresh || !isOnlineHost) return;
    var ref=onlineRoomRef;
    fbDb.runTransaction(function(tx){return tx.get(ref).then(function(snap){
      if(!snap.exists || ref!==onlineRoomRef) return;
      var data = snap.data();
      if(data.status!=='lobby' || data.hostId!==MY_ID) return;
      var seats = data.seats||[];
      if(seats.length>=5) return;
      var botNum = seats.filter(function(s){ return s.isBot; }).length+1;
      var names = botNames();
      seats = seats.concat([{clientId:'bot_'+Date.now()+'_'+botNum, name:(names[(botNum-1)%names.length]||('CPU '+botNum)), isBot:true}]);
      tx.update(ref,{seats:seats});
    });}).catch(function(err){toast(T('online.syncFail',{m:err.message}));});
  });
  document.getElementById('btnStartOnline').addEventListener('click', function(){
    if(!onlineRoomRef || !onlineRoomFresh || !isOnlineHost) return;
    var ref=onlineRoomRef;
    fbDb.runTransaction(function(tx){ return tx.get(ref).then(function(snap){
      if(!snap.exists) return;
      var data = snap.data();
      var seats = data.seats||[];
      if(data.status!=='lobby' || data.hostId!==MY_ID || seats.length<2) return;
      var botIndex=0;
      var players = seats.map(function(s){
        var board={}; COLORS.forEach(function(c){ board[c]=null; });
        var player={id:s.clientId, name:s.name, isBot:!!s.isBot, board:board, wasInfected:false};
        if(player.isBot){
          player.persona=botIndex++%4;
          player.avatar=player.persona+1;
          player.name=botNames()[player.persona];
        }
        return player;
      });
      var deck = buildDeck();
      var hands = {}, handCounts = {};
      players.forEach(function(p){
        hands[p.id] = [];
        while(hands[p.id].length<HAND_SIZE){ if(deck.length===0) break; hands[p.id].push(deck.pop()); }
        handCounts[p.id] = hands[p.id].length;
      });
      var gs = { matchId:Date.now(), revision:0, players:players, deck:deck, discard:[], turn:Math.floor(Math.random()*players.length), turnCount:0, log:[{k:'start', p:{}}], over:false, winnerId:null, handCounts:handCounts, gloveFor:[], difficulty:difficulty };
      /* las manos van a documentos privados (hands/{uid}); en la sala solo queda cuántas cartas tiene cada uno */
      var start={status:'playing',gameState:gs};
      if(isPresenceRoom(ref.id)){
        gs.onlineProtocol=2;gs.powerRules=isBalancedOnlineRoom(ref.id)?2:1;start.gameStartedAt=firebase.firestore.FieldValue.serverTimestamp();
      }
      tx.update(ref,start);
      players.forEach(function(p){ tx.set(ref.collection('hands').doc(p.id), {cards: hands[p.id], expireAt: expiresIn(HAND_TTL_MS)}); });
    }); }).catch(function(err){ toast(T('online.startFail',{m:err.message})); });
  });

  function leaveOnlineRoomSilently(removeFromSeats){
    stopPresence();
    ++onlineListenerEpoch; cancelOnlineRetry(); onlineRetryCount=0;
    if(onlineUnsub){ onlineUnsub(); onlineUnsub=null; }
    resetOnlineSync(); turnKey=null; clearTimeout(skipTimer);
    stopHandListeners();
    stopHostWatch();
    if(removeFromSeats && onlineRoomRef){
      var ref = onlineRoomRef, leavingId=MY_ID;
      fbDb.runTransaction(function(tx){return tx.get(ref).then(function(snap){
        if(!snap.exists) return;
        var data = snap.data();
        if(data.hostId===leavingId){
          /* Ceder el cargo con la lista de asientos confirmada, no una copia antigua. */
          var next = (data.seats||[]).find(function(s){ return !s.isBot && s.clientId!==leavingId; });
          if(next && (data.status==='lobby' || data.status==='playing')){
            var upd = {hostId: next.clientId};
            if(data.status==='lobby'){
              upd.seats = (data.seats||[]).filter(function(s){ return s.clientId!==leavingId; });
              upd.uids = (data.uids||[]).filter(function(u){ return u!==leavingId; });
            }
            tx.update(ref,upd); return;
          }
          (data.seats||[]).forEach(function(s){ tx.delete(ref.collection('hands').doc(s.clientId)); });
          tx.delete(ref); return;
        }
        if(data.status!=='lobby' || (data.uids||[]).indexOf(leavingId)<0) return;
        var seats=(data.seats||[]).filter(function(s){ return s.clientId!==leavingId; });
        var uids=(data.uids||[]).filter(function(u){ return u!==leavingId; });
        tx.update(ref,{seats:seats, uids:uids});
      });}).catch(function(){});
    }
    localStorage.removeItem('anticuerpos_room');
    onlineRoomRef=null; onlineRoomCode=null; hostBotScheduledTurn=-1;
  }

  /* ---- Traspaso de anfitrión ----
     El anfitrión escribe un latido (hostPing, hora del servidor) cada HEARTBEAT_MS. Los demás miran si
     cambia, con su propio reloj. Si no cambia en HOST_TIMEOUT_MS, el primer humano de la lista (los
     siguientes esperan 10 s más cada uno) se hace anfitrión con una transacción; las reglas de Firestore
     solo lo permiten si en el servidor han pasado más de 40 s desde el último latido. */
  var HEARTBEAT_MS = 15000, HOST_TIMEOUT_MS = 45000;
  /* Limpieza de salas abandonadas: cada documento lleva una fecha expireAt que Firestore usa como TTL
     (política "Time-to-live" en la consola, para rooms y hands). El latido del anfitrión renueva la de
     la sala y cada jugada renueva la de las manos; si nadie los renueva, Firestore los borra solo. */
  var ROOM_TTL_MS = 6*3600*1000, HAND_TTL_MS = 12*3600*1000;
  function expiresIn(ms){ return firebase.firestore.Timestamp.fromMillis(Date.now()+ms); }
  var hostTimer = null, lastBeatAt = 0, lastRoom = null, lastHostId = null, lastPingKey = null, hostChangeAt = 0, takingOver = false;

  function trackHost(data){
    var ping = data.hostPing && data.hostPing.toMillis ? data.hostPing.toMillis() : 'pendiente';
    var key = data.hostId+'|'+ping;
    if(key!==lastPingKey){ lastPingKey = key; hostChangeAt = Date.now(); }
    if(lastHostId!==null && data.hostId!==lastHostId){
      hostBotScheduledTurn=-1;
      if(data.hostId===MY_ID) toast(T('online.nowHost'), 3000);
      else {
        var h = (data.seats||[]).find(function(s){ return s.clientId===data.hostId; });
        toast(T('online.hostIs',{n: h ? h.name : T('online.anotherPlayer')}), 3000);
      }
    }
    lastHostId = data.hostId;
    lastRoom = data;
    isOnlineHost = data.hostId===MY_ID;
  }
  function startHostWatch(){
    stopHostWatch();
    hostChangeAt = Date.now();
    hostTimer = setInterval(function(){
      if(!onlineRoomRef || !lastRoom || !onlineRoomFresh) return;
      if(isPresenceRoom(onlineRoomCode) && document.hidden) return;
      if(isOnlineHost){
        if(lastRoom.status!=='over' && Date.now()-lastBeatAt>=HEARTBEAT_MS){
          lastBeatAt = Date.now();
          onlineRoomRef.update({hostPing: firebase.firestore.FieldValue.serverTimestamp(), expireAt: expiresIn(ROOM_TTL_MS)}).catch(function(){});
        }
        return;
      }
      checkHostAlive();
    }, 5000);
  }
  function stopHostWatch(){
    if(hostTimer){ clearInterval(hostTimer); hostTimer = null; }
    lastBeatAt=0; lastRoom = null; lastHostId = null; lastPingKey = null; takingOver = false;
  }
  function checkHostAlive(){
    if(takingOver || lastRoom.status==='over') return;
    var humans = (lastRoom.seats||[]).filter(function(s){ return !s.isBot && s.clientId!==lastRoom.hostId; });
    var rank = humans.findIndex(function(s){ return s.clientId===MY_ID; });
    if(rank<0 || Date.now()-hostChangeAt < HOST_TIMEOUT_MS + rank*10000) return;
    takeOverHost();
  }
  function takeOverHost(){
    takingOver = true;
    var ref = onlineRoomRef, seen = lastRoom;
    function millis(d){ return d.hostPing && d.hostPing.toMillis ? d.hostPing.toMillis() : 0; }
    fbDb.runTransaction(function(tx){
      return tx.get(ref).then(function(snap){
        if(!snap.exists) return;
        var d = snap.data();
        if(d.hostId!==seen.hostId || d.status==='over' || millis(d)!==millis(seen)) return;   /* dio señales de vida */
        tx.update(ref, {hostId: MY_ID, hostPing: firebase.firestore.FieldValue.serverTimestamp()});
      });
    }).then(function(){ takingOver = false; }, function(err){ takingOver = false; console.warn('traspaso', err); });
  }

  /* ---- Manos privadas ----
     En la sala (rooms/{code}) solo hay tableros, mazo, descarte y cuántas cartas tiene cada jugador.
     La mano de cada jugador vive en rooms/{code}/hands/{uid}, que solo puede leer su dueño
     (y el anfitrión, para las CPUs). */
  var myHandCards = [], myHandReady = false, handUnsub = null;
  var botHands = {}, botHandReady = {}, botHandUnsubs = [], botListening = false;
  var drawGuard = -1, gloveBusy = {};

  function handsCol(){ return onlineRoomRef.collection('hands'); }

  function startHandListeners(){
    stopHandListeners();
    var ref=onlineRoomRef, epoch=onlineListenerEpoch;
    handUnsub = handsCol().doc(MY_ID).onSnapshot({includeMetadataChanges:true},function(s){
      if(ref!==onlineRoomRef || epoch!==onlineListenerEpoch) return;
      myHandCards = s.exists ? (s.data().cards||[]) : [];
      myHandReady = s.exists && !s.metadata.fromCache && !s.metadata.hasPendingWrites;
      onlineHealthy(); afterHandChange();
    }, function(err){ retryOnlineListeners(ref,epoch,err); });
  }
  function startBotHandListeners(){
    if(botListening || !state) return;
    botListening = true;
    state.players.forEach(function(p){
      if(!p.isBot) return;
      var ref=onlineRoomRef, epoch=onlineListenerEpoch;
      botHandUnsubs.push(handsCol().doc(p.id).onSnapshot({includeMetadataChanges:true},function(s){
        if(ref!==onlineRoomRef || epoch!==onlineListenerEpoch || !isOnlineHost || !botListening) return;
        botHands[p.id] = s.exists ? (s.data().cards||[]) : [];
        botHandReady[p.id] = s.exists && !s.metadata.fromCache && !s.metadata.hasPendingWrites;
        onlineHealthy(); afterHandChange();
      }, function(err){ if(isOnlineHost && botListening) retryOnlineListeners(ref,epoch,err); }));
    });
  }
  function stopHandListeners(){
    if(handUnsub){ handUnsub(); handUnsub = null; }
    botHandUnsubs.forEach(function(u){ u(); });
    botHandUnsubs = []; botHands = {}; botHandReady = {}; botListening = false;
    myHandCards = []; myHandReady = false; drawGuard = -1; gloveBusy = {};
  }
  /* pone en `state` las manos que este cliente tiene permiso de ver: la suya y, si es el anfitrión, las de las CPUs */
  function attachHands(){
    if(!state) return;
    state.players.forEach(function(p){
      if(p.id===MY_ID) p.hand = myHandCards.slice();
      else if(p.isBot && isOnlineHost && botHandReady[p.id]) p.hand = botHands[p.id].slice();
      else delete p.hand;
    });
  }
  function afterHandChange(){
    if(!state || GAME_MODE!=='online') return;
    if(onlinePending){ settleOnlineWrite(); return; }
    attachHands();
    render();
    onlineTurnHooks();
  }
  function publicState(handOwners){
    var gs = JSON.parse(JSON.stringify(state));
    gs.handCounts = gs.handCounts || {};
    gs.gloveFor = gs.gloveFor || [];
    gs.players.forEach(function(p){
      if((handOwners||[]).some(function(owner){ return owner.id===p.id; })) gs.handCounts[p.id] = p.hand.length;
      delete p.hand;
    });
    return gs;
  }
  /* Las jugadas se guardan solamente si la sala y las manos siguen iguales
     a las que se usaron para decidirlas. Una transacción rechaza copias antiguas. */
  function pushOnlineState(handOwners, onFail){
    if(!onlineRoomRef || onlinePending || !onlineConfirmed || !onlineRoomFresh) return;
    var ref=onlineRoomRef, base=onlineClone(onlineConfirmed), next=publicState(handOwners);
    next.revision=(base.revision||0)+1;
    var owners=(handOwners||[]).map(function(p){
      return {id:p.id, before:onlineClone(p.id===MY_ID?myHandCards:(botHands[p.id]||[])), after:onlineClone(p.hand||[])};
    });
    var pending={ref:ref, base:base, next:next, owners:owners, ack:false, stats:onlineStats};
    onlineStats={}; onlinePending=pending; render();
    fbDb.runTransaction(function(tx){
      return tx.get(ref).then(function(snap){
        var d=snap.exists && snap.data();
        if(!d || d.status!=='playing' || !sameOnlineState(d.gameState,base)) throw new Error(T('online.stale'));
        var cp=d.gameState.players[d.gameState.turn];
        if(cp.id!==MY_ID && !(cp.isBot && d.hostId===MY_ID)) throw new Error(T('online.stale'));
        return Promise.all(owners.map(function(owner){
          return tx.get(ref.collection('hands').doc(owner.id)).then(function(h){
            if(!h.exists || !sameOnlineState(h.data().cards,owner.before)) throw new Error(T('online.stale'));
          });
        })).then(function(){
          tx.update(ref,{gameState:next,status:next.over?'over':'playing'});
          owners.forEach(function(owner){ tx.set(ref.collection('hands').doc(owner.id),{cards:owner.after,expireAt:expiresIn(HAND_TTL_MS)}); });
        });
      });
    }).then(function(){
      if(onlinePending!==pending || onlineRoomRef!==ref) return;
      Object.keys(pending.stats).forEach(function(k){ STATS[k]+=pending.stats[k]; });
      if(Object.keys(pending.stats).length) saveStats();
      pending.ack=true; settleOnlineWrite();
      /* Un ACK puede llegar antes que los listeners. Si se atascan, volver a
         suscribir sin repetir la escritura ni descartar el ACK. */
      if(onlinePending===pending) setTimeout(function(){
        if(onlinePending===pending && onlineRoomRef===ref) retryOnlineListeners(ref,onlineListenerEpoch);
      },8000);
    },function(err){
      if(onlinePending!==pending || onlineRoomRef!==ref) return;
      if(onFail) onFail();
      // No repetir automáticamente una jugada antigua. Restaurar los listeners
      // y esperar datos del servidor; esto también funciona al recuperar conexión.
      onlinePending=null; onlineStats={}; clearSelection(); discardMode=false; discardMarks=[];
      retryOnlineListeners(ref,onlineListenerEpoch,err); toast(T('online.syncFail',{m:err.message}),3200);
    });
  }
  function settleOnlineWrite(){
    var p=onlinePending, gs=onlineConfirmed;
    if(!p || !p.ack || !onlineRoomFresh || !gs || sameOnlineState(gs,p.base)) return;
    if(gs.matchId===p.next.matchId && gs.turnCount<=p.next.turnCount && (gs.revision||0)<=p.next.revision &&
      p.owners.some(function(o){
        var ready=o.id===MY_ID?myHandReady:botHandReady[o.id], cards=o.id===MY_ID?myHandCards:botHands[o.id];
        return !ready || !sameOnlineState(cards,o.after);
      })) return;
    onlinePending=null;
    cancelOnlineRetry();
    if(onlineLatestData) applyOnlineRoomState(onlineLatestData);
  }

  /* Guante de Látex: quien lo sufre descarta su mano (el anfitrión lo hace por las CPUs) */
  function respondGlove(id, cards){
    if(gloveBusy[id]) return;
    gloveBusy[id] = true;
    var ref = onlineRoomRef, handRef = handsCol().doc(id), match=state.matchId;
    fbDb.runTransaction(function(tx){
      return tx.get(ref).then(function(snap){
        var gs = snap.exists && snap.data().gameState;
        if(!gs || gs.matchId!==match || (gs.gloveFor||[]).indexOf(id)<0) return;
        return tx.get(handRef).then(function(handSnap){
        if(!handSnap.exists) throw new Error(T('online.stale'));
        var currentCards=handSnap.data().cards||[];
        var upd = {};
        var remaining = gs.gloveFor.filter(function(x){ return x!==id; });
        upd['gameState.discard'] = (gs.discard||[]).concat(currentCards);
        upd['gameState.gloveFor'] = remaining;
        upd['gameState.handCounts.'+id] = 0;
        if(remaining.length===0 && !gs.over){   /* la última víctima pasa el turno que el Guante dejó pendiente */
          upd['gameState.turn'] = (gs.turn+1) % gs.players.length;
          upd['gameState.turnCount'] = (gs.turnCount||0)+1;
        }
        tx.update(ref, upd);
        tx.set(handRef, {cards: [], expireAt: expiresIn(HAND_TTL_MS)});
        });
      });
    }).then(function(){ if(ref===onlineRoomRef) gloveBusy[id] = false; }, function(err){ if(ref===onlineRoomRef){ gloveBusy[id] = false; console.warn('guante', err); } });
  }
  function respondGloveIfNeeded(){
    var pending = state.gloveFor || [];
    if(!pending.length) return;
    if(pending.indexOf(MY_ID)>-1 && myHandReady && (state.onlineProtocol!==2 || presenceCanPlay())) respondGlove(MY_ID, myHandCards.slice());
    if(isOnlineHost) pending.forEach(function(id){
      if(id!==MY_ID && botHandReady[id]) respondGlove(id, (botHands[id]||[]).slice());
    });
  }
  /* cada jugador roba al empezar SU turno */
  function maybeDrawMyHand(){
    if(!isHumanTurn() || !myHandReady) return;
    var p = me();
    if(!p.hand || p.hand.length>=HAND_SIZE || drawGuard===state.turnCount) return;
    drawGuard = state.turnCount;
    var before = p.hand.length;
    drawToHand(p);
    if(p.hand.length===before) return;
    pushOnlineState([p], function(){ drawGuard = -1; });
  }
  function onlineTurnHooks(){
    if(!state || state.over || onlinePending || !onlineRoomFresh) return;
    if(state.onlineProtocol===2) requestAbsentCpu();
    respondGloveIfNeeded();
    if(glovePending()) return;   /* primero se descartan las manos, luego se roba y se juega */
    maybeDrawMyHand();
    if(isOnlineHost) maybeRunHostBotTurn();
  }

  function maybeRunHostBotTurn(){
    var cp = currentPlayer();
    if(!cp || !cp.isBot || !botHandReady[cp.id] || onlinePending || !onlineRoomFresh || (state.handCounts && state.handCounts[cp.id]!==botHands[cp.id].length)) return;
    if(glovePending()) return;
    if(hostBotScheduledTurn===state.turnCount) return;
    hostBotScheduledTurn = state.turnCount;
    var expectedTurnCount = state.turnCount, expectedMatchId = state.matchId, expectedRoom = onlineRoomRef, expectedEpoch=onlineListenerEpoch;
    setTimeout(function(){
      if(GAME_MODE!=='online' || !isOnlineHost || !expectedRoom || onlineRoomRef!==expectedRoom || expectedEpoch!==onlineListenerEpoch || !state || state.over || state.matchId!==expectedMatchId || state.turnCount!==expectedTurnCount) return;
      if(onlinePending || !onlineRoomFresh || !botHandReady[currentPlayer().id]){
        hostBotScheduledTurn=-1; return;
      }
      attachHands();
      var bot = currentPlayer();
      if(!bot.isBot || !bot.hand || (state.handCounts && state.handCounts[bot.id]!==bot.hand.length)){ hostBotScheduledTurn=-1; return; }
      drawToHand(bot);
      var action = decideBotAction(bot);
      if(action.type==='play'){
        if(action.card.type==='treatment') playTreatment(bot, action.card, action.target||{});
        else playCard(bot, action.card, action.target);
      } else {
        discardAndRedraw(bot, action.cardIds);
      }
      endOnlineTurn();
      pushOnlineState([bot]);
    }, 900);
  }

  /* Diálogos: etiqueta, foco inicial, ciclo de Tab y retorno al control de origen. */
  function modalTabTarget(items, active, backwards){
    if(!items.length) return null;
    var i=items.indexOf(active);
    if(i<0) return backwards?items[items.length-1]:items[0];
    if(backwards && i===0) return items[items.length-1];
    if(!backwards && i===items.length-1) return items[0];
    return null;
  }
  function installModalAccessibility(){
    var root=document.getElementById('overlayRoot');
    var screens=Array.from(document.querySelectorAll('#app > .screen'));
    var modal=null, opener=null, lastTrigger=null;
    var focusSelector='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]';
    function visible(el){return el && el.isConnected && !el.disabled && el.getClientRects().length>0;}
    function screenControl(el){return screens.some(function(screen){return screen.contains(el);});}
    function focusables(el){return Array.from(el.querySelectorAll(focusSelector)).filter(function(c){return visible(c)&&c.tabIndex>=0;});}
    document.addEventListener('focusin',function(e){if(!modal && screenControl(e.target)) lastTrigger=e.target;});
    document.addEventListener('click',function(e){
      var c=e.target.closest('button, a[href], input, select, textarea');
      if(!modal && c && screenControl(c)) lastTrigger=c;
    },true);
    function sync(){
      var next=root.querySelector('.overlay .modal');
      if(next===modal) return;
      if(next && !modal) opener=screenControl(document.activeElement)?document.activeElement:lastTrigger;
      modal=next;
      screens.forEach(function(screen){screen.inert=!!modal;});
      if(!modal){
        if(!visible(document.activeElement) || !screenControl(document.activeElement)){
          var fallback=screens.find(function(screen){return !screen.hidden && visible(screen);});
          var target=visible(opener)?opener:fallback && focusables(fallback)[0];
          if(target) target.focus({preventScroll:true});
        }
        opener=null;
        return;
      }
      modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
      var heading=modal.querySelector('h2,h3');
      if(heading && !modal.hasAttribute('aria-labelledby')){
        if(!heading.id) heading.id='ac-dialog-heading';
        modal.setAttribute('aria-labelledby',heading.id);
      }
      modal.tabIndex=-1;
      if(!modal.contains(document.activeElement)){
        if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
        else modal.focus({preventScroll:true});
      }
    }
    new MutationObserver(sync).observe(root,{childList:true});
    document.addEventListener('keydown',function(e){
      if(!modal || !modal.isConnected || e.defaultPrevented) return;
      if(e.key==='Tab'){
        var items=focusables(modal), target=modalTabTarget(items,document.activeElement,e.shiftKey);
        if(target || !items.length){e.preventDefault();(target||modal).focus();}
      }else if(e.key==='Escape'){
        var close=modal.querySelector('#helpClose,#statsClose,#a11yClose,#xpClose,#closeDoctors,#advClose,#advInfoClose,#rankClose,#dailyClose,#eventClose,#backupClose,#recoveryClose,#closeDoctorProfile');
        if(close){e.preventDefault();close.click();}
      }
    });
    sync();
  }
  installModalAccessibility();

  /* ================= AUTO-REJOIN ================= */
  function tryAutoRejoin(){
    var db = ensureFirebase();
    if(!db) return;
    var savedRoom;
    try{savedRoom=localStorage.getItem('anticuerpos_room');}catch(e){return;}
    if(!savedRoom || !validOnlineCode(savedRoom) || (isPresenceRoom(savedRoom)&&!presenceEndpoint())) return;
    var ref=db.collection('rooms').doc(savedRoom), uid;
    // No modificar la sesión local si el usuario ha iniciado/continuado una partida mientras llega la red.
    function stillIdle(){return !state&&!onlineRoomRef&&!onlineJoining&&!document.getElementById('screenSetup').hidden;}
    ensureAuth().then(function(id){
      uid=id; if(!stillIdle())return null;
      return ref.get({source:'server'});
    }).then(function(snap){
      if(!snap||!stillIdle()||localStorage.getItem('anticuerpos_room')!==savedRoom)return;
      if(!snap.exists){localStorage.removeItem('anticuerpos_room');return;}
      var data=snap.data();
      if(data.gameState && !supportedOnlineGame(data.gameState,savedRoom)){onlineHint(T('online.version'),true);return;}
      var roster=data.seats||(data.gameState&&data.gameState.players)||[];
      if(!roster.some(function(s){return (s.clientId||s.id)===uid;})){localStorage.removeItem('anticuerpos_room');return;}
      MY_ID=uid; onlineRoomCode=savedRoom; onlineRoomRef=ref;
      var savedName=localStorage.getItem('anticuerpos_name');
      if(savedName)MY_NAME=savedName;
      enterLobby();
    }).catch(function(){});
  }
  /* Si se abre un enlace de invitación (?sala=ABCD) se prepara la unión a esa sala; si ya estabas
     en esa misma sala se vuelve a entrar sola, y si estabas en otra, la invitación manda. */
  var invitedCode = applyInvite();
  var savedRoomNow = null; try{ savedRoomNow = localStorage.getItem('anticuerpos_room'); }catch(e){}
  if(!invitedCode || invitedCode===savedRoomNow){
    tryAutoRejoin();
    window.addEventListener('online',tryAutoRejoin);
  }

})();
