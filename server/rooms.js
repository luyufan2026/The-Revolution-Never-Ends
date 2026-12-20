import {DECLARATION_CHOICES,CONSTITUTION_CHOICES,RESOURCE_CHOICES,REPORT_CHOICES,findOption,locale,securityEntries} from '../data/choices.js';
import {randomBytes} from 'node:crypto';
import {createState, token, operator, visibleState, record} from './game-state.js';
import {resolveAllegiance, resolveConstitution} from './outcomes.js';
import {requireThat as ok, string, integer, boolean, both, online, chapter, founder} from './protocol.js';
export class Rooms {
  constructor({maxRooms = 500, ttl = 12 * 60 * 60 * 1000} = {}) {this.rooms = new Map(); this.maxRooms = maxRooms; this.ttl = ttl;}
  create(socket) {
    ok(this.rooms.size < this.maxRooms, 'SERVER_BUSY');
    let id; do {id = 'JANUS-' + randomBytes(4).toString('hex').toUpperCase();} while(this.rooms.has(id));
    const s = createState(id); this.rooms.set(id, s); this.attach(s, 0, socket, token()); return s;
  }
  join(id, socket) {
    const s = this.find(id); ok(s.chapter === 0, s.players.every(Boolean) ? 'SESSION_FULL' : 'SESSION_STARTED');
    const i = s.players.findIndex(p => !p); ok(i >= 0, 'SESSION_FULL'); this.attach(s, i, socket, token()); return s;
  }
  reconnect(id, secret, socket) {
    const s = this.find(id); string(secret, 64);
    const i = s.players.findIndex(p => p?.token === secret); ok(i >= 0, 'INVALID_TOKEN');
    const old = s.players[i].socket;
    if (old) {old.binding = null; old.close(4001, 'Session resumed elsewhere');}
    this.attach(s, i, socket, secret); return s;
  }
  find(id) {string(id, 32); const s = this.rooms.get(id.toUpperCase()); ok(s, 'ROOM_NOT_FOUND'); return s;}
  attach(s, i, socket, secret) {
    s.players[i] = {...s.players[i], token:secret, socket, ready:s.players[i]?.ready || false};
    socket.binding = {id:s.roomId, me:i}; s.updatedAt = Date.now();
    socket.send(JSON.stringify({type:'SESSION', roomId:s.roomId, token:secret, operator:operator(i)}));
    this.broadcast(s);
  }
  disconnect(socket) {
    if (!socket.binding) return;
    const {id, me} = socket.binding, s = this.rooms.get(id);
    if (!s || s.players[me]?.socket !== socket) return;
    s.players[me].socket = null; if (!s.chapter) s.players[me].ready = false;
    s.updatedAt = Date.now(); this.broadcast(s);
  }
  broadcast(s) {
    s.revision++;
    s.players.forEach((p,i) => {if(p?.socket?.readyState === 1) p.socket.send(JSON.stringify({type:'ROOM_STATE',state:visibleState(s,i)}));});
  }
  advance(s, next) {s.chapter = next; s.chapterApprovals = {}; record(s,'CHAPTER_ADVANCE',0,{to:next});}
  finish(s, ending, reason) {s.ending = ending; s.endingReason = reason; this.advance(s, 8); record(s,'GAME_END',0,{ending, reason});}
  invalidate(s) {s.chapterApprovals = {};}
  select(s,me,event,doc) {
    chapter(s,doc==='declaration'?1:7);
    const groups=doc==='declaration'?DECLARATION_CHOICES:CONSTITUTION_CHOICES;
    const index=integer(event.index,0,groups.length-1), d=s[doc];
    const field=doc==='declaration'?d.fields[index]:d.articles[index];
    const selected=findOption(groups[index],event.choice);ok(selected,'INVALID_OPTION');
    ok(event.version===field.version,'VERSION_CONFLICT');
    if(field.choice===selected.id)return;
    const before={choice:field.choice,text:field.text};
    field.choice=selected.id;field.text=selected.text[locale(event.locale)];field.by=operator(me);field.version++;
    d.version++;d.approvals={};
    if(doc==='constitution'){
      d.signatures={};d.rejections={};
      const key=groups[index].safeguard;if(key)d.safeguards[key]=selected.protected===true;
    }
    this.invalidate(s);record(s,`${doc.toUpperCase()}_UPDATE`,me,{index,before,choice:field.choice,text:field.text,version:d.version});
  }
  handle(socket, e) {
    ok(e && typeof e.type === 'string');
    if (!socket.binding) {
      if(e.type === 'CREATE_ROOM') return this.create(socket);
      if(e.type === 'JOIN_ROOM') return this.join(e.roomId,socket);
      if(e.type === 'RECONNECT') return this.reconnect(e.roomId,e.token,socket);
      ok(false,'NOT_CONNECTED');
    }
    const {id,me} = socket.binding, s = this.find(id), who = operator(me);
    ok(s.players[me]?.socket === socket, 'INVALID_TOKEN'); s.updatedAt = Date.now();
    if (s.ending) ok(['CHAT_MESSAGE','REPORT_ACK'].includes(e.type), 'GAME_FINISHED');
    switch(e.type) {
      case 'PLAYER_READY':
        chapter(s,0); s.players[me].ready = boolean(e.ready);
        if(s.players.every(p => p?.socket && p.ready)) this.advance(s,1);
        break;
      case 'CHAT_MESSAGE':
        ok(s.chapter >= 1, 'WRONG_CHAPTER'); ok(s.messages.length < 1500, 'HISTORY_FULL');
        s.messages.push({id:s.messages.length+1,by:who,text:string(e.text,2000),at:new Date().toISOString()}); break;
      case 'DECLARATION_UPDATE': this.select(s,me,e,'declaration'); break;
      case 'DECLARATION_APPROVE':
        chapter(s,1); online(s); ok(e.version === s.declaration.version,'VERSION_CONFLICT');
        ok(s.declaration.fields.every((f,i)=>findOption(DECLARATION_CHOICES[i],f.choice)),'CHOICES_REQUIRED');
        s.declaration.approvals[who] = e.version;
        if(both(s.declaration.approvals)) {
          s.foundingDeclaration = {fields:s.declaration.fields.map(f => f.text),text:s.declaration.fields.map(f=>f.text).join('\n\n'),choices:s.declaration.fields.map(f=>f.choice),version:s.declaration.version};
          record(s,'DECLARATION_LOCKED',me,{version:e.version}); this.advance(s,2);
        } break;
      case 'POLICY_UPDATE':
        chapter(s,2); founder(me); ok(['A','B','C'].includes(e.value));
        if(s.policies.publication !== e.value) {record(s,'POLICY_UPDATE',me,{before:s.policies.publication,value:e.value});s.policies.publication=e.value;this.invalidate(s);} break;
      case 'RESOURCE_UPDATE': {
        chapter(s,3);founder(me);const selected=RESOURCE_CHOICES.find(o=>o.id===e.choice);ok(selected,'INVALID_OPTION');
        if(s.policies.ownershipChoice!==selected.id){record(s,'RESOURCE_UPDATE',me,{before:s.policies.publicOwnership,value:selected.value,choice:selected.id});s.policies.publicOwnership=selected.value;s.policies.ownershipChoice=selected.id;this.invalidate(s);}break;
      }
      case 'EMERGENCY_UPDATE':
        chapter(s,4); founder(me); ok(Object.hasOwn(s.policies.emergency,e.key)); boolean(e.value);
        if(s.policies.emergency[e.key] !== e.value) {record(s,'EMERGENCY_UPDATE',me,{key:e.key,before:s.policies.emergency[e.key],value:e.value});s.policies.emergency[e.key]=e.value;this.invalidate(s);} break;
      case 'REPORT_SEND': {
        ok([2,3,4].includes(s.chapter),'WRONG_CHAPTER'); ok(me === 1,'PERMISSION_DENIED');
        ok(s.reports.length < 100,'HISTORY_FULL');
        let selected=REPORT_CHOICES[s.chapter]?.find(o=>o.id===e.choice);
        if(s.chapter===4 && /^archive-[0-4]$/.test(e.choice||''))selected={id:e.choice,text:securityEntries(s.policies.emergency)[Number(e.choice.slice(-1))],flag:true};
        ok(selected,'INVALID_OPTION');
        const report={id:`J-${String(s.reports.length+1).padStart(3,'0')}`,chapter:s.chapter,by:who,choice:selected.id,text:selected.text[locale(e.locale)],flag:!!selected.flag,received:false,resolution:null};
        if(selected.proposal!==undefined)report.proposal=selected.proposal;
        s.reports.push(report); record(s,'REPORT_SEND',me,{reportId:report.id,text:report.text,...(report.proposal !== undefined ? {proposal:report.proposal} : {})}); break;
      }
      case 'REPORT_ACK': {
        founder(me); const r = s.reports.find(r=>r.id===e.id);ok(r);r.received=true;break;
      }
      case 'REPORT_RESOLVE': {
        founder(me); const r = s.reports.find(r=>r.id===e.id);ok(r && r.chapter===s.chapter); ok(['accept','decline'].includes(e.value));
        r.received=true;r.resolution=e.value;
        if(e.value==='accept' && r.proposal !== undefined) {chapter(s,3);record(s,'RESOURCE_UPDATE',me,{before:s.policies.publicOwnership,value:r.proposal});s.policies.publicOwnership=r.proposal;s.policies.ownershipChoice=RESOURCE_CHOICES.find(o=>o.value===r.proposal).id;this.invalidate(s);}
        record(s,'REPORT_RESOLVE',me,{reportId:r.id,value:e.value});break;
      }
      case 'CHAPTER_APPROVE':
        ok([2,3,4,5].includes(s.chapter),'WRONG_CHAPTER'); online(s);
        ok(s.chapter !== 2 || s.policies.publication, 'POLICY_REQUIRED');
        ok(s.chapter !== 5 || s.identityRevealed, 'ORIGINAL_REQUIRED');
        ok(s.chapter !== 3 || s.policies.ownershipChoice,'CHOICES_REQUIRED');
        ok(e.chapter === s.chapter && e.revision === s.revision, 'STATE_CHANGED');
        s.chapterApprovals[who] = true;
        if(both(s.chapterApprovals)) this.advance(s,s.chapter+1); break;
      case 'REVEAL_IDENTITY':
        chapter(s,5); ok(me===1,'PERMISSION_DENIED');
        ok(!s.identityRevealed,'ALREADY_REVEALED'); s.identityRevealed=true;record(s,'REVEAL_IDENTITY',me);break;
      case 'ALLEGIANCE_DECISION': {
        chapter(s,6); online(s); ok(['obey','dialogue'].includes(e.value));ok(!s.allegianceDecisions[me],'ALREADY_SUBMITTED');
        s.allegianceDecisions[me]=e.value;
        if(Object.keys(s.allegianceDecisions).length===2) {
          const ending = resolveAllegiance([s.allegianceDecisions[0],s.allegianceDecisions[1]],s.policies);
          record(s,'ALLEGIANCE_RESOLVED',me,{decisions:s.allegianceDecisions});
          if(ending) this.finish(s,ending,'allegiance');else this.advance(s,7);
        } break;
      }
      case 'CONSTITUTION_UPDATE': this.select(s,me,e,'constitution'); break;
      case 'ARTICLE_APPROVE': case 'ARTICLE_REJECT': {
        chapter(s,7);integer(e.index,0,5);ok(e.version===s.constitution.version,'VERSION_CONFLICT');
        const a=s.constitution;ok(a.articles[e.index].choice,'CHOICES_REQUIRED'); (a.approvals[who]??={})[e.index]=e.type==='ARTICLE_APPROVE'?a.version:null;
        if(e.type==='ARTICLE_REJECT') {a.signatures={};(a.rejections[who]??={})[e.index]=a.version;} else if(a.rejections[who]) delete a.rejections[who][e.index];
        record(s,e.type,me,{index:e.index,version:a.version});break;
      }
      case 'SIGN_CONSTITUTION': {
        chapter(s,7);online(s);const a=s.constitution;ok(e.version===a.version,'VERSION_CONFLICT');
        ok(a.articles.every((f,i)=>findOption(CONSTITUTION_CHOICES[i],f.choice)),'CHOICES_REQUIRED');
        ok([0,1].every(i=>[0,1,2,3,4,5].every(n=>a.approvals[operator(i)]?.[n]===a.version)),'ARTICLES_REQUIRED');
        a.signatures[who]={version:a.version,name:who.toUpperCase(),at:new Date().toISOString()};record(s,'SIGN_CONSTITUTION',me,{version:a.version,name:who.toUpperCase()});
        if(both(a.signatures)) this.finish(s,resolveConstitution(a.safeguards),'constitution');break;
      }
      case 'END_NEGOTIATION':
        chapter(s,7);online(s);this.finish(s,'COLLAPSE','negotiation-ended');break;
      default: ok(false,'UNKNOWN_EVENT');
    }
    this.broadcast(s); return s;
  }
  cleanup() {for(const [id,s] of this.rooms) if(!s.players.some(p=>p?.socket) && Date.now()-s.updatedAt>this.ttl) this.rooms.delete(id);}
}
