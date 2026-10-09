import fs from 'node:fs';

const target = '/Users/kafufu/Documents/Codex/2026-08-15/du/outputs/index.html';
const imagePaths = [
  '/Users/kafufu/Desktop/main/untitled folder/application cases/images (1).jpeg',
  '/Users/kafufu/Desktop/main/untitled folder/application cases/images (2).jpeg',
  '/Users/kafufu/Desktop/main/untitled folder/application cases/images (3).jpeg',
  '/Users/kafufu/Desktop/main/untitled folder/application cases/images.jpeg'
];
const imgs = imagePaths.map(path => `data:image/jpeg;base64,${fs.readFileSync(path).toString('base64')}`);
let html = fs.readFileSync(target, 'utf8');

html = html.replace(
  ':root{--bg:#090f0c;',
  `:root{--img1:url("${imgs[0]}");--img2:url("${imgs[1]}");--img3:url("${imgs[2]}");--img4:url("${imgs[3]}");--bg:#090f0c;`
);
html = html.replace(
  '.hero{padding:72px 0 44px;border-bottom:1px solid var(--line)}',
  '.hero{position:relative;isolation:isolate;min-height:720px;display:flex;align-items:end;padding:110px 0 70px;border-bottom:1px solid var(--line);background-image:linear-gradient(90deg,#080e0bed 0%,#080e0bc7 48%,#080e0b38 100%),linear-gradient(0deg,#090f0c 0%,transparent 48%),var(--img1);background-size:cover;background-position:center}.hero:after{content:"";position:absolute;z-index:-1;inset:auto 0 0;height:38%;background:linear-gradient(0deg,var(--bg),transparent)}'
);
html = html.replace(
  '.hero h1{',
  '.project-label{display:inline-block;color:var(--cyan);font:600 13px/1.4 ui-monospace,monospace;margin-top:12px}.hero h1{'
);
html = html.replace(
  'section{padding:64px 0;border-bottom:1px solid var(--line)}',
  'section{position:relative;padding:64px 0;border-bottom:1px solid var(--line)}#data{background-image:linear-gradient(90deg,#090f0cf5,#090f0cd9),var(--img2);background-size:cover;background-position:center}#concept{background-image:linear-gradient(90deg,#090f0cf0,#090f0cae),var(--img3);background-size:cover;background-position:center}.photo-ribbon{display:grid;grid-template-columns:1.15fr .75fr 1fr .9fr;height:220px;border-bottom:1px solid var(--line);overflow:hidden}.photo-ribbon i{background-size:cover;background-position:center;filter:grayscale(1) contrast(1.05);opacity:.68;transition:.35s}.photo-ribbon i:nth-child(1){background-image:linear-gradient(#1b352077,#09100c99),var(--img1)}.photo-ribbon i:nth-child(2){background-image:linear-gradient(#38563a66,#09100caa),var(--img2)}.photo-ribbon i:nth-child(3){background-image:linear-gradient(#78984644,#09100c99),var(--img3)}.photo-ribbon i:nth-child(4){background-image:linear-gradient(#1b352077,#09100c99),var(--img4)}.photo-ribbon i:hover{filter:grayscale(.2);opacity:1;transform:scale(1.025)}'
);
html = html.replace(
  '.status-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}',
  '.status-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.demo-note{border-color:#6c5733;background:#201b12;color:#f4d9a7}.dist{display:grid;gap:10px}.dist-row{display:grid;grid-template-columns:95px 1fr 34px;gap:8px;align-items:center;font-size:12px}.dist-row i{height:9px;display:block;background:linear-gradient(90deg,var(--cyan),var(--acid));border-radius:8px}.priority{font-weight:700}.priority.high{color:var(--red)}.priority.mid{color:var(--amber)}.priority.low{color:var(--cyan)}'
);
html = html.replace(
  '@media(max-width:600px){.wrap',
  '@media(max-width:600px){.hero{min-height:620px}.photo-ribbon{grid-template-columns:1fr 1fr;height:300px}.photo-ribbon i:nth-child(n+3){display:none}.wrap'
);

