import test from 'node:test';
import assert from 'node:assert/strict';
import {socketURL} from '../js/config.js';

test('Netlify and local frontends connect to their own WebSocket origin',()=>{
  for(const [hostname,host,protocol,expected] of [
    ['localhost','localhost:3030','http:','ws://localhost:3030/ws'],
    ['127.0.0.1','127.0.0.1:3030','http:','ws://127.0.0.1:3030/ws'],
    ['the-revolution-never-ends.netlify.app','the-revolution-never-ends.netlify.app','https:','wss://the-revolution-never-ends.netlify.app/ws'],
    ['example.org','example.org','https:',null]
  ]){
    globalThis.location={hostname,host,protocol};assert.equal(socketURL(),expected);
  }
  delete globalThis.location;
});
