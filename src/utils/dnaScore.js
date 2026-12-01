// src/utils/dnaScore.js

export const GRADE_OFFSETS = {
  6: { forty: -0.55, shuttle: -0.35, threeCone: -0.55, flagPull: 12, catching: 12, throwing: 12 },
  7: { forty: -0.40, shuttle: -0.25, threeCone: -0.40, flagPull: 8,  catching: 8,  throwing: 8  },
  8: { forty: -0.25, shuttle: -0.15, threeCone: -0.25, flagPull: 5,  catching: 5,  throwing: 5  },
};

export function getGradeFromGradYear(gradYear) {
  const yr = Number(gradYear);
  if (!yr || Number.isNaN(yr)) return 10;
  const now = new Date();
  const schoolYearEnd = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
  const grade = 12 - (yr - schoolYearEnd);
  return Math.max(5, Math.min(12, grade));
}

export function isMiddleSchool(player) {
  const grade = player?.grade ? Number(player.grade) : getGradeFromGradYear(player?.gradYear);
  return grade <= 8;
}

export function getTierLabel(score, grade = 10) {
  const s = Number(score) || 0;
  if (grade <= 8) {
    if (s >= 9.5) return 'Generational Youth Prospect';
    if (s >= 8.5) return 'Elite National-Track (MS)';
    if (s >= 7.5) return 'Varsity-Ready (MS)';
    if (s >= 6.5) return 'Advanced Club Starter (MS)';
    if (s >= 5.5) return 'Above-Average Middle Schooler';
    if (s >= 4.5) return 'Average Middle Schooler';
    return 'Developing / Foundational (MS)';
  }
  if (s >= 9.5) return 'Generational / National-Team Track';
  if (s >= 8.5) return 'Elite Tier-1 (Top D1 / Top-5 NAIA)';
  if (s >= 7.5) return 'Impact Scholarship (D1 / NAIA / Upper D2)';
  if (s >= 6.5) return 'Solid College Varsity (D2 / NAIA / Top D3 / JUCO)';
  if (s >= 5.5) return 'College-Track (D3 / JUCO / Dev. D2-NAIA)';
  if (s >= 4.5) return 'Average HS Varsity';
  if (s >= 3.5) return 'Below-Avg Varsity / Strong JV';
  return 'Developing / Foundational';
}

const ANCHORS = {
  forty:     [[4.85, 10.0], [5.10, 9.0], [5.35, 8.0], [5.65, 6.5], [5.95, 5.0], [6.35, 3.0], [6.85, 1.0]],
  shuttle:   [[4.15, 10.0], [4.35, 9.0], [4.55, 8.0], [4.80, 6.5], [5.05, 5.0], [5.40, 3.0], [5.85, 1.0]],
  threeCone: [[6.75, 10.0], [7.05, 9.0], [7.35, 8.0], [7.70, 6.5], [8.05, 5.0], [8.55, 3.0], [9.15, 1.0]],
  flagPull:  [[98, 10.0], [92, 9.0], [85, 8.0], [75, 6.5], [65, 5.0], [50, 3.0], [30, 1.0]],
  catching:  [[98, 10.0], [92, 9.0], [85, 8.0], [75, 6.5], [65, 5.0], [50, 3.0], [30, 1.0]],
  throwing:  [[95, 10.0], [88, 9.0], [80, 8.0], [70, 6.5], [60, 5.0], [45, 3.0], [25, 1.0]],
};

const POSITION_WEIGHTS = {
  QB:     { forty: 0.15, shuttle: 0.15, threeCone: 0.15, throwing: 0.35, flagPull: 0.10, catching: 0.10 },
  WR:     { forty: 0.25, shuttle: 0.20, threeCone: 0.20, catching: 0.25, flagPull: 0.10 },
  RB:     { forty: 0.25, shuttle: 0.25, threeCone: 0.20, catching: 0.20, flagPull: 0.10 },
  TE:     { forty: 0.20, shuttle: 0.20, threeCone: 0.20, catching: 0.30, flagPull: 0.10 },
  C:      { forty: 0.15, shuttle: 0.25, threeCone: 0.25, catching: 0.25, flagPull: 0.10 },
  DB:     { forty: 0.25, shuttle: 0.20, threeCone: 0.20, flagPull: 0.25, catching: 0.10 },
  RUSH:   { forty: 0.25, shuttle: 0.25, threeCone: 0.20, flagPull: 0.30 },
  RUSHER: { forty: 0.25, shuttle: 0.25, threeCone: 0.20, flagPull: 0.30 },
  LB:     { forty: 0.20, shuttle: 0.25, threeCone: 0.20, flagPull: 0.35 },
  ATH:    { forty: 0.22, shuttle: 0.20, threeCone: 0.18, flagPull: 0.15, catching: 0.15, throwing: 0.10 },
};

