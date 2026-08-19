import fs from 'node:fs';
const path='/Users/kafufu/Documents/Codex/2026-08-15/du/outputs/index.html';
let html=fs.readFileSync(path,'utf8');
const start=html.indexOf('function parseLcaCsv');
const end=html.indexOf('function filteredBuildings',start);
if(start<0||end<0)throw new Error('parser markers missing');
const parser="function parseLcaCsv(text){const lines=text.trim().split(/\\r?\\n/),head=lines.shift().split(',').map(x=>x.trim());return lines.filter(Boolean).map(line=>{const v=line.split(',').map(x=>x.trim());return Object.fromEntries(head.map((k,i)=>[k,v[i]]))})}\n";
fs.writeFileSync(path,html.slice(0,start)+parser+html.slice(end));
