# Solar Engine 专业升级设计（独立 Solar Agent）

## 结论

现有引擎的太阳位置、入射角和年度 GHI→月度 POA 链条可用于概念演示，但它把气象辐射压缩成“年 GHI + 固定散射比例 + 12 个代表日”，不能回答数据质量、逐时遮挡、朝向优化和气象来源差异。建议升级为双轨工作流：

1. **概念估算模式**：以年 GHI 为约束生成 8760 条逐时序列，用 Erbs 型晴空指数分解 GHI/DHI/DNI；明确标记为 `estimated`。
2. **气象文件模式**：本地导入 EPW 或 CSV 的逐时 GHI/DNI/DHI；文件只在浏览器内解析，不上传；标记为 `weather-file`。

两种模式统一进入同一个 POA、遮挡、质量检查、朝向扫描和下游 PV 接口，避免维护两套计算逻辑。

## 与 Rhino / Grasshopper 工作流的对应关系

| Ladybug / Honeybee 概念 | 本工作台实现 | 差异化价值 |
|---|---|---|
| Import EPW | 本地 EPW / CSV 导入 | 不依赖 Rhino 文档，浏览器即可做数据审计 |
| DNI + DHI + Location | 逐时 GHI/DNI/DHI + 坐标/时区 | 显式检查辐射闭合关系 |
| Directional Solar Irradiance | 逐时 POA beam/sky/ground 分量 | 结果直接接入 PV 与碳台账 |
| Cumulative Sky Matrix / geometry obstruction | 12 方位地平线轮廓 | 轻量早期筛查；不冒充几何射线追踪 |
| Orientation study | 倾角×方位粗网格扫描 | 输出最优解和当前方案损失，支持决策 |

这里不替代 Ladybug/Radiance 的网格几何遮挡分析。网页的地平线轮廓属于“远端遮挡角”简化模型，近端遮挡仍以损失率表达；页面必须明确边界。

## 专业数据协议

### EPW

- 读取地点行和逐时记录；辐射列采用 EPW 标准位置：GHI=第 14 列、DNI=第 15 列、DHI=第 16 列（人类计数从 1 开始）。
- `9999`、负值或非数值视为缺测。
- EPW 小时为 1–24，按“前一小时累积量”处理；太阳位置用小时中点近似。

### CSV

最小表头：`month,day,hour,ghi,dni,dhi`；可选 `year`。导入单位为 EPW/CSV 常用的 `Wh/m²`；解析后统一除以 1000，内部标准为每小时 `kWh/m²`。列名大小写不敏感。

### 质量检查

- 缺测或非数值；
- 负辐射；
- 夜间辐射（太阳高度≤0 但 GHI>20 Wh/m²）；
- 分量闭合：`|GHI - (DNI·cosθz + DHI)|`，容差取 `max(0.05 kWh/m², 10% GHI)`；
- 记录数：完整普通年 8760，闰年 8784；不足时仍可分析，但降级可信度。

## 计算链

1. NOAA 近似太阳位置：继续复用现有 `solarPosition`，保持状态接口兼容。
2. GHI 分解（仅概念模式）：逐时计算天顶外辐射和晴空指数，采用 Erbs 分段相关式估算散射比例；用户“散射比例”只作为先验校准，与相关式结果混合，而不是全年硬切分。
3. POA：
   - 直射：`DNI × max(cos AOI, 0)`；
   - 天空散射：Isotropic 或 Hay–Davies；
   - 地面反射：`GHI × albedo × (1-cosβ)/2`；
   - 远端遮挡：太阳高度低于对应方位的地平线角时直射归零；
   - 近端/未建模遮挡：继续使用全局遮挡损失率，并计入不确定性。
4. 聚合：逐月 GHI/DNI/DHI/POA、指定日逐时剖面、全年合计。
5. 朝向扫描：倾角 0–90°、方位 0–330°的粗网格，返回最优点、当前方案相对损失和可视热力格。
6. 不确定性：估算模式默认较宽，文件模式较窄；再叠加遮挡角和缺测率，输出 P50 及概念级低/高区间。该范围是敏感性包络，不是概率置信区间。

## 交互设计

- 数据来源、转置模型、地平线轮廓放在同一“气象与天空模型”卡片；
- 导入后即时显示文件名、行数、缺测、闭合误差和评级；
- 月度图保留，新增指定日 GHI/DNI/DHI/POA 曲线；
- 朝向矩阵点击/悬停可读值，提供“一键采用最优朝向”；
- 报告导出为 JSON，携带输入、模型、QC、年度分量和最优解；
- 所有输出标注 `observed/weather-file/estimated`，避免把天文量和气象量混称。

## 一手来源

- [Ladybug Tools — Import EPW](https://docs.ladybug.tools/ladybug-primer/components/0_import/import_epw)：EPW 的逐时 DNI、DHI、GHI 定义与缺测值。
- [Ladybug Tools — Directional Solar Irradiance](https://docs.ladybug.tools/ladybug-primer/components/1_analyzedata/directional_solar_irradiance)：方向辐照输入、表面方向、地表反射率及各向同性/各向异性天空选项。
- [Ladybug Tools — Incident Radiation](https://docs.ladybug.tools/ladybug-primer/components/3_analyzegeometry/incident_radiation)：PV/建筑分析应使用 EPW sky matrix，以及几何分析的反射边界。
- [EnergyPlus Auxiliary Programs — EPW Data Dictionary](https://energyplus.net/assets/nrel_custom/pdfs/pdfs_v24.2.0/AuxiliaryPrograms.pdf)：EPW 字段、单位、时间语义与缺测规则。
- [Sandia PVPMC — Plane of Array Irradiance](https://pvpmc.sandia.gov/modeling-guide/1-weather-design-inputs/plane-of-array-poa-irradiance/)：POA 由直射、天空散射、地面反射构成，并受朝向、反射率和遮挡影响。
- [pvlib — get_total_irradiance](https://pvlib-python.readthedocs.io/en/stable/reference/generated/pvlib.irradiance.get_total_irradiance.html)：常用 POA 转置模型的输入契约与模型枚举。

## 验收重点

- 水平面（tilt=0）且无遮挡时，POA 应接近 GHI；
- 增加地平线角不得增加直射 POA；
- GHI/DNI/DHI 导入异常必须可见，不能静默修补成“观测值”；
- 石河子北半球默认场景的最优固定面应大体朝南，但算法不写死该结论；
- 更换坐标、时区、年度辐照或气象文件后，月度、逐时、最优朝向、PV 和碳结果同链更新；
- 浏览器离线打开仍可导入本地文件、计算和导出报告。
