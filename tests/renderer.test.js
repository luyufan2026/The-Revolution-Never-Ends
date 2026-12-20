import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,visibleState} from '../server/game-state.js';
globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
globalThis.document={documentElement:{lang:'en'}};
const {game,home,esc}=await import('../js/renderer.js');
const {setLanguage}=await import('../js/i18n.js');
test('every screen renders for both roles in both languages, including the redacted first chapter',()=>{
 for(const language of ['en','zh']){
  setLanguage(language);assert(home('idle').includes('CREATE SESSION')||home('idle').includes('创建房间'));
  for(const chapter of [0,1,2,3,4,5,6,7,8])for(const me of [0,1]){
   const s=createState('JANUS-TEST');s.chapter=chapter;s.players=[{socket:{}},{socket:{}}];s.policies.publication='B';
   s.foundingDeclaration={fields:['First','Second','<script>alert(1)</script>'],text:'First\nSecond\n<script>alert(1)</script>',version:0};
   if(chapter>=6)s.identityRevealed=true;
   if(chapter===8){s.ending='AMENDMENT';s.endingReason='constitution';}
   const html=game(visibleState(s,me),{status:'connected',originalOpen:true});assert(html.length>500,`${language}/${chapter}/${me}`);assert(!html.includes('<script>alert(1)</script>'));
  }
 }
});
test('all ending and epilogue screens render without losing the role-specific disconnection',()=>{
 for(const ending of ['STATE','COLLAPSE','AMENDMENT','LOOP','DISCONNECTION'])for(const me of [0,1]){
  const s=createState('JANUS-TEST');s.chapter=8;s.ending=ending;s.identityRevealed=true;s.players=[{socket:{}},{socket:{}}];s.allegianceDecisions={0:'obey',1:'dialogue'};
  const view=visibleState(s,me);
  for(const ui of [{},{epilogue:true},{epilogue:true,finalTitle:true}]){const html=game(view,{status:'connected',...ui});assert(html.includes(ui.finalTitle?'THE REVOLUTION':ui.epilogue?'2070.11.24':ending==='AMENDMENT'?'ENDING III':'ENDING'));}
 }
 assert.equal(esc('<img src=x onerror="alert(1)">'),'&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
});
test('all narrative screens use answer buttons; only the optional chat remains a text area',()=>{
 setLanguage('zh');
 for(const chapter of [1,2,3,4,7])for(const me of [0,1]){
  const s=createState('CHOICES');s.chapter=chapter;s.players=[{socket:{}},{socket:{}}];s.identityRevealed=chapter===7;
  const html=game(visibleState(s,me),{status:'connected'});
  assert.equal((html.match(/<textarea/g)||[]).length,1,`${chapter}/${me}`);
  assert(html.includes('id="chat-text"'));assert(!html.includes('data-editor'));assert(!html.includes('id="signature"'));assert(!html.includes('id="report-text"'));assert(!html.includes('type="number"'));assert(!html.includes('type="range"'));
  if(chapter===1)assert.equal((html.match(/data-action="document-choice"/g)||[]).length,9);
  if(chapter===7)assert.equal((html.match(/data-action="document-choice"/g)||[]).length,18);
 }
});