html = html.replace(
  '<header class="hero"><div class="wrap"><div class="kicker">ReGen Toolkit · Evidence-led prototype</div><h1>让遗产更新<br>回应太阳与水</h1><p class="hero-copy">石河子热电厂气候响应工作台：坐标驱动太阳几何，工程参数驱动光伏与雨水效益，所有结论保留口径与证据边界。</p>',
  '<header class="hero"><div class="wrap"><div class="kicker">ReGen Toolkit · Reusable climate-response workspace</div><div class="project-label" id="heroProject">石河子热电厂 · 工业遗产</div><h1>让每一处旧建筑<br>回应太阳与水</h1><p class="hero-copy">一个可复用的老建筑气候响应工作台：更换项目名称、坐标和场地类型，即可建立新的太阳、水、低碳与建筑更新证据链。</p>'
);
html = html.replace('</header>\n<nav class="nav">', '</header>\n<div class="photo-ribbon" aria-label="项目影像背景"><i></i><i></i><i></i><i></i></div>\n<nav class="nav">');
html = html.replace(
  '<section id="site"><div class="wrap"><div class="section-head"><div class="section-no">01 / Site</div><div><h2>场地输入</h2><p>城市预设提供区域级参考值；石河子热电厂按钮填入研究用近似坐标，不代表测绘坐标。</p></div></div><div class="card"><div class="controls">',
  '<section id="site"><div class="wrap"><div class="section-head"><div class="section-no">01 / Project</div><div><h2>项目与场地输入</h2><p>先定义研究对象，再选择城市气候参数。项目名称和类型会同步进入标题、摘要与概念方向。</p></div></div><div class="card"><div class="controls"><div class="field"><label>项目名称</label><input id="projectName" value="石河子热电厂" maxlength="40"></div><div class="field"><label>遗产 / 老建筑类型</label><select id="heritageType"><option>工业遗产</option><option>历史街区</option><option>仓储建筑</option><option>铁路遗产</option><option>校园老建筑</option><option>传统民居</option><option>公共建筑</option></select></div>'
);

const oldData = '<section id="data"><div class="wrap"><div class="section-head"><div class="section-no">06 / Evidence</div><div><h2>17 条建筑研究记录</h2><p>官方公开资料点名部分核心物项，但未公开完整逐栋测绘数据。数据库保留 50 字段协议；未知值保持为空。</p></div></div><div class="status-grid"><div class="card"><h3>面积数据完整度</h3><div class="donut" style="--p:0" data-label="0 / 17 已核验"></div></div><div class="card"><h3>逐栋年代完整度</h3><div class="donut" style="--p:0" data-label="0 / 17 已核验"></div></div><div class="card"><h3>保存状况完整度</h3><div class="donut" style="--p:0" data-label="0 / 17 已评级"></div></div></div><div class="callout warning" style="margin-top:14px">公开报道所称“12 处历史建筑”与任务书“17 栋研究对象”口径不同。下表 13–17 为待现场资料绑定的占位记录，不宣称已经查证。</div><details><summary>展开 17 条记录与来源状态</summary><div class="table-wrap"><table><thead><tr><th>ID</th><th>暂定名称</th><th>记录类型</th><th>面积</th><th>建成年代</th><th>保存状况</th><th>名称证据</th><th>来源 / 备注</th></tr></thead><tbody id="buildingRows"></tbody></table></div></details><details><summary>查看 50 字段数据协议</summary><div class="card"><p id="schemaFields" class="mono" style="font-size:11px;color:var(--muted)"></p></div></details></div></section>';
const newData = '<section id="data"><div class="wrap"><div class="section-head"><div class="section-no">06 / Building Lab</div><div><h2>17 条模拟建筑研究记录</h2><p>演示数据让分布、筛选和更新优先级可见；它们只用于说明工具作用，不作为石河子热电厂事实。</p></div></div><div class="callout demo-note"><b>SIMULATION / 模拟数据</b>　面积、年代、状况和改造潜力均为演示值。替换成真实勘察 JSON 后，三组分布和优先级会自动重算。</div><div class="grid g3" style="margin-top:14px"><div class="card"><h3>面积分布</h3><div class="dist" id="areaDist"></div></div><div class="card"><h3>建造年代分布</h3><div class="dist" id="yearDist"></div></div><div class="card"><h3>保存状况分布</h3><div class="dist" id="conditionDist"></div></div></div><div class="grid g3" style="margin-top:14px"><div class="card"><h3>总模拟建筑面积</h3><div class="metric"><span id="demoArea">—</span><span class="unit">m²</span></div></div><div class="card"><h3>高优先级更新对象</h3><div class="metric"><span id="highPriority">—</span><span class="unit">栋</span></div></div><div class="card"><h3>光伏适宜屋面</h3><div class="metric"><span id="solarReady">—</span><span class="unit">栋</span></div></div></div><details open><summary>展开模拟记录：看见工具如何辅助更新排序</summary><div class="table-wrap"><table><thead><tr><th>ID</th><th>建筑名称</th><th>类型</th><th>面积 m²</th><th>年代</th><th>保存状况</th><th>光伏潜力</th><th>更新优先级</th><th>数据状态</th></tr></thead><tbody id="buildingRows"></tbody></table></div></details><details><summary>查看可复用的 50 字段数据协议</summary><div class="card"><p id="schemaFields" class="mono" style="font-size:11px;color:var(--muted)"></p></div></details></div></section>';
html = html.replace(oldData, newData);

