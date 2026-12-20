import {DECLARATION_CHOICES,CONSTITUTION_CHOICES} from '../data/choices.js';
import {WebSocket} from 'ws';
import {createJanusServer} from '../server/server.js';
export async function fixture(t,options={}) {
  const app=createJanusServer(options);await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
  const clients=[];t.after(async()=>{for(const c of clients)c.ws.terminate();await app.close();});
  async function client(){const c=new Client(`ws://127.0.0.1:${app.server.address().port}/ws`);clients.push(c);await c.open;return c;}
  return {app,client};
}
export class Client {
  constructor(url){this.events=[];this.state=null;this.session=null;this.ws=new WebSocket(url);this.open=new Promise((r,j)=>{this.ws.once('open',r);this.ws.once('error',j);});this.ws.on('message',raw=>{const e=JSON.parse(raw);this.events.push(e);if(e.type==='ROOM_STATE')this.state=e.state;if(e.type==='SESSION')this.session=e;});}
  send(e){this.ws.send(JSON.stringify(e));}
  async wait(fn){const end=Date.now()+2500;while(Date.now()<end){const found=fn();if(found)return found;await new Promise(r=>setTimeout(r,5));}throw new Error(`Timed out; last events: ${JSON.stringify(this.events.slice(-2))}`);}
  async act(e){const rev=this.state?.revision||0;this.send(e);return this.wait(()=>this.state?.revision>rev&&this.state);}
  async error(e,code){const n=this.events.length;this.send(e);return this.wait(()=>this.events.slice(n).find(x=>x.type==='ERROR'&&x.code===code));}
}
export async function pair(f){const a=await f.client(),b=await f.client();await a.act({type:'CREATE_ROOM'});await b.act({type:'JOIN_ROOM',roomId:a.state.roomId});await a.wait(()=>a.state.players[1].connected);await a.act({type:'PLAYER_READY',ready:true});await b.wait(()=>b.state.players[0].ready);await b.act({type:'PLAYER_READY',ready:true});await a.wait(()=>a.state.chapter===1);return [a,b];}
export async function confirm(a,b){let chapter=a.state.chapter;await a.act({type:'CHAPTER_APPROVE',chapter,revision:a.state.revision});await b.wait(()=>b.state.chapterApprovals.operator01);await b.act({type:'CHAPTER_APPROVE',chapter,revision:b.state.revision});await a.wait(()=>a.state.chapter!==chapter);}
export async function chooseDeclaration(a,b){for(let i=0;i<3;i++)if(!a.state.declaration.fields[i].choice)await a.act({type:'DECLARATION_UPDATE',index:i,choice:DECLARATION_CHOICES[i].options[0].id,version:a.state.declaration.fields[i].version,locale:'en'});await b.wait(()=>b.state.declaration.version===a.state.declaration.version);}
export async function toPolicy(a,b){await chooseDeclaration(a,b);await a.act({type:'DECLARATION_APPROVE',version:a.state.declaration.version});await b.wait(()=>b.state.declaration.approvals.operator01!==undefined);await b.act({type:'DECLARATION_APPROVE',version:b.state.declaration.version});await a.wait(()=>a.state.chapter===2);}
export async function toReveal(a,b){await toPolicy(a,b);await a.act({type:'POLICY_UPDATE',value:'B'});await b.wait(()=>b.state.policies.publication==='B');await confirm(a,b);await a.act({type:'RESOURCE_UPDATE',choice:'mixed'});await b.wait(()=>b.state.policies.ownershipChoice==='mixed');await confirm(a,b);await confirm(a,b);}
export async function reveal(a,b){await b.act({type:'REVEAL_IDENTITY'});await a.wait(()=>a.state.identityRevealed);await confirm(a,b);}
export async function toConstitution(a,b){await toReveal(a,b);await reveal(a,b);await a.act({type:'ALLEGIANCE_DECISION',value:'dialogue'});await b.wait(()=>b.state.allegiance.submitted[0]);await b.act({type:'ALLEGIANCE_DECISION',value:'dialogue'});await a.wait(()=>a.state.chapter===7);}
export async function chooseArticles(a,b){for(let i=0;i<6;i++)if(!a.state.constitution.articles[i].choice)await a.act({type:'CONSTITUTION_UPDATE',index:i,choice:CONSTITUTION_CHOICES[i].options[0].id,version:a.state.constitution.articles[i].version,locale:'en'});await b.wait(()=>b.state.constitution.version===a.state.constitution.version);}
export async function approveArticles(a,b){await chooseArticles(a,b);for(let i=0;i<6;i++){await a.act({type:'ARTICLE_APPROVE',index:i,version:a.state.constitution.version});await b.act({type:'ARTICLE_APPROVE',index:i,version:b.state.constitution.version});}await a.wait(()=>a.state.constitution.approvals.operator02?.[5]!==undefined);}
