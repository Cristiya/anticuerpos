const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('app.js','utf8'),css=fs.readFileSync('interface.css','utf8'),sw=fs.readFileSync('sw.js','utf8'),lang=fs.readFileSync('i18n.js','utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size,'Duplicated element ID');
for(const id of ['screenSetup','screenLobby','screenGame','modeSelect','localOptions','onlineOptions','oppSelect','diffSelect','lobbyDiff','pickDoctor','resumePanel','btnResume','btnDiscardSave','btnStartLocal','btnAdventure','btnDaily','btnTutorial','btnStats','btnA11y','myBoard','bodyProgress','turnIndicator','btnRecovery'])assert.ok(ids.includes(id),id);
assert.ok(html.indexOf('styles.css')<html.indexOf('interface.css'));
assert.ok(sw.includes("'./interface.css'"));
const androidBuild=fs.readFileSync('android-app/build.ps1','utf8');
const copyList=androidBuild.match(/foreach \(\$f in ([^\n]+)\) \{ Copy-Item -Path \(Join-Path \$repo \$f\)/);
assert.ok(copyList,'No se encontró la lista de recursos Android');
for(const asset of [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1])){
  assert.ok(copyList[1].includes("'"+asset+"'"),asset+' no se copia al APK/AAB');
}
function rgb(h){return h.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16));}
function mix(a,b,x){return a.map((n,i)=>n*x+b[i]*(1-x));}
function luminance(a){return a.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
const styleSource=fs.readFileSync('styles.css','utf8');
assert.ok(styleSource.includes('--tone:color-mix(in srgb,var(--card-color) 76%,#102641)'));
assert.ok(css.includes('background:color-mix(in srgb,var(--tone) 65%,#102641)'));
for(const match of styleSource.matchAll(/--c-(?:heart|brain|lung|kidney):#([0-9a-f]{6})/gi)){
  const tone=mix(rgb(match[1]),rgb('102641'),.76);
  const label=mix(tone,rgb('102641'),.65);
  assert.ok(1.05/(luminance(label)+.05)>=4.5,'Bajo contraste en #'+match[1]);
}
assert.ok(html.indexOf('id="resumePanel"')<html.indexOf('id="oppSelect"'));
for(const group of ['modeSelect','oppSelect','diffSelect','lobbyDiff']){
  const block=html.slice(html.indexOf('id="'+group+'"'));
  const markup=block.slice(0,block.indexOf('</div>'));
  assert.ok(markup.includes('role="group" aria-labelledby="'+group+'Label"'));
  assert.ok(ids.includes(group+'Label'));
  assert.equal((markup.match(/aria-pressed="true"/g)||[]).length,1);
  assert.equal((markup.match(/<button/g)||[]).length,(markup.match(/aria-pressed="/g)||[]).length);
}
for(const key of ['lobby.title','myBody.progress'])assert.equal((lang.match(new RegExp("'"+key.replace('.','\\.')+"':",'g'))||[]).length,2);
assert.ok(css.includes('@media(min-width:850px)'));
assert.ok(css.includes('max-height:calc(100dvh'));
function part(a,b){const start=js.indexOf(a),end=js.indexOf(b,start);assert.ok(start>=0&&end>start,a);return js.slice(start,end)}
const els={myBoard:{},bodyProgress:{dataset:{}},turnIndicator:{dataset:{}}},player={id:'human',name:'You',board:{heart:{status:'healthy'},brain:{status:'infected'},lung:{status:'immune'},kidney:null}};
const ctx={GAME_MODE:'local',TUTORIAL:false,discardMode:false,onlinePending:false,onlineRoomFresh:true,glovePending:()=>false,document:{getElementById:id=>els[id]},state:{over:false},MY_ID:'human',currentPlayer:()=>player,me:()=>player,
  T:(k,p)=>p?k+':'+p.n:k,escapeHtml:s=>s,selection:{cardId:null},isHumanTurn:()=>true,COLORS:['heart','brain','lung','kidney'],
  readyCount:p=>Object.values(p.board).filter(o=>o&&o.status!=='infected').length,
  slotHTML:(p,c)=>c,renderMarkup:(el,markup)=>el.markup=markup};
vm.runInNewContext(part('function turnPresentation','function renderPiles')+part('function raceEnabled','var lastLogShown')+part('function renderMyBoard','function renderHand'),ctx);
ctx.renderTopbar();assert.equal(els.turnIndicator.dataset.turn,'mine');
ctx.renderMyBoard();assert.equal(els.bodyProgress.textContent,'myBody.progress:2');assert.equal(els.bodyProgress.dataset.complete,'false');
player.board.brain.status='vaccinated';player.board.kidney={status:'healthy'};ctx.renderMyBoard();assert.equal(els.bodyProgress.textContent,'myBody.progress:4');assert.equal(els.bodyProgress.dataset.complete,'true');
ctx.state.over=true;ctx.renderTopbar();assert.equal(els.turnIndicator.dataset.turn,'over');
ctx.state.over=false;ctx.GAME_MODE='online';ctx.onlinePending=true;
ctx.renderTopbar();assert.equal(els.turnIndicator.dataset.turn,'waiting');assert.equal(els.turnIndicator.markup,'turn.syncing');
ctx.onlinePending=false;ctx.onlineRoomFresh=false;ctx.renderTopbar();assert.equal(els.turnIndicator.dataset.turn,'waiting');
ctx.onlineRoomFresh=true;ctx.isHumanTurn=()=>false;ctx.renderTopbar();assert.equal(els.turnIndicator.markup,'turn.syncing');
ctx.glovePending=()=>true;ctx.renderTopbar();assert.equal(els.turnIndicator.markup,'turn.waiting');
ctx.state.over=true;ctx.onlinePending=true;ctx.renderTopbar();assert.equal(els.turnIndicator.markup,'turn.over');
ctx.state.over=false;ctx.onlinePending=false;ctx.glovePending=()=>false;player.id='bot';ctx.renderTopbar();assert.equal(els.turnIndicator.dataset.turn,'rival');
// El encabezado, indicador de estado y tarjeta del rival no deben contradecirse.
player.id='human';
const rivals=Array.from({length:4},(_,i)=>({id:'r'+i,name:'Rival '+i,hand:[],board:{}}));
els.opponents={scrollLeft:0};
ctx.state.players=[player,...rivals];
Object.assign(ctx,{currentPlayer:()=>ctx.state.players[ctx.state.turn],opponentsOf:()=>rivals,
  TUTORIAL:false,avatarHTML:()=>'',moodOf:()=>'',powerOf:()=>0,powerDescription:()=>'',powerStatus:()=>'',setStatus:s=>ctx.status=s});
for(const [pending,fresh,glove,over,turn,canPlay,mode,status,active] of [
  [false,true,false,false,1,false,'rival','status.other:Rival 0',1],
  [true,true,false,false,1,false,'waiting','status.syncing',0],
  [false,false,false,false,1,false,'waiting','status.syncing',0],
  [false,true,true,false,1,false,'waiting','status.glove',0],
  [true,false,false,true,1,false,'over','status.over',0],
  [false,true,false,false,0,false,'waiting','status.syncing',0],
  [false,true,false,false,0,true,'mine','status.mine',0],
  [false,true,false,false,4,false,'rival','status.other:Rival 3',1]
]){
  Object.assign(ctx,{onlinePending:pending,onlineRoomFresh:fresh,glovePending:()=>glove,isHumanTurn:()=>canPlay});
  Object.assign(ctx.state,{over,turn});
  ctx.renderTopbar();ctx.renderOpponents();ctx.updateStatusLine();
  assert.equal(els.turnIndicator.dataset.turn,mode);assert.equal(ctx.status,status);
  assert.equal((els.opponents.markup.match(/oppcard active/g)||[]).length,active);
  assert.equal((els.opponents.markup.match(/aria-current="true"/g)||[]).length,active);
  assert.equal((els.opponents.markup.match(/class="oppcard/g)||[]).length,4);
}
for(let idx=0;idx<4;idx++)assert.equal(lang.split("'power."+idx+".balanced':").length-1,2);
assert.ok(js.includes('powerRules:POWER_RULES_V2'));
for(const key of ['turn.waiting','turn.syncing','slot.target','hand.scroll'])assert.equal(lang.split("'"+key+"':").length-1,2);
assert.ok(ids.includes('handScrollHint'));
assert.ok(css.includes('data-graphics="low"')&&css.includes('backdrop-filter:none!important'));
assert.ok(css.includes('.hand.hand-scroll')&&css.includes('scrollbar-width:thin'));
const handHint={}, hand={children:[{offsetWidth:104},{offsetWidth:104},{offsetWidth:104},{offsetWidth:104}],clientWidth:320,
  style:{setProperty:(name,value)=>assert.equal(value,'0px')},classList:{toggle:(name,value)=>{hand.scrolling=value;}}};
const fitCtx={getComputedStyle:()=>({columnGap:'10px',paddingLeft:'12px',paddingRight:'12px'}),document:{getElementById:()=>handHint}};
vm.runInNewContext(part('function fitHand','window.addEventListener(\'resize\'',),fitCtx);
fitCtx.fitHand(hand);assert.equal(hand.scrolling,true);assert.equal(handHint.hidden,false);
hand.clientWidth=600;fitCtx.fitHand(hand);assert.equal(hand.scrolling,false);assert.equal(handHint.hidden,true);
hand.children=[];fitCtx.fitHand(hand);assert.equal(hand.scrolling,false);
const modalCtx={};vm.runInNewContext(part('function modalTabTarget','function installModalAccessibility'),modalCtx);
const a={},b={},c={};assert.equal(modalCtx.modalTabTarget([a,b,c],c,false),a);
assert.equal(modalCtx.modalTabTarget([a,b,c],a,true),c);assert.equal(modalCtx.modalTabTarget([a,b,c],b,false),null);
assert.equal(modalCtx.modalTabTarget([a,b,c],{},false),a);assert.equal(modalCtx.modalTabTarget([a,b,c],{},true),c);
assert.equal(modalCtx.modalTabTarget([],a,false),null);
assert.ok(js.includes("modal.setAttribute('aria-modal','true')")&&js.includes('screen.inert=!!modal'));
assert.ok(js.includes(`aria-pressed="'+!!(opts.selected||opts.marked)`));
console.log('Contrato de interfaz OK (no es prueba de renderizado)');
