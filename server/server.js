import express from 'express';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {WebSocketServer} from 'ws';
import {Rooms} from './rooms.js';
export function createJanusServer({allowedOrigins = process.env.ALLOWED_ORIGINS, maxRooms, ttl} = {}) {
  const app = express(), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  app.disable('x-powered-by');
  app.use((req,res,next)=>{res.set('X-Content-Type-Options','nosniff');res.set('Referrer-Policy','same-origin');next();});
  app.get('/health',(_,res)=>res.json({status:'ok',protocol:'JANUS/1'}));
  for(const dir of ['css','js','assets','data']) app.use(`/${dir}`,express.static(path.join(root,dir)));
  app.get('/',(_,res)=>res.sendFile(path.join(root,'index.html')));
  const server=createServer(app), rooms=new Rooms({maxRooms,ttl});
  const wss=new WebSocketServer({noServer:true,maxPayload:32768,perMessageDeflate:false});
  const origins=allowedOrigins?.split(',').map(s=>s.trim()).filter(Boolean);
  server.on('upgrade',(req,socket,head)=>{
    let pathname;try {pathname=new URL(req.url,'http://localhost').pathname;}catch {socket.destroy();return;}
    const origin=req.headers.origin;
    const allowed=origins ? origins.includes(origin) : (!origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
    if(pathname!=='/ws'||!allowed) {socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return;}
    wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));
  });
  wss.on('connection',ws=>{
    ws.alive=true;ws.on('pong',()=>ws.alive=true);let count=0, windowStart=Date.now();
    ws.on('message',(raw,binary)=>{
      let event;
      try {
        if(Date.now()-windowStart>10000) {count=0;windowStart=Date.now();}
        if(++count>180) {ws.send(JSON.stringify({type:'ERROR',code:'RATE_LIMIT'}));return;}
        if(binary) throw new Error('INVALID_EVENT');
        event=JSON.parse(raw.toString());rooms.handle(ws,event);
      }catch(error) {
        ws.send(JSON.stringify({type:'ERROR',code:error.code || 'INVALID_EVENT',requestType:event?.type,index:event?.index}));
      }
    });
    ws.on('close',()=>rooms.disconnect(ws));ws.on('error',()=>{});
  });
  const heartbeat=setInterval(()=>{for(const ws of wss.clients) {if(!ws.alive) {ws.terminate();continue;}ws.alive=false;ws.ping();}rooms.cleanup();},30000);
  heartbeat.unref();
  function close() {clearInterval(heartbeat);for(const ws of wss.clients) ws.terminate();wss.close();return new Promise(resolve=>server.close(resolve));}
  return {app,server,wss,rooms,close};
}
