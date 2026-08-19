# Carbon Ledger Agent：生命周期碳台账升级设计

## 1. 目标与边界

本升级把当前“材料清单 + 生命周期汇总”推进为面向既有建筑早期决策的轻量 WLCA 工作台。它借鉴 Rhino / Grasshopper 插件的数据流，但不声称与任何商业插件计算结果等同，也不把示例因子当作合规 EPD 数据。

核心数据流：

`Rhino对象/图层 → 构件 → 装配 → 材料护照 → EPD/通用因子 → EN 15978模块 → 情景比较 → 热点/敏感性/质量审计`

保持约束：所有 HTML、CSS、JavaScript 和数据继续内嵌；无需联网；不改变当前 `lcaMaterials`、`materialStages(life)` 和 `update()` 的既有接口，新工作台只读取并扩展材料对象。

## 2. 插件工作流转译

### One Click LCA / Rhino

- 保留 `objectId`、`layer`、`elementCode`、`assemblyId`，使从 Rhino 图层、对象名称或导出表到 LCA 分类的映射可追踪。
- 导入时先验证字段和单位，再进入核算；不把“成功读入”误认为“数据可核算”。
- 导出项目快照，保留方法、核算期、情景和材料数据，便于模型迭代和审计。

### EPiC Grasshopper

- 使用材料—装配—资产层级；支持按材料、构件类别、装配、生命周期阶段切片。
- 热点榜单直接从同一份材料数组聚合，避免维护第二份统计。

### Bombyx

- 面向早期设计保留透明、可变的假设；显示 low/base/high 区间，不用伪精度掩盖模型不确定性。
- 情景是参数集，而不是固定结果：保留更新、深度改造、拆除重建都由同一函数复算。

### Ladybug / Honeybee

- 运营能源和水继续由现有 B6/B7 链路输入，不在材料工具中重复计算。
- 数据接口与几何/能源结果解耦：未来可以把 Honeybee 年能源结果作为 `operationSavings` 或逐能源载体扩展输入。

## 3. 专业数据模型

每条材料记录新增（缺失时给出明确默认并触发校验）：

| 字段 | 含义 |
|---|---|
| `objectId` | Rhino GUID 或外部模型对象 ID |
| `layer` | Rhino 图层/工作集 |
| `elementCode` | 构件分类编码（可映射 RICS/Uniclass/自定义） |
| `assemblyId` | 装配 ID；多个材料可组成同一构件 |
| `epdId` | EPD 或因子记录 ID |
| `referenceUnit` | 因子参考单位，必须与数量单位匹配或提供换算 |
| `geography` | 因子地域代表性 |
| `dataYear` | 因子年份 |
| `quantityLow/High` | 数量区间 |
| `factorLow/High` | A1–A3 因子区间 |
| `retained` | 是否为保留构件（既有存量 A1–A3 不重复计入本次改造） |
| `baselineFactor` | 若拆除重建，替代新品的基准因子 |

输入文件必须显式声明单位和参考单位。不同单位不得静默相乘；当前离线版只允许相同字符串或列入白名单的等价表达，其他情况进入校验问题列表。

## 4. 情景和核算逻辑

### 三情景

1. **保留更新**：保留构件的历史 A1–A3 视为沉没碳，不重新归入本次项目前期碳；仅计新增/替换材料和施工活动。
2. **深度改造**：按用户设定保留率，在保留与替换间插值，用于方案阶段区间判断。
3. **拆除重建**：所有构件按替代新品基准计 A1–A5，并计拆除末端负担。

结果为相同参考研究期下的比较量。Module D 单列，不能用于降低 A–C 报告值。

### 不确定性

- `low/base/high` 分别由每条材料的数量区间和因子区间相乘，再叠加阶段参数。
- RICS 项目阶段预设：早期设计 15%、技术设计 6%、竣工 0%（当前实现为用户可见、可修改的审慎默认；正式合规报告需按适用版本复核）。
- 数量和碳因子不确定性作为额外独立输入；界面展示区间，不把范围压缩成单一“置信度”。

### 热点与敏感性

- 热点按 A1–A3 基础贡献聚合到材料、构件类别和装配。
- 敏感性采用 one-at-a-time：数量、因子、运输、损耗、寿命/替换分别 ±10%，报告对 WLC 的绝对变化；这是筛选方法，不是概率分析。

## 5. 交互设计

- 顶部用“情景、项目阶段、保留率、核算面积”形成最短决策路径。
- 模型映射表显示对象/装配/构件/EPD/参考单位，而原材料护照保留数量和寿命编辑。
- KPI 同时显示 A1–A5 强度、A–C、保留避免量和 low–high 区间。
- 校验卡把缺 ID、单位不一致、范围倒置、地域/年份缺失列为可操作问题。
- 热点榜与敏感性榜用于回答“先改哪一个参数”。
- 提供增强 JSON/CSV 导出和 CSV 模板；导出内含方法元数据，便于复核。

## 6. 重要限制

- 该实现不是 RICS 合规证书生成器；当地数据库、运输、末端路径和电网情景需由有资质人员确认。
- 示例材料因子为演示值，不能替代经核验 EPD。
- 参考单位换算、复合装配几何数量提取、逐年电网脱碳和生物碳需在后续版本接入。
- 既有材料的历史排放不计入改造项目前期碳，不等于可把保留收益记为负排放；界面将“避免新品基准”单独报告。

## 7. 官方来源

- [RICS Whole life carbon assessment, 2nd edition](https://www.rics.org/profession-standards/rics-standards-and-guidance/sector-standards/construction-standards/whole-life-carbon-assessment)：全生命周期边界、项目阶段、数据质量、不确定性、既有资产与 Module D 单列原则。
- [RICS WLCA professional standard PDF](https://www.rics.org/content/dam/ricsglobal/documents/standards/Whole_life_carbon_assessment_PS_Sept23.pdf)：替换、服务寿命、数据源、情景与不确定性细则。
- [EPiC Grasshopper — University of Melbourne](https://msd.unimelb.edu.au/research/impact-agendas/climate-action/environmental-performance-in-construction/epic-grasshopper)：材料—装配—资产以及切片、比较、贡献分析。
- [Bombyx 2 Documentation — ETH Zurich](https://bombyx.gitbook.io/docs)：Rhino/Grasshopper 早期参数化 LCA 与透明数据库工作流。
- [One Click LCA Rhino integration](https://help.oneclicklca.com/en/articles/275853-rhino)：Rhino 模型数据到 LCA 平台的映射工作流。
- [Honeybee Energy emissions API](https://www.ladybug.tools/honeybee-energy/docs/honeybee_energy.result.emissions.html)：能源结果转换为排放结果的接口思想。

## 8. 验收建议

1. 同一材料 `quantity` 增加 10%，A1–A3 不得下降。
2. 保留率从 0% 增至 100%，保留更新情景的新品基准避免量应单调增加。
3. Module D 始终独立于 A–C。
4. `unit !== referenceUnit` 且无换算时必须出现错误提示。
5. JSON 导出后再导入，条目数、ID、区间和情景元数据保持一致。
6. 无网络、本地文件协议下仍能编辑、计算和导出。
