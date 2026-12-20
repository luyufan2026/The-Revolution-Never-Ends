import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,pair} from './helpers.js';

test('rooms enforce capacity, two ready operators, isolation, and reconnect tokens',async t=>{
 const f=await fixture(t),a=await f.client(),b=await f.client(),c=await f.client();
 await a.act({type:'CREATE_ROOM'});const room=a.state.roomId;
 await a.act({type:'PLAYER_READY',ready:true});assert.equal(a.state.chapter,0);
 await b.act({type:'JOIN_ROOM',roomId:room});await c.error({type:'JOIN_ROOM',roomId:room},'SESSION_FULL');
 await c.act({type:'CREATE_ROOM'});assert.notEqual(c.state.roomId,room);assert.equal(c.state.players[1].connected,false);
 const saved=a.session;a.ws.close();await b.wait(()=>!b.state.players[0].connected);
 const d=await f.client();await d.act({type:'RECONNECT',roomId:room,token:saved.token});assert.equal(d.state.self.index,0);assert.equal(d.state.roomId,room);
 const bad=await f.client();await bad.error({type:'RECONNECT',roomId:room,token:'bad'},'INVALID_TOKEN');
 await d.act({type:'PLAYER_READY',ready:true});await b.wait(()=>b.state.players[0].ready);await b.act({type:'PLAYER_READY',ready:true});assert.equal(b.state.chapter,1);
});
test('room state never serializes partner identity, future chapters, tokens or secrets before reveal',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);
 for(const [c,other] of [[a,'2020'],[b,'1970']]){const payload=JSON.stringify(c.state);assert(!payload.includes(other));assert(!('identities'in c.state));assert(!('constitution'in c.state));assert(!('history'in c.state));assert(!payload.includes('token'));assert(!('allegiance'in c.state));}
});
test('malformed packets and unauthorized events do not mutate another role or skip chapters',async t=>{
 const f=await fixture(t),[a,b]=await pair(f);
 await b.error({type:'POLICY_UPDATE',value:'C'},'WRONG_CHAPTER');await a.error({type:'CHAPTER_APPROVE',chapter:7,revision:0},'WRONG_CHAPTER');
 await a.error({type:'DECLARATION_UPDATE',index:7,version:0,choice:'citizens'},'INVALID_EVENT');
 await a.error({type:'CHAT_MESSAGE',text:'x'.repeat(2001)},'INVALID_EVENT');
 assert.equal(a.state.chapter,1);
});
test('unknown browser origins are rejected during WebSocket upgrade',async t=>{
 const f=await fixture(t,{allowedOrigins:'https://example.github.io'});
 const {WebSocket}=await import('ws');
 const ws=new WebSocket(`ws://127.0.0.1:${f.app.server.address().port}/ws`,{origin:'https://evil.example'});
 const error=await new Promise(r=>ws.on('error',r));assert.match(error.message,/403/);ws.terminate();
});
