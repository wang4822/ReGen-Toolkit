import fs from 'node:fs';
const path='/Users/kafufu/Documents/Codex/2026-08-15/du/outputs/index.html';
let html=fs.readFileSync(path,'utf8');
const old="const rr=Math.max(0,Math.min(1,(90-pos.elevation)/90))*92,aa=pos.azimuth*RAD;$('sunDot').style.left=(110+Math.sin(aa)*rr)+'px';$('sunDot').style.top=(110-Math.cos(aa)*rr)+'px'";
const replacement="const compass=$('sunDot').parentElement,center=compass.clientWidth/2,rr=Math.max(0,Math.min(1,(90-pos.elevation)/90))*(center-18),aa=pos.azimuth*RAD;$('sunDot').style.left=(center+Math.sin(aa)*rr)+'px';$('sunDot').style.top=(center-Math.cos(aa)*rr)+'px'";
if(!html.includes(old))throw new Error('compass marker missing');
fs.writeFileSync(path,html.replace(old,replacement));
