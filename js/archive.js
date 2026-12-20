import {archiveHTML,esc} from './renderer.js';
import {tr} from './i18n.js';
export function download(name,content,type) {
  const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function exportArchive(archive,format) {
  if(format==='json')download(`${archive.roomId}-archive.json`,JSON.stringify(archive,null,2),'application/json');
  else download(`${archive.roomId}-archive.html`,`<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>${esc(archive.roomId)} / NATIONAL ARCHIVE</title><style>body{max-width:850px;margin:60px auto;padding:24px;background:#e5e1d7;color:#161616;font:16px/1.7 Georgia,serif}h1,h2,h3,summary{font-family:Arial,sans-serif}h1{font-size:44px}h3{border-top:2px solid;padding-top:24px}p,.preserve{white-space:pre-wrap;overflow-wrap:anywhere}pre{white-space:pre-wrap;font-size:12px}details{border-bottom:1px solid #aaa;padding:10px}summary{cursor:pointer}h1{color:#9c2024}@media print{details{display:block}}</style><h1>THE REVOLUTION NEVER ENDS.</h1><p>JANUS PROTOCOL / ${esc(archive.roomId)}</p><p>${tr('An original record of a fictional country, written by two operators.','由两名操作员共同写下的虚构国家原始档案。')}</p>${archiveHTML(archive)}</html>`,'text/html');
}
