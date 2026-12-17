#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');

const UNITS_DATA = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'units.json'), 'utf8'));
const NOTES_DATA = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'music-notes.json'), 'utf8'));
const BADGES_DATA = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'badges.json'), 'utf8'));
const UPDATES_DATA = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'updates.json'), 'utf8'));

export const UNITS = UNITS_DATA.units;
export const MUSIC_NOTES = NOTES_DATA.notes;
export const BADGES = BADGES_DATA.badges;
export const UPDATES = UPDATES_DATA;
export const CODES_STATUS = UPDATES_DATA.codesStatus;
export const PATCH_NOTES = UPDATES_DATA.patchNotes;
export const WORLD4_TEASER = UPDATES_DATA.world4Teaser;

const UNIT_MAP = new Map(UNITS.map((u) => [u.id, u]));
const TIER_SCORE = { S: 5, A: 4, B: 3, C: 2, D: 1 };

export function getUnit(id) {
  return UNIT_MAP.get(String(id || '').trim().toLowerCase()) || null;
}

/**
 * Compute effective deploy Energy cost for a unit.
 * - Mythic Bosses deploy in the dedicated Boss Slot (null / 0E).
 * - 0-Energy units remain 0E.
 * - Energy Mastery subtracts 1E down to a minimum of 1E for non-zero units.
 */
export function getEffectiveEnergy(unit, energyMastery = false) {
  if (!unit || unit.isBoss || unit.energyCost === null || unit.energyCost === undefined) {
    return null;
  }
  if (unit.energyCost === 0) return 0;
  return energyMastery ? Math.max(1, unit.energyCost - 1) : unit.energyCost;
}

/**
 * Validate and evaluate a Reverse Tower Defense 5+1 attack squad.
 * @param {object} options
 * @param {string[]} [options.unitIds] - Regular unit IDs (up to armyExpansion + 2, max 5)
 * @param {string|null} [options.bossId] - Mythic Boss ID (dedicated Boss Slot)
 * @param {boolean} [options.energyMastery=false] - Blue Skill Tree Energy Mastery (-1E, min 1E)
 * @param {number} [options.armyExpansion=3] - Blue Skill Tree Army Expansion rank (0-3 => 2-5 slots)
 * @param {boolean} [options.swiftSlot=false] - Blue Skill Tree Swift Slot (Slot #4 x1.5 movespeed)
 */
