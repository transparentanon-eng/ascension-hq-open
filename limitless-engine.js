'use strict';

// Interpret ISO local dates as calendar days, independent of time zone and DST.
function rankMissions(candidates, { minutes, energy, day, excluded = [] }) {
  function dayNumber(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
    const time = Date.parse(value + 'T00:00:00Z');
    if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) return NaN;
    return time / 86400000;
  }

  const NEAR_DEADLINE_DAYS = 2;
  const MAX_MISSIONS = 3;
  if (!Number.isFinite(minutes) || minutes <= 0) return [];

  const today = dayNumber(day);
  const excludedIds = new Set(excluded);
  const lowEnergy = energy === 'low';
  const eligible = [];
  for (const mission of candidates) {
    if (mission.done || mission.blocked || excludedIds.has(mission.id)) continue;
    if (!Number.isFinite(mission.minutes) || mission.minutes <= 0 || mission.minutes > minutes) continue;

    const daysUntilDue = dayNumber(mission.due) - today;
    const critical = daysUntilDue <= NEAR_DEADLINE_DAYS;
    if (!critical && lowEnergy && mission.difficulty === 'hard') continue;

    const recovery = !critical && lowEnergy && mission.difficulty === 'easy';
    const highImpact = mission.impact === 3;
    const [tier, category, reason] = critical ? [0, 'CRITICAL', `Deadline: ${mission.due}`]
      : recovery ? [1, 'RECOVERY', 'Easy next step for low energy']
      : highImpact ? [2, 'HIGH IMPACT', 'High impact']
      : [3, 'DEVELOPMENT', 'Builds progress'];
    eligible.push({ mission, daysUntilDue, tier, category, reason });
  }

  eligible.sort((a, b) => a.tier - b.tier
    || (a.tier === 0 ? a.daysUntilDue - b.daysUntilDue : 0)
    || b.mission.impact - a.mission.impact
    || Number(Boolean(b.mission.pin)) - Number(Boolean(a.mission.pin)));

  const selected = [];
  let remaining = minutes;
  for (const { mission, category, reason } of eligible) {
    if (mission.minutes > remaining) continue;
    selected.push({ ...mission, category, reason });
    remaining -= mission.minutes;
    if (selected.length === MAX_MISSIONS) break;
  }
  return selected;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { rankMissions };
