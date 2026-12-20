import {JanusConnection} from './socket.js';
import {tr,language,setLanguage,errorText} from './i18n.js';
import {home,game} from './renderer.js';
import {download,exportArchive} from './archive.js';
const app=document.querySelector('#app'),notice=document.querySelector('#notice'),connection=new JanusConnection();
let state=null,rendering=false,composing=false,queuedRender=false,lastKey='',lastMessages=0;
let ui={status:'idle',victoryDismissed:false,originalOpen:false,epilogue:false,finalTitle:false};
const formDrafts=new Map(),acknowledged=new Set();
const roomParam=new URLSearchParams(location.search).get('room')?.toUpperCase()||'';
function notify(text) {notice.textContent=text;notice.classList.add('visible');clearTimeout(notice.timer);notice.timer=setTimeout(()=>notice.classList.remove('visible'),6500);}
function capture() {
  document.querySelectorAll('[data-draft]').forEach(el=>formDrafts.set(el.dataset.draft,{value:el.value,checked:el.checked}));
  const focus=document.activeElement;
  return {id:focus?.id,start:focus?.selectionStart,end:focus?.selectionEnd,scroll:window.scrollY,chat:document.querySelector('#chat-log')?.scrollTop,chatHeight:document.querySelector('#chat-log')?.scrollHeight,open:[...document.querySelectorAll('details')].map(d=>d.open)};
}
// Keep active controls alive while receiving frequent WebSocket snapshots.
// Replacing the entire DOM on focus acknowledgement would interrupt real typing.
function morph(oldNode,newNode) {
  if(oldNode.nodeType!==newNode.nodeType || oldNode.nodeName!==newNode.nodeName) {oldNode.replaceWith(newNode.cloneNode(true));return;}
  if(oldNode.nodeType===Node.TEXT_NODE) {if(oldNode.nodeValue!==newNode.nodeValue)oldNode.nodeValue=newNode.nodeValue;return;}
  if(oldNode.nodeType!==Node.ELEMENT_NODE)return;
  for(const a of [...oldNode.attributes])if(!newNode.hasAttribute(a.name))oldNode.removeAttribute(a.name);
  for(const a of [...newNode.attributes])if(oldNode.getAttribute(a.name)!==a.value)oldNode.setAttribute(a.name,a.value);
  if(oldNode.tagName==='TEXTAREA') {if(oldNode!==document.activeElement&&oldNode.value!==newNode.value)oldNode.value=newNode.value;return;}
  if(oldNode.tagName==='INPUT') {if(oldNode!==document.activeElement&&oldNode.value!==newNode.value)oldNode.value=newNode.value;if(['checkbox','radio'].includes(oldNode.type))oldNode.checked=newNode.checked;return;}
  const incoming=[...newNode.childNodes];
  for(let i=0;i<incoming.length;i++){const child=oldNode.childNodes[i];if(!child){oldNode.append(incoming[i].cloneNode(true));continue;}morph(child,incoming[i]);}
  while(oldNode.childNodes.length>incoming.length)oldNode.lastChild.remove();
}
function render() {
  if(composing){queuedRender=true;return;}
  const key=state?`${state.chapter}:${state.identityRevealed}:${ui.epilogue}:${ui.finalTitle}`:'home';
  const same=key===lastKey, saved=capture();if(!same)formDrafts.clear();lastKey=key;
  rendering=true;
  document.body.className=state?.chapter>0&&state.self.index===1?'theme-future':'theme-paper';
  if(ui.epilogue)document.body.className='theme-future';
  const html=(state?game(state,ui):home(ui.status,roomParam));
  if(same){const next=document.createElement('div');next.id='app';next.innerHTML=html;morph(app,next);}else app.innerHTML=html;
  document.querySelectorAll('[data-draft]').forEach(el=>{const d=formDrafts.get(el.dataset.draft);if(d){el.value=d.value;if(['radio','checkbox'].includes(el.type))el.checked=d.checked;}});
  if(same&&saved.id){const el=document.getElementById(saved.id);if(el){el.focus({preventScroll:true});if(typeof saved.start==='number'&&el.setSelectionRange&&['textarea','text','search'].includes(el.type||el.tagName.toLowerCase()))try{el.setSelectionRange(saved.start,saved.end);}catch{}}}
  const log=document.querySelector('#chat-log');if(log) {const nearBottom=saved.chatHeight===undefined||saved.chatHeight-(saved.chat||0)<log.clientHeight+100;log.scrollTop=state.messages.length>lastMessages&&nearBottom?log.scrollHeight:(saved.chat||0);lastMessages=state.messages.length;}
  if(same){document.querySelectorAll('details').forEach((d,i)=>{if(saved.open[i]!==undefined)d.open=saved.open[i];});window.scrollTo(0,saved.scroll);}else window.scrollTo(0,0);
  if(ui.status!=='connected'&&state)document.querySelectorAll('[data-action="document-choice"],[data-action="resource-choice"],[data-action="report-send"],[data-action="quick-chat"],[data-action="sign"],[data-action="declaration-approve"],[data-action="article-approve"],[data-action="article-reject"],[data-emergency],#chat-text').forEach(el=>el.disabled=true);
  rendering=false;
}
connection.addEventListener('status',e=>{ui.status=e.detail;render();});
connection.addEventListener('state',e=>{
  state=e.detail;render();
  if(state.self.index===0) for(const r of state.reports) if(!r.received&&!acknowledged.has(r.id)){acknowledged.add(r.id);connection.send({type:'REPORT_ACK',id:r.id});notify(tr(`FILE ${r.id} RECEIVED.`,`收到文件 ${r.id}。`));}
});
connection.addEventListener('error',e=>{notify(errorText(e.detail.code));render();});
const send=e=>{if(ui.status!=='connected'){notify(errorText('CONNECTION_LOST'));return false;}return connection.send(e);};
app.addEventListener('click',async event=>{
  const b=event.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;
  switch(action){
    case 'open-workbench':document.querySelector('#workbench').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});break;
    case 'language':setLanguage(b.dataset.value);render();break;
    case 'create':connection.start({type:'CREATE_ROOM'});break;
    case 'copy':{
      const u=new URL(location.href);u.search='';u.searchParams.set('room',state.roomId);
      try{await navigator.clipboard.writeText(u.href);notify(tr('Invitation link copied.','邀请链接已复制。'));}catch{download(`${state.roomId}-invitation.txt`,u.href,'text/plain');notify(tr('Invitation saved as a text file.','邀请链接已保存为文本文件。'));}break;
    }
    case 'ready':send({type:'PLAYER_READY',ready:!state.players[state.self.index].ready});break;
    case 'declaration-approve':send({type:'DECLARATION_APPROVE',version:state.declaration.version});break;
    case 'chapter-approve':send({type:'CHAPTER_APPROVE',chapter:state.chapter,revision:state.revision});break;
    case 'publication':send({type:'POLICY_UPDATE',value:b.dataset.value});break;
    case 'dismiss-victory':ui.victoryDismissed=true;render();break;
    case 'report-resolve':send({type:'REPORT_RESOLVE',id:b.dataset.id,value:b.dataset.value});break;
    case 'transmit-archive':{
      const selected=Number(document.querySelector('[name="archive-entry"]:checked')?.value||0);
      send({type:'REPORT_SEND',choice:`archive-${selected}`,locale:language});break;
    }
    case 'open-original':ui.originalOpen=true;render();break;
    case 'reveal':send({type:'REVEAL_IDENTITY'});break;
    case 'allegiance':send({type:'ALLEGIANCE_DECISION',value:b.dataset.value});break;
    case 'article-approve':case 'article-reject':send({type:action==='article-approve'?'ARTICLE_APPROVE':'ARTICLE_REJECT',index:Number(b.dataset.index),version:state.constitution.version});break;
    case 'document-choice':{
      const doc=b.dataset.doc,index=Number(b.dataset.index);
      const f=doc==='declaration'?state.declaration.fields[index]:state.constitution.articles[index];
      send({type:doc==='declaration'?'DECLARATION_UPDATE':'CONSTITUTION_UPDATE',index,choice:b.dataset.choice,version:f.version,locale:language});break;
    }
    case 'resource-choice':send({type:'RESOURCE_UPDATE',choice:b.dataset.choice});break;
    case 'report-send':send({type:'REPORT_SEND',choice:b.dataset.choice,locale:language});break;
    case 'quick-chat':send({type:'CHAT_MESSAGE',text:b.dataset.text});break;
    case 'sign':send({type:'SIGN_CONSTITUTION',version:state.constitution.version});break;
    case 'end-negotiation':send({type:'END_NEGOTIATION'});break;
    case 'export-json':exportArchive(state.archive,'json');break;
    case 'export-html':exportArchive(state.archive,'html');break;
    case 'epilogue':ui.epilogue=true;render();break;
    case 'final-title':ui.finalTitle=true;render();break;
    case 'back-archive':ui.epilogue=false;ui.finalTitle=false;render();break;
    case 'retry':connection.connect();break;

  }
});
app.addEventListener('submit',async event=>{
  event.preventDefault();const form=event.target;
  if(form.id==='join-form') {const room=form.elements.room.value.trim().toUpperCase();if(!connection.resume(room))connection.start({type:'JOIN_ROOM',roomId:room});}
  if(form.id==='chat-form') {const el=form.querySelector('textarea');if(el.value.trim()&&send({type:'CHAT_MESSAGE',text:el.value})){el.value='';formDrafts.delete('chat-text');}}
});
app.addEventListener('change',event=>{
  const el=event.target;
  if(el.dataset.emergency)send({type:'EMERGENCY_UPDATE',key:el.dataset.emergency,value:el.checked});
});
app.addEventListener('keydown',event=>{if(event.target.id==='chat-text'&&event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();document.querySelector('#chat-form').requestSubmit();}});
app.addEventListener('compositionstart',()=>composing=true);
app.addEventListener('compositionend',()=>{composing=false;if(queuedRender){queuedRender=false;render();}});
setLanguage(language);render();if(roomParam) {if(!connection.resume(roomParam))connection.start({type:'JOIN_ROOM',roomId:roomParam});}
