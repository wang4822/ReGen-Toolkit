import fs from 'node:fs';

const target = new URL('../outputs/index.html', import.meta.url);
let html = fs.readFileSync(target, 'utf8');
const requireOnce = (needle, label) => {
  const count = html.split(needle).length - 1;
  if (count !== 1) throw new Error(`${label}: expected exactly once, found ${count}`);
};

const css = String.raw`
/* Solar Engine Pro: scoped additions */
.solar-pro{margin-top:14px}.solar-pro-controls{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.solar-qc{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:12px}.solar-qc>div,.solar-kpi{border:1px solid var(--line);background:#0b1510;border-radius:9px;padding:10px}.solar-qc b,.solar-kpi b{display:block;color:var(--acid);font-size:16px}.solar-qc span,.solar-kpi span{font-size:10px;color:var(--muted)}.solar-status{padding:9px 11px;margin-top:10px;border-left:3px solid var(--cyan);background:#102019;color:var(--muted);font-size:11px}.solar-status.warn{border-color:var(--amber)}.solar-status.bad{border-color:var(--red)}.hourly-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:10px;color:var(--muted)}.hourly-legend i{display:inline-block;width:12px;height:3px;margin-right:4px;vertical-align:middle}.solar-heatmap{display:grid;grid-template-columns:54px repeat(12,1fr);gap:3px;align-items:center;margin-top:12px}.solar-heatmap button{border:0;border-radius:4px;min-height:25px;padding:2px;color:#08110b;font-size:9px;cursor:pointer}.solar-heatmap .axis{font-size:9px;color:var(--muted);text-align:center}.solar-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.solar-file{position:absolute;width:1px;height:1px;opacity:0}.solar-model-note{font-size:10px;color:var(--muted);margin-top:8px}.solar-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}@media(max-width:900px){.solar-pro-controls,.solar-qc,.solar-kpis{grid-template-columns:repeat(2,1fr)}}@media(max-width:600px){.solar-pro-controls,.solar-qc,.solar-kpis{grid-template-columns:1fr}.solar-heatmap{grid-template-columns:42px repeat(12,minmax(20px,1fr));overflow:auto}}
`;
requireOnce('</style>', 'style end');
html = html.replace('</style>', css + '</style>');

const panel = String.raw`
<div class="solar-pro grid g2">
  <div class="card">
    <h3>气象数据与天空模型 <span class="pill estimated" id="solarEvidence">estimated</span></h3>
    <div class="solar-pro-controls">
      <div class="field"><label>数据模式</label><select id="solarDataMode"><option value="estimate">年 GHI 逐时分解</option><option value="file">EPW / CSV 文件</option></select></div>
      <div class="field"><label>POA 转置</label><select id="transpositionModel"><option value="haydavies">Hay–Davies</option><option value="isotropic">Isotropic</option></select></div>
      <div class="field"><label>扫描步长</label><select id="orientationResolution"><option value="coarse">快速 15°/30°</option><option value="fine">精细 10°/15°</option></select></div>
      <div class="field"><label>地平线轮廓（N→，12值 °）</label><input id="horizonProfile" value="3,4,6,8,10,7,5,4,3,4,5,4"></div>
    </div>
    <div class="solar-actions"><label class="btn" for="solarWeatherFile">导入 EPW / CSV</label><input class="solar-file" id="solarWeatherFile" type="file" accept=".epw,.csv,text/csv"><button class="btn secondary" id="clearSolarFile" type="button">清除文件</button><button class="btn secondary" id="exportSolarReport" type="button">导出审计 JSON</button></div>
    <div id="solarFileStatus" class="solar-status">当前使用估算序列；数据不会上传。</div>
    <div class="solar-qc"><div><span>记录</span><b id="solarRows">—</b></div><div><span>缺测</span><b id="solarMissing">—</b></div><div><span>闭合异常</span><b id="solarClosure">—</b></div><div><span>夜间异常</span><b id="solarNight">—</b></div><div><span>数据评分</span><b id="solarQuality">—</b></div></div>
    <div class="solar-model-note">EPW/CSV 为气象记录；年 GHI 分解为概念估算。地平线轮廓仅近似远端遮挡，不替代 Rhino/Radiance 几何射线分析。</div>
  </div>
  <div class="card">
    <h3>辐射分量与不确定性</h3>
    <div class="solar-kpis"><div class="solar-kpi"><span>GHI</span><b id="proGhi">—</b></div><div class="solar-kpi"><span>DNI</span><b id="proDni">—</b></div><div class="solar-kpi"><span>DHI</span><b id="proDhi">—</b></div><div class="solar-kpi"><span>POA P50</span><b id="proPoa">—</b></div></div>
    <div class="formula">GHI ≈ DNI·cos θz + DHI<br>POA = Beam + Sky diffuse + Ground reflected；区间为输入敏感性包络，不是概率置信区间。</div>
    <div class="grid g3"><div><span class="source">低值</span><b id="poaLow">—</b></div><div><span class="source">高值</span><b id="poaHigh">—</b></div><div><span class="source">未建模遮挡</span><b id="horizonLoss">—</b></div></div>
  </div>
</div>
<div class="grid g2 solar-pro">
  <div class="card"><h3>所选日期逐时辐射</h3><svg class="chart" id="hourlySolarChart" viewBox="0 0 700 240" role="img" aria-label="逐时 GHI DNI DHI 与 POA 曲线"></svg><div class="hourly-legend"><span><i style="background:#57d3c3"></i>GHI</span><span><i style="background:#b9f56a"></i>DNI</span><span><i style="background:#f4bd62"></i>DHI</span><span><i style="background:#ec7789"></i>POA</span></div></div>
  <div class="card"><h3>固定表面朝向扫描</h3><div class="grid g3"><div><span class="source">最优倾角</span><b id="optimalTilt">—</b></div><div><span class="source">最优方位</span><b id="optimalAzimuth">—</b></div><div><span class="source">当前方案损失</span><b id="orientationLoss">—</b></div></div><div id="orientationHeatmap" class="solar-heatmap" aria-label="倾角方位辐照热力图"></div><div class="solar-actions"><button class="btn" id="applyOptimalSolar" type="button">采用最优朝向</button></div></div>
</div>
`;
const panelMarker = '<div class="card" style="margin-top:14px"><h3>为什么它不只是 Grasshopper 可视化</h3>';
requireOnce(panelMarker, 'solar panel marker');
html = html.replace(panelMarker, panel + panelMarker);

