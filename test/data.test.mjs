import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  UNITS,
  MUSIC_NOTES,
  BADGES,
  UPDATES,
  CODES_STATUS,
  PATCH_NOTES,
  WORLD4_TEASER,
  getEffectiveEnergy,
  evaluateSquad,
} from '../scripts/squad-planner.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseCsvRows(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"' && csvText[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

test('units dataset contains all 26 verified units with required schema fields', () => {
  assert.equal(UNITS.length, 26);

  const requiredFields = [
    'id',
    'name',
    'world',
    'rarity',
    'isBoss',
    'isCrafted',
    'maxLevel',
    'energyCost',
    'unlockMethod',
    'role',
    'campaignTier',
    'endlessTier',
    'verifiedStatsSummary',
  ];

  const ids = new Set();
  for (const unit of UNITS) {
    for (const key of requiredFields) {
      assert.ok(Object.prototype.hasOwnProperty.call(unit, key), `Unit ${unit.id} missing ${key}`);
    }
    ids.add(unit.id);
    if (unit.isCrafted) {
      assert.equal(unit.maxLevel, 1, `Crafted unit ${unit.id} should be Max Level 1`);
    } else {
      assert.equal(unit.maxLevel, 10, `Crate unit ${unit.id} should be Max Level 10`);
    }
  }

  assert.equal(ids.size, 26);
  assert.equal(UNITS.filter((u) => u.isBoss).length, 3);
  assert.equal(UNITS.filter((u) => u.isCrafted).length, 8);

  const littleSun = UNITS.find((u) => u.id === 'little-sun');
  assert.equal(littleSun.campaignTier, 'S');
  assert.equal(littleSun.endlessTier, 'S');
  assert.equal(littleSun.energyCost, 0);

  const pharaoh = UNITS.find((u) => u.id === 'pharaohs-curse');
  const mummy = UNITS.find((u) => u.id === 'mummy');
  assert.equal(pharaoh.energyCost, 2);
  assert.equal(mummy.energyCost, 0);
});

test('music-notes dataset contains all 10 Lobby Music Notes with timestamps', () => {
  assert.equal(MUSIC_NOTES.length, 10);
  const colors = MUSIC_NOTES.map((n) => n.color);
  assert.deepEqual(colors, [
    'White',
    'Black',
    'Purple',
    'Red',
    'Orange',
    'Green',
    'Blue',
    'Pink',
    'Yellow',
    'Cyan',
  ]);
  for (const note of MUSIC_NOTES) {
    assert.ok(note.area && note.exactLocation && note.difficulty);
    assert.ok(Array.isArray(note.youtubeTimestamps) && note.youtubeTimestamps.length >= 2);
  }
});

test('badges dataset contains all 17 official Roblox badges with Dec 17, 2026 stats', () => {
  assert.equal(BADGES.length, 17);
  const wildheart = BADGES.find((b) => b.name === 'Wildheart');
  const maestro = BADGES.find((b) => b.name === 'Maestro');
  const coldBlooded = BADGES.find((b) => b.name === 'Cold Blooded');

  assert.equal(wildheart.awardedCount, 89634);
  assert.equal(wildheart.winRateLabel, '11.1%');
  assert.equal(maestro.awardedCount, 10049);
  assert.equal(maestro.winRateLabel, '1.1%');
  assert.equal(coldBlooded.awardedCount, 5);
  assert.equal(coldBlooded.winRateLabel, '0.0%');
});

test('CSV exports match exact row counts (26 units, 10 notes, 17 badges, 8 patch notes)', () => {
  const unitRows = parseCsvRows(fs.readFileSync(path.join(ROOT, 'data/units.csv'), 'utf8'));
  const noteRows = parseCsvRows(fs.readFileSync(path.join(ROOT, 'data/music-notes.csv'), 'utf8'));
  const badgeRows = parseCsvRows(fs.readFileSync(path.join(ROOT, 'data/badges.csv'), 'utf8'));
  const patchRows = parseCsvRows(fs.readFileSync(path.join(ROOT, 'data/patch-notes.csv'), 'utf8'));

  assert.equal(unitRows.length - 1, 26);
  assert.equal(noteRows.length - 1, 10);
  assert.equal(badgeRows.length - 1, 17);
  assert.equal(patchRows.length - 1, 8);

  assert.deepEqual(unitRows[0], [
    'id',
    'name',
    'world',
    'rarity',
    'isBoss',
    'isCrafted',
    'maxLevel',
    'energyCost',
    'unlockMethod',
    'role',
    'campaignTier',
    'endlessTier',
    'verifiedStatsSummary',
  ]);

  const littleSunRow = unitRows.find((r) => r[0] === 'little-sun');
  assert.ok(littleSunRow, 'little-sun row missing from data/units.csv');
  assert.equal(littleSunRow[10], 'S');
  assert.equal(littleSunRow[11], 'S');

  assert.deepEqual(patchRows[0], ['date', 'channel', 'author', 'category', 'subject', 'change']);
});

test('updates dataset captures Dec 17 official Void Squad Discord FAQ, patches, and World 4 teaser', () => {
  assert.equal(UPDATES.snapshotDate, '2026-12-17');
  assert.equal(CODES_STATUS.hasCodeSystem, false);
  assert.equal(CODES_STATUS.officialFaqA, 'There will be no codes in Reverse TD');
  assert.match(CODES_STATUS.officialSource, /Tiago \[VOID\]/);
  assert.match(CODES_STATUS.wrongGameWarning, /Reversed Tower Defense/);

  assert.equal(PATCH_NOTES.length, 3);
  assert.deepEqual(
    PATCH_NOTES.map((p) => p.date),
    ['2026-12-17', '2026-12-14', '2026-12-09']
  );

  const allChangesText = PATCH_NOTES.flatMap((p) => p.changes).join('\n');
  assert.match(allChangesText, /Tornado/i);
  assert.match(allChangesText, /Desert Core.*3/i);
  assert.match(allChangesText, /Rebound.*Main Base/i);
  assert.match(allChangesText, /Auto-rejoin/i);
  assert.match(allChangesText, /Divine Cross.*5 -> 3/i);
  assert.match(allChangesText, /10% to 20%/i);
  assert.match(allChangesText, /Echo.*5.*10/i);
  assert.match(allChangesText, /20 -> 50/i);
  assert.match(allChangesText, /In a Hurry/i);

  assert.equal(WORLD4_TEASER.name, 'Undead Fields');
  assert.equal(WORLD4_TEASER.tagline, 'Not everyone rests in peace');
  assert.equal(WORLD4_TEASER.announcedDate, '2026-12-14');
});

test('getEffectiveEnergy applies Energy Mastery (-1E, min 1E, 0E stays 0E, Boss stays null)', () => {
  const aegis = UNITS.find((u) => u.id === 'aegis-of-frost');
  const archer = UNITS.find((u) => u.id === 'archer');
  const littleSun = UNITS.find((u) => u.id === 'little-sun');
  const dune = UNITS.find((u) => u.id === 'eye-of-the-dune');

  assert.equal(getEffectiveEnergy(aegis, false), 5);
  assert.equal(getEffectiveEnergy(aegis, true), 4);
  assert.equal(getEffectiveEnergy(archer, true), 1);
  assert.equal(getEffectiveEnergy(littleSun, true), 0);
  assert.equal(getEffectiveEnergy(dune, true), null);
});

test('evaluateSquad validates endgame 5+1 Shiverpeak squad with Energy Mastery', () => {
  const res = evaluateSquad({
    unitIds: ['winters-edge', 'bass-booster', 'urn-keeper', 'aegis-of-frost', 'little-sun'],
    bossId: 'eye-of-the-dune',
    energyMastery: true,
    armyExpansion: 3,
    swiftSlot: true,
  });

  assert.equal(res.valid, true);
  assert.equal(res.slotsUsed, 5);
  assert.equal(res.coverage.mythicBossSlot, true);
  assert.equal(res.coverage.shiverpeakAntiFreeze, true);
  assert.equal(res.energyCurve.totalBaseEnergy, 15);
  assert.equal(res.energyCurve.totalEffectiveEnergy, 11);
  assert.equal(res.energyCurve.energySaved, 4);
  assert.equal(res.energyCurve.zeroCostCount, 1);
  assert.equal(res.ratings.avgCampaignScore, 5);
  assert.equal(res.ratings.avgEndlessScore, 5);
  assert.match(res.shareUrl, /^https:\/\/bylab\.app\/reverse-tower-defense\/#/);
});

test('evaluateSquad flags slot overflow, missing anti-freeze, and invalid boss placement', () => {
  const overflow = evaluateSquad({
    unitIds: ['rocky', 'knight', 'archer'],
    armyExpansion: 0,
  });
  assert.equal(overflow.valid, false);
  assert.ok(overflow.errors.some((e) => e.includes('2-slot limit')));
  assert.equal(overflow.coverage.shiverpeakAntiFreeze, false);
  assert.equal(overflow.coverage.mythicBossSlot, false);

  const wrongBoss = evaluateSquad({
    unitIds: ['eye-of-the-dune'],
    bossId: 'rocky',
    armyExpansion: 3,
  });
  assert.equal(wrongBoss.valid, false);
  assert.equal(wrongBoss.errors.length, 2);
});

test('CLI squad-planner.mjs runs cleanly in text and JSON modes', () => {
  const textOut = execFileSync(
    process.execPath,
    [
      path.join(ROOT, 'scripts/squad-planner.mjs'),
      '--units',
      'winters-edge,bass-booster,urn-keeper,aegis-of-frost,little-sun',
      '--boss',
      'eye-of-the-dune',
      '--energy-mastery',
      '--army-expansion',
      '3',
    ],
    { encoding: 'utf8' }
  );
  assert.match(textOut, /Status: VALID/);
  assert.match(textOut, /Shiverpeak Anti-Freeze:\s+PASS \(Little Sun\)/);
  assert.match(textOut, /Total Effective Energy:\s+11E \(Base 15E, Saved 4E\)/);

  const jsonOut = execFileSync(
    process.execPath,
    [
      path.join(ROOT, 'scripts/squad-planner.mjs'),
      '--units',
      'boulder,mummy,sun-priest,monolith',
      '--boss',
      'essence-cultist',
      '--army-expansion',
      '2',
      '--json',
    ],
    { encoding: 'utf8' }
  );
  const parsed = JSON.parse(jsonOut);
  assert.equal(parsed.valid, true);
  assert.equal(parsed.config.maxRegularSlots, 4);
  assert.equal(parsed.coverage.shiverpeakAntiFreeze, false);
  assert.equal(parsed.energyCurve.totalEffectiveEnergy, 9);
});

test('repository documentation and datasets contain zero em-dashes (U+2014) and zero unverified claims', () => {
  const files = [
    'README.md',
    'package.json',
    'data/units.json',
    'data/units.csv',
    'data/music-notes.json',
    'data/music-notes.csv',
    'data/badges.json',
    'data/badges.csv',
    'data/updates.json',
    'data/patch-notes.csv',
    'scripts/squad-planner.mjs',
    'test/data.test.mjs',
  ];
  const forbiddenClaims = [
    /proc rate/i,
    /jumps straight to final rarity/i,
    /chains? (?:damage )?(?:between|across) towers/i,
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(content.includes('\u2014'), false, `Found em-dash (U+2014) in ${rel}`);
    if (rel !== 'test/data.test.mjs') {
      for (const pattern of forbiddenClaims) {
        assert.equal(pattern.test(content), false, `Found unverified claim ${pattern} in ${rel}`);
      }
    }
  }
});
