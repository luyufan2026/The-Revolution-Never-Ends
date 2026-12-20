import {socketURL} from './config.js';
export class JanusConnection extends EventTarget {
  constructor() {super();this.ws=null;this.session=null;this.pending=null;this.attempt=0;this.status='idle';this.stopped=false;}
  emit(type,detail) {this.dispatchEvent(new CustomEvent(type,{detail}));}
  setStatus(status) {this.status=status;this.emit('status',status);}
  send(event) {
    if(this.ws?.readyState!==WebSocket.OPEN) {this.emit('error',{code:'CONNECTION_LOST'});return false;}
    this.ws.send(JSON.stringify(event));return true;
  }
  start(event) {if(this.pending&&this.status==='connecting')return;this.stopped=false;this.pending=event;if(this.ws?.readyState===WebSocket.OPEN&&!this.session){this.send(event);return;}this.connect();}
  resume(roomId) {
    let s;try {s=JSON.parse(sessionStorage.getItem(`janus:${roomId}`));}catch{}
    if(s?.token) {this.session=s;this.start({type:'RECONNECT',...s});return true;}return false;
  }
  connect() {
    clearTimeout(this.retryTimer); if(this.stopped) return;
    const url=socketURL();if(!url) {this.setStatus('unconfigured');return;}
    this.setStatus(this.attempt?'reconnecting':'connecting');
    const old=this.ws;this.ws=new WebSocket(url);const ws=this.ws;if(old)old.close();
    const timeout=setTimeout(()=>{if(ws.readyState===WebSocket.CONNECTING)ws.close();},20000);
    ws.addEventListener('open',()=>{
      if(this.ws!==ws)return;
      clearTimeout(timeout);this.attempt=0;this.setStatus('connected');
      if(this.session)this.send({type:'RECONNECT',...this.session});else if(this.pending)this.send(this.pending);
    });
    ws.addEventListener('message',({data})=>{
      if(this.ws!==ws)return;
      let e;try {e=JSON.parse(data);}catch{return;}
      if(e.type==='SESSION') {
        this.session={roomId:e.roomId,token:e.token};this.pending=null;
        sessionStorage.setItem(`janus:${e.roomId}`,JSON.stringify(this.session));
        const u=new URL(location.href);u.searchParams.set('room',e.roomId);history.replaceState({},'',u);
      }
      if(e.type==='ROOM_STATE') this.emit('state',e.state);
      if(e.type==='ERROR') {
        if(['INVALID_TOKEN','ROOM_NOT_FOUND'].includes(e.code)) {if(this.session)sessionStorage.removeItem(`janus:${this.session.roomId}`);this.session=null;this.pending=null;this.stopped=true;this.ws.close();}
        this.emit('error',e);
      }
    });
    ws.addEventListener('error',()=>{});
    ws.addEventListener('close',e=>{
      if(this.ws!==ws)return;
      clearTimeout(timeout);
      if(e.code===4001) {this.stopped=true;this.setStatus('replaced');return;}
      this.setStatus('disconnected');this.emit('lost');
      if(!this.stopped && (this.session||this.pending)) {this.attempt++;this.retryTimer=setTimeout(()=>this.connect(),Math.min(1000*2**Math.min(this.attempt,4),15000));}
    });
  }
  stop() {this.stopped=true;clearTimeout(this.retryTimer);this.ws?.close();this.session=null;this.pending=null;this.setStatus('idle');}
}