const engine = String.raw`
let importedSolarRows=[],solarFileMeta={name:'',kind:'estimate'},lastSolarReport=null;
function horizonAngles(){const vals=$('horizonProfile').value.split(/[，,;\s]+/).filter(Boolean).map(Number);if(vals.length!==12||vals.some(v=>!Number.isFinite(v)||v<0||v>90))throw Error('地平线轮廓需为 12 个 0–90° 数值');return vals}
function horizonAt(az,profile){const x=((az%360)+360)%360/30,i=Math.floor(x)%12,f=x-i;return profile[i]*(1-f)+profile[(i+1)%12]*f}
function erbsDiffuseFraction(kt){kt=Math.max(0,Math.min(1.2,kt));return kt<=.22?1-.09*kt:kt<=.8?.9511-0.1604*kt+4.388*kt*kt-16.638*kt**3+12.336*kt**4:.165}
function syntheticSolarRows(lat,lon,tz,year,annualGhi,diffusePrior){const rows=[],weights=[];for(let day=1;day<=365+(year%4===0?1:0);day++){const date=new Date(Date.UTC(year,0,day)).toISOString().slice(0,10);for(let hour=0;hour<24;hour++){const pos=solarPosition(lat,lon,tz,date,hour+.5),cz=Math.max(0,Math.sin(pos.elevation*RAD)),w=cz>0?cz**1.18:0;rows.push({year,month:+date.slice(5,7),day:+date.slice(8,10),hour:hour+.5,date,pos,weight:w});weights.push(w)}}const scale=annualGhi/Math.max(.001,weights.reduce((a,b)=>a+b,0));for(const r of rows){const ghi=r.weight*scale,cz=Math.max(0,Math.sin(r.pos.elevation*RAD)),n=Math.floor((new Date(r.date+'T00:00:00Z')-new Date(Date.UTC(year,0,0)))/864e5),dniExtra=1.367*(1+.033*Math.cos(2*Math.PI*n/365)),kt=cz>0?ghi/Math.max(.001,dniExtra*cz):0,kdAuto=erbsDiffuseFraction(kt),kd=Math.max(.05,Math.min(.95,.7*kdAuto+.3*diffusePrior)),dhi=ghi*kd,dni=cz>.04?Math.max(0,(ghi-dhi)/cz):0;Object.assign(r,{ghi,dni,dhi,dniExtra})}return rows}
function parseSolarWeather(text,name){const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()),isEpw=/\.epw$/i.test(name)||/^LOCATION,/i.test(lines[0]||''),rows=[];if(isEpw){for(let i=8;i<lines.length;i++){const c=lines[i].split(',');if(c.length<16)continue;const year=+c[0]||2021,month=+c[1],day=+c[2],hour=Math.max(0,(+c[3]||1)-.5),ghi=+c[13]/1000,dni=+c[14]/1000,dhi=+c[15]/1000;rows.push({year,month,day,hour,ghi,dni,dhi,date:String(year).padStart(4,'0')+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0')})}}else{const delimiter=(lines[0].match(/;/g)||[]).length>(lines[0].match(/,/g)||[]).length?';':',',head=lines[0].split(delimiter).map(x=>x.trim().toLowerCase()),idx=k=>head.indexOf(k);for(const key of ['month','day','hour','ghi','dni','dhi'])if(idx(key)<0)throw Error('CSV 缺少列：'+key);for(let i=1;i<lines.length;i++){const c=lines[i].split(delimiter),year=idx('year')>=0?(+c[idx('year')]||2021):2021,month=+c[idx('month')],day=+c[idx('day')],hour=+c[idx('hour')],ghi=+c[idx('ghi')]/1000,dni=+c[idx('dni')]/1000,dhi=+c[idx('dhi')]/1000;rows.push({year,month,day,hour,ghi,dni,dhi,date:String(year).padStart(4,'0')+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0')})}}if(rows.length<24)throw Error('气象文件至少需要 24 条逐时记录');return{rows,kind:isEpw?'EPW':'CSV'}}
function solarQc(rows,lat,lon,tz){let missing=0,closure=0,night=0,validRows=0;for(const r of rows){const nums=[r.ghi,r.dni,r.dhi];if(nums.some(v=>!Number.isFinite(v)||v<0||v>=9.999)){missing++;continue}const pos=r.pos||solarPosition(lat,lon,tz,r.date,r.hour),cz=Math.max(0,Math.sin(pos.elevation*RAD)),gap=Math.abs(r.ghi-(r.dni*cz+r.dhi));if(gap>Math.max(.05,.1*r.ghi))closure++;if(cz<=0&&r.ghi>.02)night++;validRows++}const bad=(missing+closure+night)/Math.max(1,rows.length),coverage=Math.min(1,validRows/8760),score=Math.max(0,Math.round(100-55*bad-20*(1-coverage)));return{missing,closure,night,validRows,score}}
function transposeRow(r,pos,tilt,azimuth,model,albedo,horizon,shade){if(!Number.isFinite(r.ghi)||!Number.isFinite(r.dni)||!Number.isFinite(r.dhi)||r.ghi<0||r.dni<0||r.dhi<0||r.ghi>=9.999||r.dni>=9.999||r.dhi>=9.999)return{poa:0,beam:0,sky:0,ground:0,blocked:false};const beta=tilt*RAD,cz=Math.max(0,Math.sin(pos.elevation*RAD)),cosi=incidence(pos,tilt,azimuth).cosine,blocked=pos.elevation<=horizonAt(pos.azimuth,horizon),beam=blocked?0:r.dni*cosi,rb=cz>.04?cosi/cz:0,dniExtra=r.dniExtra||1.367,ai=Math.max(0,Math.min(1,r.dni/Math.max(.001,dniExtra))),sky=model==='haydavies'?r.dhi*(ai*rb+(1-ai)*(1+Math.cos(beta))/2):r.dhi*(1+Math.cos(beta))/2,ground=r.ghi*albedo*(1-Math.cos(beta))/2,poa=Math.max(0,(beam+sky+ground)*(1-shade));return{poa,beam,sky,ground,blocked}}
function evaluateOrientation(rows,lat,lon,tz,tilt,azimuth,model,albedo,horizon,shade){let total=0,unblocked=0;for(const r of rows){const pos=r.pos||solarPosition(lat,lon,tz,r.date,r.hour),tr=transposeRow(r,pos,tilt,azimuth,model,albedo,horizon,shade),base=transposeRow(r,pos,tilt,azimuth,model,albedo,new Array(12).fill(0),shade);total+=tr.poa;unblocked+=base.poa}return{total,horizonLoss:unblocked>0?Math.max(0,1-total/unblocked):0}}
function orientationScan(rows,lat,lon,tz,model,albedo,horizon,shade,resolution){const tiltStep=resolution==='fine'?10:15,azStep=resolution==='fine'?15:30,sample=rows.filter((_,i)=>i%3===0),cells=[];let best={value:-1,tilt:0,azimuth:180};for(let tilt=0;tilt<=90;tilt+=tiltStep)for(let azimuth=0;azimuth<360;azimuth+=azStep){const value=evaluateOrientation(sample,lat,lon,tz,tilt,azimuth,model,albedo,horizon,shade).total*3,c={tilt,azimuth,value};cells.push(c);if(value>best.value)best=c}return{cells,best,tiltStep,azStep}}
function runSolarEngine(lat,lon,tz,year,annualGhi,tilt,azimuth,diffuse,albedo,shade){const mode=$('solarDataMode').value,useFile=mode==='file'&&importedSolarRows.length,rows=(useFile?importedSolarRows:syntheticSolarRows(lat,lon,tz,year,annualGhi,diffuse)).map(r=>({...r,pos:solarPosition(lat,lon,tz,r.date,r.hour)})),model=$('transpositionModel').value,horizon=horizonAngles(),monthly=new Array(12).fill(0),components={ghi:0,dni:0,dhi:0,poa:0,beam:0,sky:0,ground:0},daily=[],selectedMd=$('date').value.slice(5);for(const r of rows){const tr=transposeRow(r,r.pos,tilt,azimuth,model,albedo,horizon,shade);if(Number.isFinite(r.ghi)&&r.ghi>=0&&r.ghi<9.999){components.ghi+=r.ghi;components.dni+=Math.max(0,r.dni);components.dhi+=Math.max(0,r.dhi);components.poa+=tr.poa;components.beam+=tr.beam;components.sky+=tr.sky;components.ground+=tr.ground;monthly[Math.max(0,Math.min(11,r.month-1))]+=tr.poa}if(r.date.slice(5)===selectedMd)daily.push({...r,poa:tr.poa})}const qc=solarQc(rows,lat,lon,tz),orient=orientationScan(rows,lat,lon,tz,model,albedo,horizon,shade,$('orientationResolution').value),cur=evaluateOrientation(rows,lat,lon,tz,tilt,azimuth,model,albedo,horizon,shade),baseUncertainty=useFile?.06:.14,extra=Math.min(.18,qc.missing/Math.max(1,rows.length)+shade*.25),uncertainty=baseUncertainty+extra;return{rows,monthly,annual:components.poa,components,daily,qc,orient,horizonLoss:cur.horizonLoss,uncertainty,low:components.poa*(1-uncertainty),high:components.poa*(1+uncertainty),source:useFile?'weather-file':'estimated',model}}
function renderHourlySolar(items){const svg=$('hourlySolarChart'),W=700,H=240,p=30,max=Math.max(.001,...items.flatMap(r=>[r.ghi,r.dni,r.dhi,r.poa].filter(Number.isFinite))),x=h=>p+h/24*(W-2*p),y=v=>H-p-v/max*(H-2*p),series=[['ghi','#57d3c3'],['dni','#b9f56a'],['dhi','#f4bd62'],['poa','#ec7789']];svg.innerHTML='<line class="axis" x1="'+p+'" y1="'+(H-p)+'" x2="'+(W-p)+'" y2="'+(H-p)+'"/>'+series.map(s=>'<path fill="none" stroke="'+s[1]+'" stroke-width="2" d="'+items.map((r,i)=>(i?'L':'M')+x(r.hour)+','+y(Number.isFinite(r[s[0]])?r[s[0]]:0)).join(' ')+'"/>').join('')+'<text x="30" y="18">'+fmt(max,2)+' kWh/m²·h</text><text x="330" y="232">当地钟表时间 →</text>'}
function renderOrientation(scan,current){const max=Math.max(...scan.cells.map(c=>c.value),1),tilts=[...new Set(scan.cells.map(c=>c.tilt))],azs=[...new Set(scan.cells.map(c=>c.azimuth))],heat=$('orientationHeatmap');heat.style.gridTemplateColumns='54px repeat('+azs.length+',1fr)';heat.innerHTML='<span class="axis">倾角\\方位</span>'+azs.map(a=>'<span class="axis">'+a+'°</span>').join('')+tilts.map(t=>'<span class="axis">'+t+'°</span>'+azs.map(a=>{const c=scan.cells.find(x=>x.tilt===t&&x.azimuth===a),q=c.value/max;return'<button type="button" data-tilt="'+t+'" data-az="'+a+'" title="'+t+'° / '+a+'°：'+fmt(c.value,0)+' kWh/m²" style="background:hsl('+(35+q*115)+' 65% '+(28+q*38)+'%)">'+Math.round(q*100)+'</button>'}).join('')).join('');heat.querySelectorAll('button').forEach(b=>b.onclick=()=>{$('surfaceTilt').value=b.dataset.tilt;$('surfaceAzimuth').value=b.dataset.az;update()});$('optimalTilt').textContent=scan.best.tilt+'°';$('optimalAzimuth').textContent=scan.best.azimuth+'°';$('orientationLoss').textContent=fmt(Math.max(0,1-current/Math.max(1,scan.best.value))*100,1)+'%'}
function renderSolarProfessional(pro,tilt,azimuth){$('solarEvidence').textContent=pro.source;$('solarEvidence').className='pill '+(pro.source==='estimated'?'estimated':'published');$('solarRows').textContent=fmt(pro.rows.length,0);$('solarMissing').textContent=fmt(pro.qc.missing,0);$('solarClosure').textContent=fmt(pro.qc.closure,0);$('solarNight').textContent=fmt(pro.qc.night,0);$('solarQuality').textContent=pro.qc.score+'/100';$('proGhi').textContent=fmt(pro.components.ghi,0)+' kWh/m²';$('proDni').textContent=fmt(pro.components.dni,0)+' kWh/m²';$('proDhi').textContent=fmt(pro.components.dhi,0)+' kWh/m²';$('proPoa').textContent=fmt(pro.annual,0)+' kWh/m²';$('poaLow').textContent=fmt(pro.low,0)+' kWh/m²';$('poaHigh').textContent=fmt(pro.high,0)+' kWh/m²';$('horizonLoss').textContent=fmt(pro.horizonLoss*100,1)+'%';renderHourlySolar(pro.daily);const current=pro.annual;renderOrientation(pro.orient,current);const status=$('solarFileStatus');status.className='solar-status '+(pro.qc.score<70?'bad':pro.qc.score<90?'warn':'');status.textContent=pro.source==='weather-file'?(solarFileMeta.name+' · '+solarFileMeta.kind+' · 本地解析，未上传'):'概念估算：年 GHI 约束 + Erbs 逐时分解；请导入 EPW/CSV 提升证据等级。';lastSolarReport={generatedAt:new Date().toISOString(),source:pro.source,file:solarFileMeta,model:pro.model,surface:{tilt,azimuth},qc:pro.qc,annual:pro.components,range:{low:pro.low,p50:pro.annual,high:pro.high},optimal:pro.orient.best,horizon:$('horizonProfile').value}}
`;
const functionMarker = 'function annual(lat,lon,tz,year)';
requireOnce(functionMarker, 'annual function marker');
html = html.replace(functionMarker, engine + functionMarker);

