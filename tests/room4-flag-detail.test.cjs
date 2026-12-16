const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),source=fs.readFileSync(path.join(root,'room4.js'),'utf8');
const section=source.slice(source.indexOf('const R4_FLAG_COLORS='),source.indexOf('const R4_MOON_CROPS='));
function run(code){return vm.runInNewContext(section+';'+code);}
test('all twelve flags are scalable vector artwork, including five former atlas crops',()=>{
 const flags=JSON.parse(run('JSON.stringify(R4_FLAG_EXHIBIT.map(entry=>({id:entry.id,image:entry.image,markup:r4ReferenceFlag(entry)})))'));
 assert.equal(flags.length,12);
 for(const entry of flags){
  assert.ok(!entry.markup.includes('moon-views-atlas'));
  if(entry.image){
   const file=fs.readFileSync(path.join(root,entry.image),'utf8');
   assert.match(file,/<svg\b/);assert.match(file,/viewBox=/);
   assert.doesNotMatch(file,/<(?:image|script|foreignObject)\b/i);
  }else assert.match(entry.markup,/<svg\b/);
 }
 for(const id of ['CHINA','FRANCE','UNITED KINGDOM','UNITED STATES','INDIA','SPAIN'])assert.match(flags.find(entry=>entry.id===id).image,/\.svg$/);
});
test('enlargement does not reveal or alter the five ratio puzzle answers',()=>{
 const puzzle=run('r4ColorRatioPuzzle()');
 assert.doesNotMatch(puzzle,/<svg|POLAND|SPAIN|BELGIUM|THAILAND|ITALY/);
 assert.equal((puzzle.match(/33\.3%/g)||[]).length,9);
 assert.match(puzzle,/0\.02%/);
 assert.deepEqual(JSON.parse(run('JSON.stringify(R4_LIGHT_CLUES.map(clue=>clue.position))')),[3,4,4,2,2]);
});

test('clicking each flag opens its detail; Back and Escape preserve the exhibit page and focus',()=>{
 const moonCode=source.slice(source.indexOf('const R4_FLAG_COLORS='),source.indexOf('function r4Door()'));
 let focused,escapeHandler;
 const element=()=>({hidden:false,textContent:'',scrollTop:0,innerHTML:'',handlers:{},addEventListener(type,handler){this.handlers[type]=handler},click(){this.handlers.click?.()},focus(){focused=this},replaceChildren(){this.innerHTML=''}});
 const overlay=element(),exhibit=element(),header=element(),countries=element(),detail=element(),flagTitle=element(),flagLarge=element(),flagBack=element(),prev=element(),next=element(),output=element(),exit=element();
 detail.hidden=true;prev.dataset={moonStep:'-1'};next.dataset={moonStep:'1'};
 const controls={'header':header,'.r4-world-countries':countries,'.r4-flag-detail':detail};
 exhibit.querySelector=key=>controls[key];detail.querySelector=key=>({'.r4-flag-title':flagTitle,'.r4-flag-large':flagLarge,'.r4-flag-back':flagBack})[key];
 overlay.querySelector=key=>({'.r4-world-exhibit':exhibit,'.r4-world-countries':countries,'output':output,'[data-moon-step="-1"]':prev,'[data-moon-step="1"]':next,'.device-close':exit})[key];
 overlay.querySelectorAll=key=>key==='[data-moon-step]'?[prev,next]:[];
 let cards=[];Object.defineProperty(countries,'innerHTML',{get(){return cards.map(c=>c.dataset.flag).join(',')},set(html){cards=[...html.matchAll(/data-flag="([^"]+)"/g)].map(m=>Object.assign(element(),{dataset:{flag:m[1]}}))}});
 countries.querySelectorAll=key=>key==='[data-flag]'?cards:[];
 const ctx={document:{createElement:()=>overlay},game:{querySelector:()=>null,appendChild(){}},activateDeviceModal(a,b,c,d,onEscape){escapeHandler=onEscape}};
 vm.runInNewContext(moonCode+';r4Moon();',ctx);
 for(let page=1;page<=2;page++){
  assert.equal(cards.length,6);assert.equal(output.textContent,page+' / 2');
  for(const card of cards){
   card.click();
   assert.equal(detail.hidden,false);assert.equal(countries.hidden,true);assert.equal(header.hidden,true);
   assert.match(flagLarge.innerHTML,/r4-reference-flag/);assert.ok(flagTitle.textContent.endsWith('の国旗'));assert.equal(focused,flagBack);
   if(card.dataset.flag==='CHINA')assert.equal(escapeHandler(),true);else flagBack.click();
   assert.equal(detail.hidden,true);assert.equal(countries.hidden,false);assert.equal(header.hidden,false);assert.equal(focused,card);
   assert.equal(flagLarge.innerHTML,'');assert.equal(output.textContent,page+' / 2');
  }
  if(page===1)next.click();
 }
 assert.equal(escapeHandler(),false,'Escape outside detail closes the normal exhibit');
});

test('the fourth LIGHT hint resolves similar flag ratios without stating the answer',()=>{
 const code=source.slice(source.indexOf('function r4Hana(){'),source.indexOf('function r4Complete(){'));
 let topics;
 const state={hanaSleepSeen:true,completed:false,lightPuzzleInspected:true,lightPuzzle:false};
 vm.runInNewContext(code+';r4Hana();',{room4State:state,r4All:()=>false,PuzzleHints:{choose(id,items){topics=items}}});
 const light=topics.find(topic=>topic.id==='r4_light');
 assert.equal(light.steps.length,4);
 assert.match(light.steps[3],/意味のある英単語/);
 assert.doesNotMatch(light.steps[3],/LIGHT/);
 state.lightPuzzle=true;
 vm.runInNewContext(code+';r4Hana();',{room4State:state,r4All:()=>false,PuzzleHints:{choose(id,items){topics=items}}});
 assert.equal(topics.some(topic=>topic.id==='r4_light'),false);
});
