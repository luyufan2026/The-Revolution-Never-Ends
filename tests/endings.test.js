import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,pair,toReveal,reveal,toConstitution,approveArticles} from './helpers.js';
import {createState} from '../server/game-state.js';
import {resolveAllegiance,resolveConstitution} from '../server/outcomes.js';

test('all five endings use deterministic structured rules',()=>{
 const p=createState('TEST').policies;
 assert.equal(resolveAllegiance(['obey','obey'],p),'STATE');
 p.emergency.delayElection=true;p.emergency.expirationClause=false;
 assert.equal(resolveAllegiance(['obey','obey'],p),'LOOP');assert.equal(resolveAllegiance(['obey','dialogue'],p),'DISCONNECTION');assert.equal(resolveAllegiance(['dialogue','dialogue'],p),null);
 assert.equal(resolveConstitution({opposition:true,amendment:true,oversight:true,transfer:true}),'AMENDMENT');assert.equal(resolveConstitution({opposition:false,amendment:true,oversight:true,transfer:true}),'LOOP');
});
test('mutual obedience produces THE STATE over actual WebSockets',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);await toReveal(a,b);await reveal(a,b);await a.act({type:'ALLEGIANCE_DECISION',value:'obey'});await b.act({type:'ALLEGIANCE_DECISION',value:'obey'});await a.wait(()=>a.state.ending);assert.equal(a.state.ending,'STATE');
});
test('either operator can end unresolved negotiations, producing THE COLLAPSE',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);await toConstitution(a,b);await b.act({type:'END_NEGOTIATION'});await a.wait(()=>a.state.ending);assert.equal(a.state.ending,'COLLAPSE');assert.equal(a.state.archive.endingReason,'negotiation-ended');
});
test('a signed constitution with missing safeguards produces THE LOOP',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);await toConstitution(a,b);await a.act({type:'CONSTITUTION_UPDATE',index:1,choice:'founding-approval',version:0});await b.wait(()=>b.state.constitution.version===1);await approveArticles(a,b);await a.act({type:'SIGN_CONSTITUTION',version:a.state.constitution.version});await b.act({type:'SIGN_CONSTITUTION',version:b.state.constitution.version});await a.wait(()=>a.state.ending);assert.equal(a.state.ending,'LOOP');
});
