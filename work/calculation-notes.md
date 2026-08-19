# ReGen Toolkit 计算内核说明

`calculations.js` 是无 DOM、无网络、无第三方依赖的纯 JavaScript 模块。在浏览器中暴露 `globalThis.ReGenCalculations`，在 Node.js 中可用 `require('./calculations.js')`。所有比例均用 `0–1` 小数表示。

## 接口与公式

- `solarGeometry({ latitude, longitude, timezone, date })`
  - `date` 必须为 `YYYY-MM-DD`；`timezone` 是固定 UTC 小时偏移，不自动推断夏令时。
  - 使用 NOAA fractional-year 近似式求太阳赤纬和时间方程，以 90.833° 天顶角近似折射和太阳视半径。
  - 返回日出、日落、真太阳正午、白昼时长和正午太阳高度角。时钟结果是所给 UTC 偏移的民用时；`sunriseDayOffset` / `sunsetDayOffset` 标记结果相对输入日期是否跨日。
  - 极昼、极夜的 `state` 分别为 `polar_day`、`polar_night`，日出日落返回 `null`。
- `annualAstronomicalDaylight({ latitude, longitude, timezone, year })`
  - 对全年每日**天文白昼时长**求和，并返回每日序列。
  - 这个值不是受云量影响的“实际日照时数”，不得用于冒充气候统计，也不直接驱动光伏产量。
- `photovoltaic({ areaM2, annualIrradiationKWhM2, moduleEfficiency, performanceRatio, gridEmissionFactorKgCO2ePerKWh })`
  - 年发电量 = 面积 × 年水平/阵列面辐照量 × 组件效率 × 性能比。
  - 避免排放 = 年发电量 × 电网排放因子。
  - 辐照量和排放因子必须由集成层提供带来源的项目参数；本模块不内置或声称任何地区气候值。
- `waterSystem({ annualRainfallMm, catchmentAreaM2, collectionCoefficient, permeableAreaM2, baselineRunoffCoefficient, designRunoffCoefficient, treatmentEnergyKWhPerM3, gridEmissionFactorKgCO2ePerKWh })`
  - 收集量 m³ = 降雨 mm × 集水面积 m² × 收集系数 ÷ 1000。
  - 透水径流削减 m³ = 降雨 mm × 透水面积 m² ×（基准径流系数 − 设计径流系数）÷ 1000。
  - 有限碳效益 = 管理水量 × 假设的处理/输配能耗 × 电网排放因子。水资源和径流价值应始终单独报告。
- `carbonSummary({ photovoltaicTCO2e, rainwaterTCO2e, permeableTCO2e })`
  - 求和、降序排列；最大项占比至少 80% 时生成“主导”结论。该规则只描述输入的可量化碳结果，不把水系统价值约化为碳。

## 校验和边界

- 经纬度范围分别为 `[-90, 90]`、`[-180, 180]`，UTC 偏移为 `[-14, 14]`。
- 面积、雨量、辐照量、能耗与排放因子不得为负；效率和各系数必须在 `[0, 1]`。
- 设计径流系数不得高于基准径流系数，否则“削减”定义不成立并抛出 `RangeError`。
- 零面积、零雨量和零辐照量合法并返回零结果；无效日期、`NaN`、无限值和越界输入抛出 `RangeError`。
- NOAA 简式适合交互设计估算，不代替高精度天文历算；接近极圈的日出日落对折射假设尤其敏感。

## 固定测试向量

模块内置 `fixedTestVectors` 和 `runFixedTests()`，覆盖：赤道春分、石河子夏至、80°N 极夜、光伏算术、水系统算术、碳排序。Node 快速检查：

```sh
node -e "const c=require('./work/calculations.js'); const r=c.runFixedTests(); console.table(r.map(x=>({name:x.name,pass:x.pass,failures:x.failures.join('; ')}))); process.exit(r.every(x=>x.pass)?0:1)"
```

固定算术样例：

- 光伏：`8000 × 1500 × 0.20 × 0.80 = 1,920,000 kWh/年`；以测试输入 `0.55 kgCO₂e/kWh` 得 `1,056 tCO₂e/年`。这里的 1500 和 0.55 是测试参数，不是石河子事实声明。
- 雨水：`200 × 5000 × 0.8 ÷ 1000 = 800 m³/年`。
- 透水：`200 × 3000 × (0.9 − 0.25) ÷ 1000 = 390 m³/年`。
- 水系统测试碳效益：`(800 + 390) × 0.5 × 0.55 ÷ 1000 = 0.32725 tCO₂e/年`。

## 集成约定

建议页面唯一状态保留带来源的 `annualIrradiationKWhM2`、`gridEmissionFactorKgCO2ePerKWh` 和 `treatmentEnergyKWhPerM3`。坐标变化只能自动更新天文结果；除非集成层有明确的地域参数映射或数据源，不应假装坐标能自行推导实际辐照量、气候日照或电网因子。