const parseNum = (v) => {
  if (v === '' || v === null || v === undefined) return '';
  const cleaned = String(v).replace(/[^0-9.]/g, '');
  if (!cleaned) return '';
  const n = Number(cleaned);
  return Number.isFinite(n) && n > 0 ? n : '';
};

export function extractMetricsFromPlayer(player = {}) {
  const m = player.metrics || {};
  return {
    forty:     parseNum(m.forty     ?? m.sprint     ?? m.fortyYd     ?? player.sprint     ?? player.fortyYd),
    shuttle:   parseNum(m.shuttle   ?? m.proShuttle ?? player.shuttle ?? player.proShuttle),
    threeCone: parseNum(m.threeCone ?? m.lDrill     ?? m.ldrill      ?? player.lDrill     ?? player.ldrill),
    flagPull:  parseNum(m.flagPull  ?? m.flag       ?? player.flagPull ?? player.flag),
    catching:  parseNum(m.catching  ?? m.catchingPct ?? player.catching ?? player.catchingPct),
    throwing:  parseNum(m.throwing  ?? m.throwingPct ?? player.throwing ?? player.throwingPct),
  };
}

function interpolate(val, points, lowerIsBetter) {
  if (lowerIsBetter) {
    if (val <= points[0][0]) return points[0][1];
    if (val >= points[points.length - 1][0]) return points[points.length - 1][1];
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      if (val >= x1 && val <= x2) {
        return y1 + ((val - x1) / (x2 - x1)) * (y2 - y1);
      }
    }
  } else {
    if (val >= points[0][0]) return points[0][1];
    if (val <= points[points.length - 1][0]) return points[points.length - 1][1];
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      if (val <= x1 && val >= x2) {
        return y1 + ((val - x1) / (x2 - x1)) * (y2 - y1);
      }
    }
  }
  return 5.0;
}

export function calculateDNAScore({
  player = null,
  metrics = {},
  position = 'ATH',
  grade = null,
  gradYear = null,
  isHandTimed = null,
}) {
  const resolvedMetrics = player ? extractMetricsFromPlayer(player) : metrics;
  const resolvedPos = player?.primaryPos || player?.pos || position || 'ATH';
  const resolvedGradYear = player?.gradYear || gradYear;
  const resolvedGrade = grade ? Number(grade) : getGradeFromGradYear(resolvedGradYear);
  const resolvedHandTimed =
    isHandTimed !== null
      ? Boolean(isHandTimed)
      : player?.speedVerifications?.sprint === 'stopwatch';

  const posKey = resolvedPos.toUpperCase();
  const weights = POSITION_WEIGHTS[posKey] || POSITION_WEIGHTS.ATH;
  const offsets = GRADE_OFFSETS[resolvedGrade] || {};

  let weightedSum = 0;
  let totalWeight = 0;

  for (const [metric, weight] of Object.entries(weights)) {
    const raw = resolvedMetrics[metric];
    if (raw === '' || raw === null || raw === undefined || Number.isNaN(Number(raw)) || Number(raw) <= 0) {
      continue;
    }

    let adjustedVal = Number(raw);
    const lowerIsBetter = metric === 'forty' || metric === 'shuttle' || metric === 'threeCone';

    if (resolvedHandTimed && metric === 'forty') {
      adjustedVal += 0.24;
    }

    if (offsets[metric]) {
      adjustedVal += offsets[metric];
    }

    const stationScore = interpolate(adjustedVal, ANCHORS[metric], lowerIsBetter);
    weightedSum += stationScore * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) {
    return { score: 0, tier: 'Unrated', grade: resolvedGrade, isMS: resolvedGrade <= 8 };
  }

  const finalScore = Number(Math.max(1.0, Math.min(10.0, weightedSum / totalWeight)).toFixed(1));
  return {
    score: finalScore,
    tier: getTierLabel(finalScore, resolvedGrade),
    grade: resolvedGrade,
    isMS: resolvedGrade <= 8,
  };
}