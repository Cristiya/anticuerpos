// Generated from app.js by build-engine.cjs. Do not edit.
'use strict';
module.exports=function cpuTurn(game,ownerId,cards){
  const COLORS=['heart','brain','lung','kidney'],HAND_SIZE=3,TUTORIAL=false;
  const colorLabel=k=>k,T=k=>k,statCount=()=>{};
  let gameFlags={hit:false};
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

  function nextTurnIndex(){
    var n = state.players.length, i = (state.turn+1)%n, guard = 0;
    while(state.players[i].skip && guard++<n){
      state.players[i].skip = false;
      addLog('asleep', {a:state.players[i].name, ai:state.players[i].id});
      i = (i+1)%n;
    }
    return i;
  }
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
  function endOnlineTurn(){
    var w = checkAnyWin();
    if(w){ state.turnCount=(state.turnCount||0)+1; state.over=true; state.winnerId=w.id; return; }
    if((state.gloveFor||[]).length>0) return;
    state.turnCount = (state.turnCount||0)+1;
    if(state.bonus){ state.bonus = false; }   /* poder de doctor: vuelve a jugar el mismo */
    else state.turn = nextTurnIndex();
  }
  
  GAME_MODE='online'; MY_ID=ownerId; state=JSON.parse(JSON.stringify(game));
  const actor=state.players.find(p=>p.id===ownerId);
  if(!actor||state.over||state.adv||state.onlineProtocol!==2||![1,2].includes(state.powerRules))throw Error('Invalid game');
  actor.hand=JSON.parse(JSON.stringify(cards));
  if(state.gloveFor.length){
    if(!state.gloveFor.includes(ownerId))throw Error('Invalid glove response');
    state.discard.push(...actor.hand); actor.hand=[];
    state.gloveFor=state.gloveFor.filter(id=>id!==ownerId);
    if(!state.gloveFor.length){state.turn=(state.turn+1)%state.players.length;state.turnCount++;}
  }else{
    if(currentPlayer()!==actor)throw Error('Invalid turn');
    drawToHand(actor);
    const action=decideBotAction(actor);
    if(action.type==='play'){
      if(action.card.type==='treatment')playTreatment(actor,action.card,action.target||{});
      else playCard(actor,action.card,action.target);
    }else if(action.type==='discard')discardAndRedraw(actor,action.cardIds);
    endOnlineTurn();
  }
  addLog('cpuSubstitute',{a:actor.name,ai:ownerId});
  state.handCounts[ownerId]=actor.hand.length;
  const hand=actor.hand; state.players.forEach(p=>delete p.hand);
  state.revision=(game.revision||0)+1;
  return {gameState:state,cards:hand};
};
