const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('app.js','utf8'),css=fs.readFileSync('interface.css','utf8'),sw=fs.readFileSync('sw.js','utf8'),lang=fs.readFileSync('i18n.js','utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size,'Duplicated element ID');
for(const id of ['screenSetup','screenLobby','screenGame','modeSelect','localOptions','onlineOptions','oppSelect','diffSelect','lobbyDiff','pickDoctor','resumePanel','btnResume','btnDiscardSave','btnStartLocal','btnAdventure','btnDaily','btnTutorial','btnStats','btnA11y','myBoard','bodyProgress','turnIndicator'])assert.ok(ids.includes(id),id);
assert.ok(html.indexOf('styles.css')<html.indexOf('interface.css'));
assert.ok(sw.includes("'./interface.css'"));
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
const ctx={document:{getElementById:id=>els[id]},state:{over:false},MY_ID:'human',currentPlayer:()=>player,me:()=>player,
  T:(k,p)=>p?k+':'+p.n:k,escapeHtml:s=>s,selection:{cardId:null},isHumanTurn:()=>true,COLORS:['heart','brain','lung','kidney'],
  readyCount:p=>Object.values(p.board).filter(o=>o&&o.status!=='infected').length,
  slotHTML:(p,c)=>c,renderMarkup:(el,markup)=>el.markup=markup};
vm.runInNewContext(part('function renderTopbar','function renderOpponents')+part('function renderMyBoard','function renderHand'),ctx);
ctx.renderTopbar();assert.equal(els.turnIndicator.dataset.turn,'mine');
ctx.renderMyBoard();assert.equal(els.bodyProgress.textContent,'myBody.progress:2');assert.equal(els.bodyProgress.dataset.complete,'false');
player.board.brain.status='vaccinated';player.board.kidney={status:'healthy'};ctx.renderMyBoard();assert.equal(els.bodyProgress.textContent,'myBody.progress:4');assert.equal(els.bodyProgress.dataset.complete,'true');
ctx.state.over=true;ctx.renderTopbar();assert.equal(els.turnIndicator.dataset.turn,'over');
console.log('Contrato de interfaz OK (no es prueba de renderizado)');