export function evaluateSquad({
  unitIds = [],
  bossId = null,
  energyMastery = false,
  armyExpansion = 3,
  swiftSlot = false,
} = {}) {
  const errors = [];
  const warnings = [];

  if (!Number.isInteger(armyExpansion) || armyExpansion < 0 || armyExpansion > 3) {
    errors.push(`Invalid --army-expansion value (${armyExpansion}). Must be an integer from 0 to 3.`);
  }
  const clampedExpansion = Number.isInteger(armyExpansion)
    ? Math.max(0, Math.min(3, armyExpansion))
    : 3;
  const maxRegularSlots = clampedExpansion + 2;

  const regularUnits = [];
  const seen = new Set();

  for (const rawId of unitIds) {
    const id = String(rawId || '').trim().toLowerCase();
    if (!id) continue;
    const unit = getUnit(id);
    if (!unit) {
      errors.push(`Unknown unit id: "${rawId}".`);
      continue;
    }
    if (seen.has(unit.id)) {
      errors.push(`Duplicate unit in squad: "${unit.name}" (${unit.id}).`);
      continue;
    }
    seen.add(unit.id);
    if (unit.isBoss) {
      errors.push(
        `"${unit.name}" (${unit.id}) is a 6-star Mythic Boss and must be passed via --boss, not regular unit slots.`
      );
      continue;
    }
    regularUnits.push(unit);
  }

  if (regularUnits.length > maxRegularSlots) {
    errors.push(
      `Squad has ${regularUnits.length} regular units, exceeding the ${maxRegularSlots}-slot limit for Army Expansion ${clampedExpansion} (max 5 at rank 3).`
    );
  }

  let bossUnit = null;
  if (bossId !== null && bossId !== undefined && String(bossId).trim() !== '' && bossId !== '-') {
    const candidate = getUnit(bossId);
    if (!candidate) {
      errors.push(`Unknown boss id: "${bossId}".`);
    } else if (!candidate.isBoss) {
      errors.push(
        `"${candidate.name}" (${candidate.id}) is not a Mythic Boss. Valid bosses: eye-of-the-dune, snowy-squad, essence-cultist.`
      );
    } else {
      bossUnit = candidate;
    }
  }

  const slotBreakdown = regularUnits.map((unit, index) => {
    const effectiveEnergy = getEffectiveEnergy(unit, Boolean(energyMastery));
    return {
      slot: index + 1,
      id: unit.id,
      name: unit.name,
      world: unit.world,
      rarity: unit.rarity,
      role: unit.role,
      baseEnergy: unit.energyCost,
      effectiveEnergy,
      campaignTier: unit.campaignTier,
      endlessTier: unit.endlessTier,
      swiftSlotActive: Boolean(swiftSlot) && index === 3 && maxRegularSlots >= 4,
    };
  });

  const effectiveCosts = slotBreakdown.map((s) => s.effectiveEnergy);
  const baseCosts = slotBreakdown.map((s) => s.baseEnergy);
  const totalBaseEnergy = baseCosts.reduce((a, b) => a + b, 0);
  const totalEffectiveEnergy = effectiveCosts.reduce((a, b) => a + b, 0);
  const energySaved = totalBaseEnergy - totalEffectiveEnergy;
  const avgEffectiveEnergy = effectiveCosts.length
    ? Number((totalEffectiveEnergy / effectiveCosts.length).toFixed(2))
    : 0;
  const minEffectiveEnergy = effectiveCosts.length ? Math.min(...effectiveCosts) : 0;
  const maxEffectiveEnergy = effectiveCosts.length ? Math.max(...effectiveCosts) : 0;
  const zeroCostCount = effectiveCosts.filter((c) => c === 0).length;

  const costDistribution = {};
  for (const cost of effectiveCosts) {
    const key = `${cost}E`;
    costDistribution[key] = (costDistribution[key] || 0) + 1;
  }

  const hasMythicBoss = Boolean(bossUnit);
  const hasAntiFreeze = regularUnits.some((u) => u.id === 'little-sun' || u.tags.includes('antiFreeze'));
  const hasTank = regularUnits.some((u) => u.tags.includes('tank'));
  const hasDps = regularUnits.some((u) => u.tags.includes('dps'));
  const hasSupport = regularUnits.some((u) => u.tags.includes('support'));
  const hasBassBooster = regularUnits.some((u) => u.id === 'bass-booster');

  if (!hasMythicBoss) {
    warnings.push(
      'Mythic Boss slot is empty. Equip Eye Of The Dune, Snowy Squad, or Essence Cultist (0E auto-deploy in Campaign).'
    );
  }
  if (!hasAntiFreeze) {
    warnings.push(
      'No Shiverpeak anti-freeze coverage detected. Add Little Sun (0E crafted Warmth aura) for Shiverpeak Nightmare and Endless.'
    );
  }
  if (regularUnits.length > 0 && !hasTank) {
    warnings.push('No frontline tank detected (consider Aegis Of Frost, Monolith, or Rocky).');
  }
  if (regularUnits.length > 0 && !hasDps) {
    warnings.push("No primary DPS unit detected (consider Winter's Edge, Cryogen, Sun Priest, or Boulder).");
  }
  if (regularUnits.length < maxRegularSlots) {
    warnings.push(
      `${maxRegularSlots - regularUnits.length} unlocked regular slot(s) unused (${regularUnits.length}/${maxRegularSlots} filled).`
    );
  }
  if (swiftSlot && maxRegularSlots >= 4 && slotBreakdown[3]) {
    const s4Unit = getUnit(slotBreakdown[3].id);
    if (s4Unit && !s4Unit.tags.includes('slowTank') && !s4Unit.tags.includes('tank')) {
      warnings.push(
        `Swift Slot #4 currently holds ${s4Unit.name}. Slow heavy tanks like Aegis Of Frost or Monolith benefit most from x1.5 movespeed.`
      );
    }
  }

  const allSelected = bossUnit ? [...regularUnits, bossUnit] : [...regularUnits];
  const avgCampaignScore = allSelected.length
    ? Number(
        (
          allSelected.reduce((sum, u) => sum + (TIER_SCORE[u.campaignTier] || 1), 0) /
          allSelected.length
        ).toFixed(2)
      )
    : 0;
  const avgEndlessScore = allSelected.length
    ? Number(
        (
          allSelected.reduce((sum, u) => sum + (TIER_SCORE[u.endlessTier] || 1), 0) /
          allSelected.length
        ).toFixed(2)
      )
    : 0;

  const shareSlots = [];
  for (let i = 0; i < 5; i += 1) {
    shareSlots.push(i < maxRegularSlots && regularUnits[i] ? regularUnits[i].id : '-');
  }
  const params = new URLSearchParams();
  params.set('squad', shareSlots.join(','));
  params.set('boss', bossUnit ? bossUnit.id : '-');
  params.set('exp', String(clampedExpansion));
  params.set('em', energyMastery ? '1' : '0');
  params.set('sw', swiftSlot ? '1' : '0');
  const shareUrl = `https://bylab.app/reverse-tower-defense/#${params.toString()}`;

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    config: {
      armyExpansion: clampedExpansion,
      maxRegularSlots,
      energyMastery: Boolean(energyMastery),
      swiftSlot: Boolean(swiftSlot),
    },
    slotsUsed: regularUnits.length,
    slots: slotBreakdown,
    boss: bossUnit
      ? {
          id: bossUnit.id,
          name: bossUnit.name,
          world: bossUnit.world,
          rarity: bossUnit.rarity,
          role: bossUnit.role,
          campaignTier: bossUnit.campaignTier,
          endlessTier: bossUnit.endlessTier,
        }
      : null,
    coverage: {
      mythicBossSlot: hasMythicBoss,
      shiverpeakAntiFreeze: hasAntiFreeze,
      tank: hasTank,
      dps: hasDps,
      support: hasSupport,
      bassBooster: hasBassBooster,
    },
    energyCurve: {
      totalBaseEnergy,
      totalEffectiveEnergy,
      energySaved,
      avgEffectiveEnergy,
      minEffectiveEnergy,
      maxEffectiveEnergy,
      zeroCostCount,
      costDistribution,
    },
    ratings: {
      avgCampaignScore,
      avgEndlessScore,
    },
    shareUrl,
  };
}

