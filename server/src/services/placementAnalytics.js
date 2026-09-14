const prisma = require("../config/prisma");

function average(nums) {
  if (nums.length === 0) return 0;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
}

function median(nums) {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function groupRate(records, keyFn) {
  const groups = {};
  records.forEach((r) => {
    const key = keyFn(r);
    if (!groups[key]) groups[key] = { total: 0, placed: 0 };
    groups[key].total += 1;
    if (r.status === "PLACED") groups[key].placed += 1;
  });

  return Object.entries(groups).map(([label, g]) => ({
    label,
    total: g.total,
    placed: g.placed,
    rate: g.total > 0 ? Math.round((g.placed / g.total) * 1000) / 10 : 0,
  }));
}

/**
 * Aggregates the real Kaggle "Factors Affecting Campus Placement" dataset
 * (215 student records) into anonymized, aggregate insights — placement rate
 * by gender/work-experience/degree-type/stream/specialisation, and salary
 * distribution among placed students.
 */
async function computePlacementAnalytics() {
  const records = await prisma.placementRecord.findMany();

  const totalRecords = records.length;
  const placed = records.filter((r) => r.status === "PLACED");
  const notPlaced = records.filter((r) => r.status === "NOT_PLACED");

  const salaries = placed.filter((r) => r.salary != null).map((r) => r.salary);

  return {
    totalRecords,
    placedCount: placed.length,
    notPlacedCount: notPlaced.length,
    placementRate: totalRecords > 0 ? Math.round((placed.length / totalRecords) * 1000) / 10 : 0,

    byGender: groupRate(records, (r) => r.gender),
    byWorkExperience: groupRate(records, (r) => (r.hasWorkExperience ? "Has work experience" : "No work experience")),
    byDegreeType: groupRate(records, (r) => r.degreeType),
    byHscStream: groupRate(records, (r) => r.hscStream),
    bySpecialisation: groupRate(records, (r) => r.mbaSpecialisation),

    salaryStats: {
      min: salaries.length ? Math.min(...salaries) : 0,
      max: salaries.length ? Math.max(...salaries) : 0,
      avg: Math.round(average(salaries)),
      median: median(salaries),
    },

    // Average academic scores, placed vs not placed — shows which factors
    // actually correlate with getting placed in this dataset.
    academicComparison: {
      placed: {
        ssc: average(placed.map((r) => r.sscPercent)),
        hsc: average(placed.map((r) => r.hscPercent)),
        degree: average(placed.map((r) => r.degreePercent)),
        etest: average(placed.map((r) => r.employabilityTestPct)),
        mba: average(placed.map((r) => r.mbaPercent)),
      },
      notPlaced: {
        ssc: average(notPlaced.map((r) => r.sscPercent)),
        hsc: average(notPlaced.map((r) => r.hscPercent)),
        degree: average(notPlaced.map((r) => r.degreePercent)),
        etest: average(notPlaced.map((r) => r.employabilityTestPct)),
        mba: average(notPlaced.map((r) => r.mbaPercent)),
      },
    },

    source: {
      name: 'Kaggle: "Factors Affecting Campus Placement"',
      records: totalRecords,
      note: "Real historical dataset (215 records) — used here for aggregate, anonymized insights only.",
    },
  };
}

module.exports = { computePlacementAnalytics };
