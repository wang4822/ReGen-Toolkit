/* ReGen Toolkit calculation core — offline, dependency-free, DOM-free.
 * Solar equations are the NOAA fractional-year approximation.
 * Times are civil clock hours for the caller-supplied fixed UTC offset; DST is
 * intentionally not inferred. Angles are degrees, energy is kWh unless noted.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ReGenCalculations = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var RAD = Math.PI / 180;
  var DEG = 180 / Math.PI;

  function finite(name, value) {
    var number = Number(value);
    if (!Number.isFinite(number)) throw new RangeError(name + " must be a finite number");
    return number;
  }

  function inRange(name, value, min, max) {
    var number = finite(name, value);
    if (number < min || number > max) throw new RangeError(name + " must be between " + min + " and " + max);
    return number;
  }

  function nonNegative(name, value) {
    var number = finite(name, value);
    if (number < 0) throw new RangeError(name + " must be non-negative");
    return number;
  }

  function parseDate(dateInput) {
    if (dateInput instanceof Date) {
      if (Number.isNaN(dateInput.getTime())) throw new RangeError("date must be valid");
      return { year: dateInput.getUTCFullYear(), month: dateInput.getUTCMonth() + 1, day: dateInput.getUTCDate() };
    }
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateInput));
    if (!match) throw new RangeError("date must use YYYY-MM-DD");
    var y = Number(match[1]), m = Number(match[2]), d = Number(match[3]);
    var check = new Date(Date.UTC(y, m - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
      throw new RangeError("date must be a real calendar date");
    }
    return { year: y, month: m, day: d };
  }

  function dayOfYear(parts) {
    return Math.floor((Date.UTC(parts.year, parts.month - 1, parts.day) - Date.UTC(parts.year, 0, 1)) / 86400000) + 1;
  }

  function isLeapYear(year) {
    return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  }

  function normalizeMinutes(minutes) {
    return ((minutes % 1440) + 1440) % 1440;
  }

  function clock(minutes) {
    var normalized = normalizeMinutes(minutes);
    var rounded = Math.round(normalized);
    if (rounded === 1440) rounded = 0;
    return String(Math.floor(rounded / 60)).padStart(2, "0") + ":" + String(rounded % 60).padStart(2, "0");
  }

  function solarTerms(dayNumber, hour) {
    var gamma = 2 * Math.PI / 365 * (dayNumber - 1 + (hour - 12) / 24);
    return {
      equationOfTimeMinutes: 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma)),
      declinationDegrees: (0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma)) * DEG
    };
  }

  function solarGeometry(input) {
    input = input || {};
    var latitude = inRange("latitude", input.latitude, -90, 90);
    var longitude = inRange("longitude", input.longitude, -180, 180);
    var timezone = inRange("timezone", input.timezone, -14, 14);
    var parts = parseDate(input.date);
    var n = dayOfYear(parts);
    var terms = solarTerms(n, 12);
    var lat = latitude * RAD;
    var decl = terms.declinationDegrees * RAD;
    var solarNoonMinutes = 720 - 4 * longitude - terms.equationOfTimeMinutes + 60 * timezone;
    // 90.833 degrees accounts approximately for refraction and solar disc radius.
    var cosHourAngle = (Math.cos(90.833 * RAD) / (Math.cos(lat) * Math.cos(decl))) - Math.tan(lat) * Math.tan(decl);
    var noonAltitude = 90 - Math.abs(latitude - terms.declinationDegrees);
    var state = "normal", hourAngleDegrees, daylightHours, sunriseMinutes, sunsetMinutes;

    if (cosHourAngle > 1) {
      state = "polar_night";
      hourAngleDegrees = 0;
      daylightHours = 0;
      sunriseMinutes = sunsetMinutes = null;
    } else if (cosHourAngle < -1) {
      state = "polar_day";
      hourAngleDegrees = 180;
      daylightHours = 24;
      sunriseMinutes = sunsetMinutes = null;
    } else {
      hourAngleDegrees = Math.acos(Math.max(-1, Math.min(1, cosHourAngle))) * DEG;
      daylightHours = 8 * hourAngleDegrees / 60;
      sunriseMinutes = solarNoonMinutes - 4 * hourAngleDegrees;
      sunsetMinutes = solarNoonMinutes + 4 * hourAngleDegrees;
    }

    return {
      date: parts.year + "-" + String(parts.month).padStart(2, "0") + "-" + String(parts.day).padStart(2, "0"),
      dayOfYear: n,
      latitude: latitude,
      longitude: longitude,
      timezone: timezone,
      state: state,
      declinationDegrees: terms.declinationDegrees,
      equationOfTimeMinutes: terms.equationOfTimeMinutes,
      solarNoonAltitudeDegrees: Math.max(-90, Math.min(90, noonAltitude)),
      solarNoonMinutes: solarNoonMinutes,
      solarNoonClock: clock(solarNoonMinutes),
      sunriseMinutes: sunriseMinutes,
      sunsetMinutes: sunsetMinutes,
      sunriseClock: sunriseMinutes === null ? null : clock(sunriseMinutes),
      sunsetClock: sunsetMinutes === null ? null : clock(sunsetMinutes),
      sunriseDayOffset: sunriseMinutes === null ? null : Math.floor(sunriseMinutes / 1440),
      sunsetDayOffset: sunsetMinutes === null ? null : Math.floor(sunsetMinutes / 1440),
      daylightHours: daylightHours
    };
  }

  function annualAstronomicalDaylight(input) {
    input = input || {};
    var year = Math.trunc(inRange("year", input.year, 1, 9999));
    var days = isLeapYear(year) ? 366 : 365;
    var total = 0, series = [];
    for (var n = 1; n <= days; n++) {
      var date = new Date(Date.UTC(year, 0, n)).toISOString().slice(0, 10);
      var result = solarGeometry({ latitude: input.latitude, longitude: input.longitude, timezone: input.timezone, date: date });
      total += result.daylightHours;
      series.push({ date: date, dayOfYear: n, daylightHours: result.daylightHours });
    }
    return { year: year, totalAstronomicalDaylightHours: total, dailyAverageHours: total / days, series: series };
  }

  function photovoltaic(input) {
    input = input || {};
    var area = nonNegative("areaM2", input.areaM2);
    var irradiation = nonNegative("annualIrradiationKWhM2", input.annualIrradiationKWhM2);
    var efficiency = inRange("moduleEfficiency", input.moduleEfficiency, 0, 1);
    var performanceRatio = inRange("performanceRatio", input.performanceRatio, 0, 1);
    var factor = nonNegative("gridEmissionFactorKgCO2ePerKWh", input.gridEmissionFactorKgCO2ePerKWh);
    var generation = area * irradiation * efficiency * performanceRatio;
    var avoidedKg = generation * factor;
    return {
      annualGenerationKWh: generation,
      annualGenerationMWh: generation / 1000,
      avoidedEmissionsKgCO2e: avoidedKg,
      avoidedEmissionsTCO2e: avoidedKg / 1000
    };
  }

  function waterSystem(input) {
    input = input || {};
    var rainfall = nonNegative("annualRainfallMm", input.annualRainfallMm);
    var catchment = nonNegative("catchmentAreaM2", input.catchmentAreaM2);
    var collectionCoefficient = inRange("collectionCoefficient", input.collectionCoefficient, 0, 1);
    var permeable = nonNegative("permeableAreaM2", input.permeableAreaM2);
    var baseline = inRange("baselineRunoffCoefficient", input.baselineRunoffCoefficient, 0, 1);
    var design = inRange("designRunoffCoefficient", input.designRunoffCoefficient, 0, 1);
    if (design > baseline) throw new RangeError("designRunoffCoefficient must not exceed baselineRunoffCoefficient");
    var pumpEnergy = nonNegative("treatmentEnergyKWhPerM3", input.treatmentEnergyKWhPerM3);
    var factor = nonNegative("gridEmissionFactorKgCO2ePerKWh", input.gridEmissionFactorKgCO2ePerKWh);
    var collected = rainfall * catchment * collectionCoefficient / 1000;
    var avoidedRunoff = rainfall * permeable * (baseline - design) / 1000;
    var managed = collected + avoidedRunoff;
    var avoidedKg = managed * pumpEnergy * factor;
    return {
      rainwaterCollectedM3: collected,
      permeableRunoffAvoidedM3: avoidedRunoff,
      totalWaterManagedM3: managed,
      avoidedTreatmentEnergyKWh: managed * pumpEnergy,
      avoidedEmissionsKgCO2e: avoidedKg,
      avoidedEmissionsTCO2e: avoidedKg / 1000
    };
  }

  function carbonSummary(input) {
    input = input || {};
    var items = [
      { key: "photovoltaic", label: "光伏替代电力", tCO2e: nonNegative("photovoltaicTCO2e", input.photovoltaicTCO2e) },
      { key: "rainwater", label: "雨水收集", tCO2e: nonNegative("rainwaterTCO2e", input.rainwaterTCO2e) },
      { key: "permeable", label: "透水径流管理", tCO2e: nonNegative("permeableTCO2e", input.permeableTCO2e) }
    ].sort(function (a, b) { return b.tCO2e - a.tCO2e; });
    var total = items.reduce(function (sum, item) { return sum + item.tCO2e; }, 0);
    var leaderShare = total === 0 ? 0 : items[0].tCO2e / total;
    var conclusion = total === 0 ? "当前输入下未计算出可量化的年度减排。" :
      (leaderShare >= 0.8 ? items[0].label + "主导可量化年度减排；水系统的核心价值仍应以水资源与径流效益单独评价。" :
        "各策略共同贡献可量化年度减排，应同时报告水资源与径流等非碳效益。");
    return { totalTCO2e: total, rankedItems: items, leadingKey: items[0].key, leadingShare: leaderShare, conclusion: conclusion };
  }

  var FIXED_TEST_VECTORS = Object.freeze([
    { name: "equinox-equator", fn: "solarGeometry", input: { latitude: 0, longitude: 0, timezone: 0, date: "2024-03-20" }, expected: { daylightHours: 12.11, solarNoonAltitudeDegrees: 89.93 }, tolerance: { daylightHours: 0.08, solarNoonAltitudeDegrees: 0.2 } },
    { name: "shihezi-summer-solstice", fn: "solarGeometry", input: { latitude: 44.3, longitude: 86.0, timezone: 8, date: "2024-06-21" }, expected: { daylightHours: 15.53, solarNoonAltitudeDegrees: 69.15 }, tolerance: { daylightHours: 0.08, solarNoonAltitudeDegrees: 0.2 } },
    { name: "arctic-polar-night", fn: "solarGeometry", input: { latitude: 80, longitude: 0, timezone: 0, date: "2024-12-21" }, expected: { daylightHours: 0, state: "polar_night" }, tolerance: {} },
    { name: "pv-arithmetic", fn: "photovoltaic", input: { areaM2: 8000, annualIrradiationKWhM2: 1500, moduleEfficiency: 0.2, performanceRatio: 0.8, gridEmissionFactorKgCO2ePerKWh: 0.55 }, expected: { annualGenerationKWh: 1920000, avoidedEmissionsTCO2e: 1056 }, tolerance: {} },
    { name: "water-arithmetic", fn: "waterSystem", input: { annualRainfallMm: 200, catchmentAreaM2: 5000, collectionCoefficient: 0.8, permeableAreaM2: 3000, baselineRunoffCoefficient: 0.9, designRunoffCoefficient: 0.25, treatmentEnergyKWhPerM3: 0.5, gridEmissionFactorKgCO2ePerKWh: 0.55 }, expected: { rainwaterCollectedM3: 800, permeableRunoffAvoidedM3: 390, avoidedEmissionsTCO2e: 0.32725 }, tolerance: {} },
    { name: "carbon-ranking", fn: "carbonSummary", input: { photovoltaicTCO2e: 100, rainwaterTCO2e: 1, permeableTCO2e: 0.5 }, expected: { totalTCO2e: 101.5, leadingKey: "photovoltaic" }, tolerance: {} }
  ]);

  function runFixedTests() {
    var api = { solarGeometry: solarGeometry, photovoltaic: photovoltaic, waterSystem: waterSystem, carbonSummary: carbonSummary };
    return FIXED_TEST_VECTORS.map(function (test) {
      var actual = api[test.fn](test.input);
      var failures = [];
      Object.keys(test.expected).forEach(function (key) {
        var expected = test.expected[key], observed = actual[key], tolerance = test.tolerance[key] || 1e-9;
        if (typeof expected === "number" ? Math.abs(observed - expected) > tolerance : observed !== expected) {
          failures.push(key + ": expected " + expected + ", received " + observed);
        }
      });
      return { name: test.name, pass: failures.length === 0, failures: failures, actual: actual };
    });
  }

  return Object.freeze({
    solarGeometry: solarGeometry,
    annualAstronomicalDaylight: annualAstronomicalDaylight,
    photovoltaic: photovoltaic,
    waterSystem: waterSystem,
    carbonSummary: carbonSummary,
    fixedTestVectors: FIXED_TEST_VECTORS,
    runFixedTests: runFixedTests
  });
});
