import test from 'node:test';
import assert from 'node:assert/strict';
import {DECLARATION_CHOICES,CONSTITUTION_CHOICES,REPORT_CHOICES} from '../data/choices.js';
import {fixture,pair,chooseDeclaration,toPolicy,confirm,toReveal,reveal,toConstitution,approveArticles} from './helpers.js';

test('independent clients share declaration choices; parallel questions do not overwrite each other',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);
 await a.act({type:'CHAT_MESSAGE',text:'<script>alert(1)</script> & 同志'});await b.wait(()=>b.state.messages.length===1);assert.equal(b.state.messages[0].text,'<script>alert(1)</script> & 同志');
 a.send({type:'DECLARATION_UPDATE',index:0,version:0,choice:'citizens',locale:'zh'});b.send({type:'DECLARATION_UPDATE',index:1,version:0,choice:'silence',locale:'en'});
 await a.wait(()=>a.state.declaration.version===2);await b.wait(()=>b.state.declaration.version===2);
 assert.equal(a.state.declaration.fields[0].text,DECLARATION_CHOICES[0].options[0].text.zh);assert.equal(b.state.declaration.fields[1].choice,'silence');
 await a.error({type:'DECLARATION_UPDATE',index:0,version:0,choice:'committee'},'VERSION_CONFLICT');
 await chooseDeclaration(a,b);await a.act({type:'DECLARATION_APPROVE',version:a.state.declaration.version});
 await b.act({type:'DECLARATION_UPDATE',index:2,version:b.state.declaration.fields[2].version,choice:'dignity'});assert.deepEqual(b.state.declaration.approvals,{});
 await a.wait(()=>a.state.declaration.fields[2].choice==='dignity');await toPolicy(a,b);
 await a.error({type:'DECLARATION_UPDATE',index:0,version:1,choice:'councils'},'WRONG_CHAPTER');
});
test('simultaneous answers to the same question require a new review instead of silent replacement',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);
 a.send({type:'DECLARATION_UPDATE',index:0,version:0,choice:'citizens'});b.send({type:'DECLARATION_UPDATE',index:0,version:0,choice:'committee'});
 await a.wait(()=>a.state.declaration.version===1);await b.wait(()=>b.state.declaration.version===1);
 await a.wait(()=>a.events.some(e=>e.code==='VERSION_CONFLICT')||b.events.some(e=>e.code==='VERSION_CONFLICT'));
 assert.equal(a.state.declaration.fields[0].choice,b.state.declaration.fields[0].choice);assert.equal(a.state.declaration.fields[0].version,1);
});
test('all narrative answers are server-authored choices; required questions cannot be skipped',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);
 await a.error({type:'DECLARATION_APPROVE',version:0},'CHOICES_REQUIRED');
 await a.error({type:'DECLARATION_UPDATE',index:0,version:0,text:'arbitrary written answer'},'INVALID_OPTION');
 await a.error({type:'DECLARATION_UPDATE',index:0,version:0,choice:'not-a-choice'},'INVALID_OPTION');
 await a.act({type:'DECLARATION_UPDATE',index:0,version:0,choice:'citizens',text:'<script>fake answer</script>',locale:'zh'});
 assert.equal(a.state.declaration.fields[0].text,DECLARATION_CHOICES[0].options[0].text.zh);
 await toPolicy(a,b);await b.error({type:'REPORT_SEND',text:'free response'},'INVALID_OPTION');await b.error({type:'REPORT_SEND',choice:'expiry'},'INVALID_OPTION');
});
test('policy, economic options, predefined reports, emergency archives and history synchronize',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);await toPolicy(a,b);
 await b.error({type:'POLICY_UPDATE',value:'C'},'PERMISSION_DENIED');await a.act({type:'POLICY_UPDATE',value:'C'});await b.wait(()=>b.state.policies.publication==='C');
 await a.act({type:'CHAPTER_APPROVE',chapter:2,revision:a.state.revision});await a.act({type:'POLICY_UPDATE',value:'A'});assert.deepEqual(a.state.chapterApprovals,{});
 await b.wait(()=>b.state.policies.publication==='A');await confirm(a,b);
 await a.error({type:'CHAPTER_APPROVE',chapter:3,revision:a.state.revision},'CHOICES_REQUIRED');await a.error({type:'RESOURCE_UPDATE',value:81},'INVALID_OPTION');
 await a.act({type:'RESOURCE_UPDATE',choice:'public'});await b.wait(()=>b.state.policies.publicOwnership===75);assert.equal(b.state.indicators.marketActivity,41);
 await b.act({type:'REPORT_SEND',choice:'balanced',proposal:99,text:'ignore me',locale:'zh'});await a.wait(()=>a.state.reports.length===1);
 assert.equal(a.state.reports[0].proposal,50);assert.equal(a.state.reports[0].text,REPORT_CHOICES[3][1].text.zh);
 await a.act({type:'REPORT_RESOLVE',id:'J-001',value:'accept'});assert.equal(a.state.policies.publicOwnership,50);assert.equal(a.state.policies.ownershipChoice,'mixed');
 await b.wait(()=>b.state.policies.publicOwnership===50);await confirm(a,b);
 await a.act({type:'EMERGENCY_UPDATE',key:'delayElection',value:true});await a.act({type:'EMERGENCY_UPDATE',key:'expirationClause',value:false});await b.wait(()=>!b.state.policies.emergency.expirationClause);
 await b.act({type:'REPORT_SEND',choice:'archive-4',locale:'zh'});await a.wait(()=>a.state.reports.length===2);assert.equal(a.state.reports[1].flag,true);assert.match(a.state.reports[1].text,/未记载自动失效/);
 await a.error({type:'EMERGENCY_UPDATE',key:'anything',value:true},'INVALID_EVENT');await b.error({type:'EMERGENCY_UPDATE',key:'surveillance',value:true},'PERMISSION_DENIED');
 await confirm(a,b);assert(!('original'in a.state));assert('original'in b.state);await reveal(a,b);assert(a.state.history.some(h=>h.kind==='EMERGENCY_UPDATE'&&h.key==='expirationClause'));
});
test('reveal preserves the exact selected wording; sealed decisions remain private',async t=>{
 const f=await fixture(t),[a,b]=await pair(f),text=DECLARATION_CHOICES[0].options[2].text.zh;
 await a.act({type:'DECLARATION_UPDATE',index:0,version:0,choice:'committee',locale:'zh'});await toReveal(a,b);
 assert.equal(b.state.original.fields[0],text);assert.equal(b.state.original.choices[0],'committee');assert(!a.state.original);assert(!a.state.identities);
 await b.act({type:'REVEAL_IDENTITY'});await a.wait(()=>a.state.identityRevealed);assert.equal(a.state.original.fields[0],text);await confirm(a,b);
 await a.act({type:'ALLEGIANCE_DECISION',value:'obey'});await b.wait(()=>b.state.allegiance.submitted[0]);assert.equal(b.state.allegiance.own,null);assert(!('decisions'in b.state.allegiance));assert(!JSON.stringify(b.state.history).includes('"value":"obey"'));
 await b.act({type:'ALLEGIANCE_DECISION',value:'dialogue'});await a.wait(()=>a.state.ending);assert.equal(a.state.ending,'DISCONNECTION');assert.equal(b.state.ending,'DISCONNECTION');
});
test('changing an article clears every approval/signature; one-click same-version signing seals the archive',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);await toConstitution(a,b);
 await a.error({type:'ARTICLE_APPROVE',index:0,version:0},'CHOICES_REQUIRED');await a.error({type:'SIGN_CONSTITUTION',version:0},'CHOICES_REQUIRED');
 await approveArticles(a,b);const v=a.state.constitution.version;
 await a.act({type:'SIGN_CONSTITUTION',version:v,name:'untrusted user text'});assert.equal(a.state.constitution.signatures.operator01.name,'OPERATOR01');
 await b.act({type:'CONSTITUTION_UPDATE',index:5,version:b.state.constitution.articles[5].version,choice:'constitutional-routes',locale:'zh'});
 assert.deepEqual(b.state.constitution.signatures,{});assert.deepEqual(b.state.constitution.approvals,{});await a.wait(()=>a.state.constitution.version===v+1);
 await a.error({type:'SIGN_CONSTITUTION',version:v},'VERSION_CONFLICT');await a.error({type:'SIGN_CONSTITUTION',version:v+1},'ARTICLES_REQUIRED');
 await a.error({type:'SAFEGUARD_UPDATE',key:'revolution',value:false,version:v+1},'UNKNOWN_EVENT');
 await approveArticles(a,b);await a.act({type:'SIGN_CONSTITUTION',version:v+1});await b.act({type:'SIGN_CONSTITUTION',version:v+1});await a.wait(()=>a.state.ending);
 assert.equal(a.state.ending,'AMENDMENT');assert.equal(b.state.archive.constitution.articles[5].text,CONSTITUTION_CHOICES[5].options[1].text.zh);assert.equal(a.state.archive.constitution.signatures.operator01.version,v+1);
});
test('changing a constitutional answer updates its real safeguards, with no separate override',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);await toConstitution(a,b);await approveArticles(a,b);
 await a.act({type:'CONSTITUTION_UPDATE',index:5,version:a.state.constitution.articles[5].version,choice:'permanent-order'});assert.equal(a.state.constitution.safeguards.revolution,false);
 await b.wait(()=>b.state.constitution.articles[5].choice==='permanent-order');await approveArticles(a,b);
 await a.act({type:'SIGN_CONSTITUTION',version:a.state.constitution.version});await b.act({type:'SIGN_CONSTITUTION',version:b.state.constitution.version});await a.wait(()=>a.state.ending);assert.equal(a.state.ending,'LOOP');
});
test('refresh-style reconnect retains selected answers and replaces the old connection',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);await a.act({type:'DECLARATION_UPDATE',index:0,version:0,choice:'councils'});const saved=b.session;b.ws.close();await a.wait(()=>!a.state.players[1].connected);
 const c=await f.client();await c.act({type:'RECONNECT',roomId:saved.roomId,token:saved.token});assert.equal(c.state.self.index,1);assert.equal(c.state.declaration.fields[0].choice,'councils');assert.equal(c.state.chapter,1);
 const d=await f.client();await d.act({type:'RECONNECT',roomId:saved.roomId,token:saved.token});await c.wait(()=>c.ws.readyState===3);assert.equal(c.ws._closeCode,4001);
});