const oldCalc = "poa=poaModel(lat,lon,tz,year,ghi,tilt,surfaceAz,diffuse,alb),effectivePoa=poa.annual*(1-shade);";
const newCalc = "proSolar=runSolarEngine(lat,lon,tz,year,ghi,tilt,surfaceAz,diffuse,alb,shade),poa={monthly:proSolar.monthly,annual:proSolar.annual},effectivePoa=poa.annual;";
requireOnce(oldCalc, 'POA calculation hook');
html = html.replace(oldCalc, newCalc);

const renderHook = "$('monthlySolar').innerHTML=poa.monthly.map((v,i)=>'<div class=\"month-col\"><b>'+fmt(v,0)+'</b><i style=\"height:'+v/mm*100+'%\"></i><span>'+(i+1)+'月</span></div>').join('');";
requireOnce(renderHook, 'monthly render hook');
html = html.replace(renderHook, renderHook + "renderSolarProfessional(proSolar,tilt,surfaceAz);");

const eventCode = String.raw`
$('solarDataMode').addEventListener('change',update);$('transpositionModel').addEventListener('change',update);$('orientationResolution').addEventListener('change',update);
$('solarWeatherFile').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=parseSolarWeather(await file.text(),file.name);importedSolarRows=parsed.rows;solarFileMeta={name:file.name,kind:parsed.kind};$('solarDataMode').value='file';update()}catch(err){$('solarFileStatus').className='solar-status bad';$('solarFileStatus').textContent='导入失败：'+err.message}});
$('clearSolarFile').onclick=()=>{importedSolarRows=[];solarFileMeta={name:'',kind:'estimate'};$('solarDataMode').value='estimate';$('solarWeatherFile').value='';update()};
$('applyOptimalSolar').onclick=()=>{if(!lastSolarReport)return;$('surfaceTilt').value=lastSolarReport.optimal.tilt;$('surfaceAzimuth').value=lastSolarReport.optimal.azimuth;update()};
$('exportSolarReport').onclick=()=>{if(!lastSolarReport)return;const blob=new Blob([JSON.stringify(lastSolarReport,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='solar-engine-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
`;
// Another specialist may append its own IIFE after the main application script.
// Attach Solar listeners immediately before the first closing script tag so the
// integration remains order-independent.
const finalUpdate = '</script>';
if (!html.includes(finalUpdate)) throw new Error('final update hook: no closing script tag');
html = html.replace(finalUpdate, eventCode + '</script>');

fs.writeFileSync(target, html);
console.log('Solar Engine Pro upgrade applied:', target.pathname);
