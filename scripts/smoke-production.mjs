import {WebSocket} from 'ws';
import assert from 'node:assert/strict';
import {CONSTITUTION_CHOICES,DECLARATION_CHOICES} from '../data/choices.js';

const origin=process.argv[2] || 'https://the-revolution-never-ends.netlify.app';
const endpoint=origin.replace(/^https:/,'wss:')+'/ws';
const clients=[];
async function until(check){const deadline=Date.now()+20000;while(Date.now()<deadline){const result=check();if(result)return result;await new Promise(r=>setTimeout(r,20));}throw new Error('Production state did not synchronize before timeout');}
async function connect(){
 const c={events:[],state:null};c.ws=new WebSocket(endpoint,{origin});clients.push(c);
 await new Promise((resolve,reject)=>{c.ws.once('open',resolve);c.ws.once('error',reject);});
 c.ws.on('message',raw=>{const event=JSON.parse(raw);if(event.type==='ROOM_STATE')c.state=event.state;if(event.type==='ERROR')c.events.push({type:event.type,code:event.code});});
 return c;
}
try{
 const health=await fetch(origin+'/health');assert.equal(health.status,200);assert.equal((await health.json()).status,'ok');
 const [a,b]=await Promise.all([connect(),connect()]);
 a.ws.send(JSON.stringify({type:'CREATE_ROOM'}));await until(()=>a.state);
 b.ws.send(JSON.stringify({type:'JOIN_ROOM',roomId:a.state.roomId}));await until(()=>b.state&&a.state.players[1].connected);
 async function act(c,event){const before=c.state.revision;c.ws.send(JSON.stringify(event));await until(()=>c.state.revision>before);await until(()=>a.state.revision===b.state.revision);}
 const third=await connect();third.ws.send(JSON.stringify({type:'JOIN_ROOM',roomId:a.state.roomId}));await until(()=>third.events.some(e=>e.code==='SESSION_FULL'));third.ws.close();
 await act(a,{type:'PLAYER_READY',ready:true});await act(b,{type:'PLAYER_READY',ready:true});assert.equal(a.state.chapter,1);
 assert(!JSON.stringify(a.state).includes('2020'));assert(!JSON.stringify(b.state).includes('1970'));
 await act(a,{type:'CHAT_MESSAGE',text:'Production connectivity check.'});assert.equal(b.state.messages.at(-1).text,'Production connectivity check.');
 for(let i=0;i<3;i++)await act(i===1?b:a,{type:'DECLARATION_UPDATE',index:i,choice:DECLARATION_CHOICES[i].options[0].id,version:0,locale:'en'});
 const exact=a.state.declaration.fields.map(f=>f.text);
 await act(a,{type:'DECLARATION_APPROVE',version:a.state.declaration.version});await act(b,{type:'DECLARATION_APPROVE',version:b.state.declaration.version});
 await act(a,{type:'POLICY_UPDATE',value:'B'});await act(b,{type:'REPORT_SEND',choice:'independent-review',locale:'en'});
 async function confirm(){await act(a,{type:'CHAPTER_APPROVE',chapter:a.state.chapter,revision:a.state.revision});await act(b,{type:'CHAPTER_APPROVE',chapter:b.state.chapter,revision:b.state.revision});}
 await confirm();await act(a,{type:'RESOURCE_UPDATE',choice:'public'});assert.equal(b.state.policies.publicOwnership,75);
 await act(b,{type:'REPORT_SEND',choice:'balanced',locale:'en'});await act(a,{type:'REPORT_RESOLVE',id:'J-002',value:'accept'});assert.equal(b.state.policies.publicOwnership,50);
 await confirm();await act(a,{type:'EMERGENCY_UPDATE',key:'surveillance',value:true});assert.equal(b.state.policies.emergency.surveillance,true);await act(b,{type:'REPORT_SEND',choice:'expiry',locale:'en'});await confirm();
 assert.equal(a.state.original,undefined);assert.deepEqual(b.state.original.fields,exact);await act(b,{type:'REVEAL_IDENTITY'});assert.deepEqual(a.state.original.fields,exact);await confirm();
 await act(a,{type:'ALLEGIANCE_DECISION',value:'dialogue'});assert.equal(b.state.allegiance.decisions,undefined);await act(b,{type:'ALLEGIANCE_DECISION',value:'dialogue'});assert.equal(a.state.chapter,7);
 for(let i=0;i<6;i++)await act(i%2?b:a,{type:'CONSTITUTION_UPDATE',index:i,choice:CONSTITUTION_CHOICES[i].options[0].id,version:0,locale:'en'});
 for(let i=0;i<6;i++){await act(a,{type:'ARTICLE_APPROVE',index:i,version:a.state.constitution.version});await act(b,{type:'ARTICLE_APPROVE',index:i,version:b.state.constitution.version});}
 await act(a,{type:'SIGN_CONSTITUTION',version:a.state.constitution.version});await act(b,{type:'SIGN_CONSTITUTION',version:b.state.constitution.version});assert.equal(a.state.ending,'AMENDMENT');assert.equal(b.state.ending,a.state.ending);
 console.log(JSON.stringify({origin,status:'passed',roomId:a.state.roomId,checks:['HTTPS health','two independent WSS clients','third visitor rejected','chat sync','shared choices','policy and resource sync','reports','exact declaration reveal','sealed decisions','same-version signatures','synchronized ending'],ending:a.state.ending,signatures:Object.keys(a.state.archive.constitution.signatures).length},null,2));
}finally{for(const c of clients)c.ws.close();}
