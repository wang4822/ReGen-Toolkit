import fs from 'node:fs';const p=new URL('../outputs/index.html',import.meta.url);let h=fs.readFileSync(p,'utf8');
h=h.replace('ReGen 旧建筑气候响应<br>与全生命周期碳数据工作台','ReGen 旧建筑<br>低碳更新工作台');
if(!h.includes('function dbEscGlobal'))h=h.replace('<script>','<script>function dbEscGlobal(s){return String(s??\'\').replace(/[&<>\"]/g,function(c){return {\'&\':\'&amp;\',\'<\':\'&lt;\',\'>\':\'&gt;\',\'"\':\'&quot;\'}[c]})}var dbEsc=dbEscGlobal;');
h=h.replace("const extraSystems=['蒸汽采暖'","const dbStructures=['砖混','钢筋混凝土','钢结构','砖木'],extraSystems=['蒸汽采暖'");
h=h.replaceAll('][structures.indexOf(b.structure)]','][dbStructures.indexOf(b.structure)]');
h=h.replace("unique(k).map(v=>'<option>'+esc(v)+'</option>')","unique(k).map(v=>'<option>'+dbEsc(v)+'</option>')");
if(!h.includes("historicalAlias:i===10"))h=h.replace("assetCode:'BY-ASSET-'","historicalAlias:i===10?'兵工厂安全库房':i===2?'棉纺主厂房':'历史建筑'+String(i+1).padStart(2,'0'),assetCode:'BY-ASSET-'");
if(!h.includes("i===10?1.96"))h=h.replace("steelFactor:+(1.72+(i%5)*.09).toFixed(2)","steelFactor:+(i===10?1.96:1.72+(i%5)*.09).toFixed(2)");
fs.writeFileSync(p,h);console.log('runtime hotfix applied');