export function parseArgs(argv) {
  const unitIds = [];
  let bossId = null;
  let energyMastery = false;
  let armyExpansion = 3;
  let swiftSlot = false;
  let json = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--energy-mastery' || arg === '--em') {
      energyMastery = true;
    } else if (arg === '--swift-slot' || arg === '--sw') {
      swiftSlot = true;
    } else if (arg === '--json') {
      json = true;
    } else if (arg === '--army-expansion' || arg === '--exp') {
      const next = argv[++i];
      armyExpansion = Number(next);
    } else if (arg.startsWith('--army-expansion=')) {
      armyExpansion = Number(arg.split('=')[1]);
    } else if (arg === '--boss') {
      bossId = argv[++i] || null;
    } else if (arg.startsWith('--boss=')) {
      bossId = arg.split('=')[1] || null;
    } else if (arg === '--units') {
      const next = argv[++i] || '';
      for (const item of next.split(',')) {
        if (item.trim()) unitIds.push(item.trim());
      }
    } else if (arg.startsWith('--units=')) {
      const next = arg.slice('--units='.length);
      for (const item of next.split(',')) {
        if (item.trim()) unitIds.push(item.trim());
      }
    } else if (!arg.startsWith('-')) {
      for (const item of arg.split(',')) {
        if (item.trim()) unitIds.push(item.trim());
      }
    }
  }

  return { unitIds, bossId, energyMastery, armyExpansion, swiftSlot, json, help };
}

