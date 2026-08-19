import fs from 'node:fs';
const path='/Users/kafufu/Documents/Codex/2026-08-15/du/outputs/index.html';
let html=fs.readFileSync(path,'utf8');
const changes=[
  ["effectiveGrid=grid*(selfUse+(1-selfUse)*exportCredit),pvc=energy*effectiveGrid/1000", "effectiveGrid=grid*(selfUse+(1-selfUse)*exportCredit),pvSelf=energy*grid*selfUse/1000,pvExport=energy*grid*(1-selfUse)*exportCredit/1000,pvc=pvSelf"],
  ["wholeLifeAC=series.at(-1).value-endBurden,moduleD=lca.d1-energy*(1-selfUse)*effectiveGrid/1000*life", "pvLifeFactor=deg>0?(1-Math.pow(1-deg,life))/deg:life,wholeLifeAC=series.at(-1).value-endBurden,moduleD=lca.d1-pvExport*pvLifeFactor"],
  ["['B6',-(pvc*Math.max(1,(1-Math.pow(1-deg,life))/Math.max(deg,.000001))+ops*life)]", "['B6',-(pvc*pvLifeFactor+ops*life)]"],
  ["['D2',-energy*(1-selfUse)*effectiveGrid/1000*life]", "['D2',-pvExport*pvLifeFactor]"]
];
for(const [a,b] of changes){if(!html.includes(a))throw new Error('missing '+a);html=html.replace(a,b)}
fs.writeFileSync(path,html);