const oldBuildings = "const names=['厂牌及大门','办公楼','生产主厂房（一纺关联待核）','职工食堂','销售楼','仓区','成品车间','第二棉纺织分场','金工车间','供应科办公楼','武装部武器库','原动力车间（身份/留存待核）','勘察单体 13（待命名）','勘察单体 14（待命名）','勘察单体 15（待命名）','勘察单体 16（待命名）','勘察单体 17（待命名）'];const types=['构筑物/入口','建筑','建筑','建筑','建筑','建筑群/区域','建筑','建筑群/区域','建筑','建筑','建筑','建筑','待分类','待分类','待分类','待分类','待分类'];const buildings=names.map((name,i)=>({id:'BY-'+String(i+1).padStart(2,'0'),name,type:types[i],area:null,year:null,condition:null,evidence:i<11?'published':i===11?'published/unknown':'unknown',source:i<11?'兵团工信局 2026 工业遗产通告点名核心物项':i===11?'2013 技术文件提及历史称谓；现状待核':'等待毕业设计勘察资料绑定'}));";
const newBuildings = "const names=['入口门房','综合办公楼','锯齿形主厂房','职工食堂','展销楼','原料仓库','成品车间','二号生产车间','金工车间','供应办公楼','安全库房','动力车间','锅炉房','水塔及泵房','维修工棚','职工礼堂','附属仓房'];const types=['入口设施','办公','生产','生活服务','公共','仓储','生产','生产','生产','办公','仓储','能源设施','能源设施','市政设施','生产辅助','公共','仓储'];const demoAreas=[180,1460,8950,1120,780,3650,4720,5210,2380,960,540,1980,1260,420,760,2180,1360],demoYears=[1958,1960,1959,1962,1965,1961,1964,1968,1972,1974,1976,1959,1963,1958,1981,1966,1978],demoConditions=['一般','良好','较差','一般','良好','较差','一般','较差','一般','良好','较差','较差','一般','一般','较差','良好','一般'],demoSolar=['低','中','高','中','中','高','高','高','中','中','低','中','低','低','中','高','高'];const buildings=names.map((name,i)=>{const condition=demoConditions[i],solar=demoSolar[i],priority=condition==='较差'?(solar==='高'?'高':'中'):(condition==='一般'&&solar==='高'?'中':'低');return{id:'SIM-'+String(i+1).padStart(2,'0'),name,type:types[i],area:demoAreas[i],year:demoYears[i],condition,solar,priority,evidence:'simulated',source:'演示模拟数据｜替换为勘察资料后自动重算'}});";
html = html.replace(oldBuildings, newBuildings);