export function formatReport(result) {
  const lines = [];
  lines.push('=== Reverse Tower Defense 5+1 Attack Squad Planner ===');
  lines.push(
    `Status: ${result.valid ? 'VALID' : 'INVALID'} | Slots: ${result.slotsUsed}/${result.config.maxRegularSlots} (Army Expansion ${result.config.armyExpansion}) | Energy Mastery: ${result.config.energyMastery ? 'ON (-1E)' : 'OFF'} | Swift Slot #4: ${result.config.swiftSlot ? 'ON' : 'OFF'}`
  );
  lines.push('');

  lines.push('Regular Squad Slots:');
  if (result.slots.length === 0) {
    lines.push('  (none)');
  } else {
    for (const s of result.slots) {
      const costText =
        s.effectiveEnergy < s.baseEnergy
          ? `${s.effectiveEnergy}E (base ${s.baseEnergy}E)`
          : `${s.effectiveEnergy}E`;
      const swiftBadge = s.swiftSlotActive ? ' [Swift Slot x1.5 SPD]' : '';
      lines.push(
        `  #${s.slot} ${s.name} (${s.id}) | ${costText} | ${s.role} | Campaign ${s.campaignTier} / Endless ${s.endlessTier}${swiftBadge}`
      );
    }
  }

  lines.push('');
  lines.push(
    `Mythic Boss Slot: ${
      result.boss
        ? `${result.boss.name} (${result.boss.id}) | 0E Auto-Deploy | Campaign ${result.boss.campaignTier} / Endless ${result.boss.endlessTier}`
        : 'EMPTY'
    }`
  );

  lines.push('');
  lines.push('Coverage Checks:');
  lines.push(`  Mythic Boss Slot:         ${result.coverage.mythicBossSlot ? 'PASS' : 'MISSING'}`);
  lines.push(`  Shiverpeak Anti-Freeze:   ${result.coverage.shiverpeakAntiFreeze ? 'PASS (Little Sun)' : 'MISSING'}`);
  lines.push(`  Frontline Tank:           ${result.coverage.tank ? 'PASS' : 'MISSING'}`);
  lines.push(`  Primary DPS:              ${result.coverage.dps ? 'PASS' : 'MISSING'}`);
  lines.push(`  Support / Aura:           ${result.coverage.support ? 'PASS' : 'MISSING'}`);

  lines.push('');
  lines.push('Energy Curve:');
  const distEntries = Object.entries(result.energyCurve.costDistribution)
    .sort((a, b) => parseInt(a[0], 10) - parseInt(b[0], 10))
    .map(([k, v]) => `${k} x${v}`)
    .join(', ');
  lines.push(
    `  Total Effective Energy:   ${result.energyCurve.totalEffectiveEnergy}E (Base ${result.energyCurve.totalBaseEnergy}E, Saved ${result.energyCurve.energySaved}E)`
  );
  lines.push(
    `  Avg / Min / Max Energy:   ${result.energyCurve.avgEffectiveEnergy}E / ${result.energyCurve.minEffectiveEnergy}E / ${result.energyCurve.maxEffectiveEnergy}E`
  );
  lines.push(`  0-Energy Units:           ${result.energyCurve.zeroCostCount}`);
  lines.push(`  Cost Distribution:        ${distEntries || 'none'}`);

  if (result.errors.length > 0) {
    lines.push('');
    lines.push('Validation Errors:');
    for (const err of result.errors) {
      lines.push(`  [ERROR] ${err}`);
    }
  }

  if (result.warnings.length > 0) {
    lines.push('');
    lines.push('Notes & Warnings:');
    for (const warn of result.warnings) {
      lines.push(`  [WARN] ${warn}`);
    }
  }

  lines.push('');
  lines.push(`Open in Interactive Builder: ${result.shareUrl}`);
  return lines.join('\n');
}

function printHelp() {
  console.log(`Reverse Tower Defense 5+1 Squad Planner (Zero-Dependency Node ESM CLI)

Usage:
  node scripts/squad-planner.mjs --units winters-edge,bass-booster,urn-keeper,aegis-of-frost,little-sun --boss eye-of-the-dune --energy-mastery --army-expansion 3

Options:
  --units <id1,id2,...>     Comma-separated regular unit IDs (or pass as positional args)
  --boss <boss-id>          Mythic Boss ID: eye-of-the-dune | snowy-squad | essence-cultist
  --energy-mastery          Apply Blue Skill Tree Energy Mastery (-1E on non-zero units, min 1E)
  --army-expansion <0-3>    Blue Skill Tree Army Expansion rank (0=2 slots .. 3=5 slots, default 3)
  --swift-slot              Highlight Slot #4 x1.5 movespeed bonus
  --json                    Print structured JSON output
  -h, --help                Show this help text

Interactive Web Companion:
  https://bylab.app/reverse-tower-defense/`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (args.unitIds.length === 0 && !args.bossId)) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }
  const result = evaluateSquad(args);
  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatReport(result));
  }
  process.exit(result.valid ? 0 : 1);
}