html = html.replace(
  "$('buildingRows').innerHTML=buildings.map(b=>'<tr><td>'+b.id+'</td><td>'+b.name+'</td><td>'+b.type+'</td><td class=\"missing\">待补</td><td class=\"missing\">待补</td><td class=\"missing\">未评级</td><td><span class=\"pill '+(b.evidence.startsWith('published')?'published':'unknown')+'\">'+b.evidence+'</span></td><td>'+b.source+'</td></tr>').join('');",
  "function renderBuildings(){const bucket=(items,key,labels)=>labels.map(label=>[label,items.filter(x=>key(x)===label).length]),bars=(id,data)=>{const max=Math.max(...data.map(x=>x[1]),1);$(id).innerHTML=data.map(x=>'<div class=\"dist-row\"><span>'+x[0]+'</span><i style=\"width:'+x[1]/max*100+'%\"></i><b>'+x[1]+'</b></div>').join('')};bars('areaDist',bucket(buildings,b=>b.area<1000?'＜1k':b.area<3000?'1–3k':b.area<6000?'3–6k':'＞6k',['＜1k','1–3k','3–6k','＞6k']));bars('yearDist',bucket(buildings,b=>b.year<1960?'1950s':b.year<1970?'1960s':b.year<1980?'1970s':'1980s+',['1950s','1960s','1970s','1980s+']));bars('conditionDist',bucket(buildings,b=>b.condition,['良好','一般','较差']));$('demoArea').textContent=fmt(buildings.reduce((s,b)=>s+b.area,0),0);$('highPriority').textContent=buildings.filter(b=>b.priority==='高').length;$('solarReady').textContent=buildings.filter(b=>b.solar==='高').length;$('buildingRows').innerHTML=buildings.map(b=>'<tr><td>'+b.id+'</td><td>'+b.name+'</td><td>'+b.type+'</td><td>'+fmt(b.area,0)+'</td><td>'+b.year+'</td><td>'+b.condition+'</td><td>'+b.solar+'</td><td><span class=\"priority '+(b.priority==='高'?'high':b.priority==='中'?'mid':'low')+'\">'+b.priority+'</span></td><td><span class=\"pill unknown\">模拟</span></td></tr>').join('')}renderBuildings();"
);

html = html.replace(
  "const summary='场地：'+fmt(lat,2)+'°N, '+fmt(lon,2)+'°E；'",
  "const project=$('projectName').value.trim()||'未命名老建筑',heritage=$('heritageType').value;$('heroProject').textContent=project+' · '+heritage;document.title=project+' · ReGen Toolkit';const summary='项目：'+project+'（'+heritage+'）；场地：'+fmt(lat,2)+'°N, '+fmt(lon,2)+'°E；'"
);
html = html.replace(
  "const cs=[['光能织补','以大跨度厂房屋面承接光伏，新增构件与锯齿形工业语汇保持可辨识的轻触关系。'],['雨脉复园','把理论年收集量与透水径流削减转译为可见水线、旱生花园和季节性停留空间。'],['证据开放档案','把 17 条研究记录的已知、未知与来源状态直接变成参观路径，让修复决策可追溯。']];",
  "const cs=[['光能织补','依据当前建筑类型与光伏结果，为可利用屋面提出轻触式能源更新。'],['雨脉复园','把理论年收集量与透水径流削减转译为可见水线、雨园与季节空间。'],['证据开放档案','用建筑记录的面积、年代、状况和优先级组织分期更新路径。']];"
);
html = html.replace(
  "document.querySelectorAll('input').forEach(x=>x.addEventListener('input',update));",
  "document.querySelectorAll('input').forEach(x=>x.addEventListener('input',update));$('heritageType').addEventListener('change',update);"
);

if (!html.includes('SIM-') || !html.includes('photo-ribbon') || !html.includes('projectName')) throw new Error('Upgrade replacement failed');
fs.writeFileSync(target, html);
