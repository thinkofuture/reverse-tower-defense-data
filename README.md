# Reverse Tower Defense Open Dataset & 5+1 Squad Planner (Dec 2026)

Verified, machine-readable dataset (`JSON` & `CSV`) and zero-dependency Node.js ESM squad planner for Roblox **[RELEASE] Reverse Tower Defense** (Place ID `97517793711454`, Universe ID `10780237328`). Snapshot verified on **Dec 17, 2026** with zero fabricated units, stats, or promo codes.

> **Interactive Web Companion (3 Pages):**
> - **26-Unit Tier List, Custom Tier Maker & 5+1 Attack Squad Builder:** [https://bylab.app/reverse-tower-defense/](https://bylab.app/reverse-tower-defense/)
> - **All 10 Lobby Music Notes Checklist & Bass Booster Guide:** [https://bylab.app/reverse-tower-defense/music-notes/](https://bylab.app/reverse-tower-defense/music-notes/)
> - **Codes Status Tracker, Free Rewards & All 17 Roblox Badges:** [https://bylab.app/reverse-tower-defense/codes/](https://bylab.app/reverse-tower-defense/codes/)

![Reverse Tower Defense Companion Preview](assets/preview.png)

## Dataset Files

| File | Records | Description |
| :--- | :---: | :--- |
| [`data/units.json`](data/units.json) / [`data/units.csv`](data/units.csv) | **26** | Complete release roster (Grassland, Sands Of Eternity, Shiverpeak, and Lobby Secret): `id`, `name`, `world`, `rarity`, `isBoss`, `isCrafted`, `maxLevel`, `energyCost`, `unlockMethod`, `role`, `campaignTier`, `endlessTier`, and `verifiedStatsSummary`. |
| [`data/music-notes.json`](data/music-notes.json) / [`data/music-notes.csv`](data/music-notes.csv) | **10** | All 10 hidden Lobby Musical Notes (`White` through `Cyan`) with exact area, directions, parkour difficulty, and timestamped YouTube video links for unlocking the `Maestro` badge and crafting `Bass Booster`. |
| [`data/badges.json`](data/badges.json) / [`data/badges.csv`](data/badges.csv) | **17** | All 17 official Roblox badges captured on Dec 17, 2026 with exact `awardedCount`, `pastDayAwardedCount`, `winRatePercentage`, category, and unlock notes. |
| [`data/updates.json`](data/updates.json) / [`data/patch-notes.csv`](data/patch-notes.csv) | **8 patch items** | Official Void Squad Discord `#faq` codes verdict (`"There will be no codes in Reverse TD"`), `#small-changes` balance & QoL patch notes (Dec 9 - Dec 17, 2026), World 4 `Undead Fields` teaser (`#sneak-peeks`), and verified `#builds` / `#images` meta notes. |

## All 26 Verified Units (Dec 17, 2026 Release Build)

Crate units upgrade up to **Level 10** (`+20%` base Damage & HP per level). All 8 Rainbow Star Crafted units cap at **Max Level 1**.

| Unit | World | Rarity | Energy | Max Lvl | Role | Campaign | Endless |
| :--- | :--- | :--- | :---: | :---: | :--- | :---: | :---: |
| **Winter's Edge** | Shiverpeak | Legendary | 4E | 10 | Melee DPS | **S** | **S** |
| **Bass Booster** | Lobby Secret | Crafted | 4E | 1 | Aura Support | **S** | **S** |
| **Eye Of The Dune** | Sands Of Eternity | Mythic | Boss (0E) | 10 | Boss / AoE Debuffer | **S** | **S** |
| **Boulder** | Sands Of Eternity | Uncommon | 2E | 10 | Fast Roller / Pusher | **S** | A |
| **Aegis Of Frost** | Shiverpeak | Epic | 5E | 10 | Super Tank / Aura Support | **S** | **S** |
| **Urn Keeper** | Sands Of Eternity | Crafted | 2E | 1 | Debuffer / Summoner | **S** | **S** |
| **Snowy Squad** | Shiverpeak | Mythic | Boss (0E) | 10 | Boss / Tank & Nuke | A | **S** |
| **Cryogen** | Shiverpeak | Rare | 3E | 10 | Ranged DPS / Slow Debuffer | A | **S** |
| **Sun Priest** | Sands Of Eternity | Legendary | 3E | 10 | Ranged DPS | A | A |
| **Monolith** | Sands Of Eternity | Epic | 4E | 10 | Heavy Tank | A | A |
| **Little Sun** | Sands Of Eternity | Crafted | 0E | 1 | Anti-Freeze Support | **S** | **S** |
| **Essence Cultist** | Grassland | Mythic | Boss (0E) | 10 | Boss / Squad Healer | A | B |
| **Pharaoh's Curse** | Sands Of Eternity | Rare | 2E | 10 | Ranged DPS | A | B |
| **Mummy** | Sands Of Eternity | Common | 0E | 10 | 0-Cost Swarm / Debuffer | A | A |
| **Frost Spike** | Shiverpeak | Uncommon | 3E | 10 | Damage Reflector / Bruiser | B | B |
| **Frost Bound** | Shiverpeak | Crafted | 5E | 1 | AoE Slow Debuffer | B | A |
| **Chilly Billy** | Shiverpeak | Crafted | 3E | 1 | Spawner | B | B |
| **Snowy** | Shiverpeak | Common | 0E | 10 | 0-Cost Burst Nuker | B | C |
| **Rock Golem** | Grassland | Legendary | 4E | 10 | Heavy Tank / Bruiser | B | C |
| **Knight** | Grassland | Epic | 2E | 10 | Fast Shielded Bruiser | B | D |
| **Rocky** | Grassland | Rare | 2E | 10 | Early Tank | B | D |
| **Solar Reactor** | Sands Of Eternity | Crafted | 6E | 1 | Energy Generator | C | A |
| **Archer** | Grassland | Uncommon | 1E | 10 | Early Ranged DPS | C | D |
| **Sproutling** | Grassland | Crafted | 4E | 1 | Shield Support | C | B |
| **Barb** | Grassland | Common | 1E | 10 | Starter Melee | D | D |
| **Spirit Of Hope** | Grassland | Crafted | 0E | 1 | 0-Cost Healer | D | D |

*Tier ratings are editorial assessments informed by Void Squad Discord `#builds` recommendations and release progression guides (e.g., **Little Sun** is rated `S` / `S` editorially alongside **Bass Booster** as a priority Craft unit for its `0E` Shiverpeak/Endless anti-freeze value).*

## Official Void Squad Discord Updates (Dec 9 - Dec 17, 2026)

Structured in [`data/updates.json`](data/updates.json) and [`data/patch-notes.csv`](data/patch-notes.csv):

- **Official Codes Verdict (`#faq`, Community Manager `Tiago [VOID]`, Dec 17, 2026):** `"There will be no codes in Reverse TD."` `[RELEASE] Reverse Tower Defense` (by `・Void Squad・`, Place ID `97517793711454`) has no code redemption UI and `0` active promo codes. Warning: viral promo codes for *"Reversed Tower Defense"* belong to a completely separate toilet-themed Roblox game and do not work here.
- **Official Balance & QoL Patch Notes (`#small-changes`, Owner `Mr Miko`):**
  - **Dec 17, 2026:** `Tornado` push slightly weakened; `Sands Of Eternity` Endless `Desert Core` max cap set to `3` (previously unlimited); `Rebound` no longer works on the Main Base.
  - **Dec 14, 2026:** Auto-rejoin added in matches (rejoins after retrying while idle; does not work in Endless runs longer than 20 minutes).
  - **Dec 9, 2026:** `Divine Cross` shields reduced `5 -> 3` per wave; `Rebound` buffed `10% -> 20%` (Main Base interaction later removed on Dec 17); Endless completion rewards now include `Echo` (max `5` per round, `10` with `x2 Echo` gamepass) and max Unit Crates cap raised `20 -> 50`; new Skill Tree upgrade `In a Hurry` (`100,000 Gold`, crates open almost instantly).
- **World 4 Teaser (`#sneak-peeks`, Owner `Mr Miko`, Dec 14, 2026):** **Undead Fields** (*"Not everyone rests in peace"*). Units, crate pool, Echo currency, and release date are TBA.
- **Verified Community Meta Notes (`#builds` & `#images`):**
  - Priority Crafts: `Bass Booster` and `Little Sun` are frequently recommended Craft units in `#builds`.
  - Desert Nightmare Pairing: `Pharaoh's Curse` (`2E`; Discord shorthand: `Pharaoh Curse`) paired with `0E Mummy` (Curse on death + body-blocking).
  - Desert Speedrun Runes (`#images`): `Crit`, `Explosive` (shorthand: `Explosion`), and `Chaining` runes appear together in Desert Nightmare speedrun setups (unverified tooltip details are intentionally omitted).
  - Early Speed Clears: `Boulder` + `Bass Booster` speed buff (`Cyan Hype`).

## 10 Lobby Music Notes & 17 Official Badges

- **Lobby Secret (`Maestro` badge, 10,049 awards / 1.1% win rate):** Collect all 10 hidden notes (`White`, `Black`, `Purple`, `Red`, `Orange`, `Green`, `Blue`, `Pink`, `Yellow`, `Cyan`) plus `25,000 Gold` to craft **Bass Booster**. Use the interactive browser checklist at [bylab.app/reverse-tower-defense/music-notes/](https://bylab.app/reverse-tower-defense/music-notes/).
- **Official Codes Verdict & Badge Rarity Snapshot (Dec 17, 2026):** Officially confirmed in `#faq` (`Tiago [VOID]`): `"There will be no codes in Reverse TD"` (beware fake codes for *"Reversed Tower Defense"*). Track verified free bonuses (such as `+20% Gold` via the `・Void Squad・` Roblox group) and all 17 badges (from `Wildheart` at `89,634` awards / `11.1%` down to `Cold Blooded` at `5` awards / `0.0%`) at [bylab.app/reverse-tower-defense/codes/](https://bylab.app/reverse-tower-defense/codes/).

## CLI Squad Planner (Node.js >= 18, Zero Dependencies)

Validate any 5+1 attack squad, apply Blue Skill Tree modifiers (`--energy-mastery` for `-1E` down to `1E` min, `--army-expansion <0-3>` for 2 to 5 regular slots, and `--swift-slot` for Slot #4 `x1.5` speed), check Mythic Boss & Shiverpeak anti-freeze coverage, and compute energy curve stats:

```bash
node scripts/squad-planner.mjs \
  --units winters-edge,bass-booster,urn-keeper,aegis-of-frost,little-sun \
  --boss eye-of-the-dune \
  --energy-mastery \
  --army-expansion 3 \
  --swift-slot
```

Programmatic ESM usage:

```js
import { evaluateSquad } from './scripts/squad-planner.mjs';

const report = evaluateSquad({
  unitIds: ['winters-edge', 'bass-booster', 'urn-keeper', 'aegis-of-frost', 'little-sun'],
  bossId: 'eye-of-the-dune',
  energyMastery: true,
  armyExpansion: 3,
  swiftSlot: true,
});

console.log(report.energyCurve);
// { totalBaseEnergy: 15, totalEffectiveEnergy: 11, energySaved: 4, avgEffectiveEnergy: 2.2, ... }
```

## Verification Tests

Run the automated test suite (`node --test`) verifying all 26 units, 10 music notes, 17 badges, CSV row counts, and CLI planner output:

```bash
npm test
```

## Disclaimer

Unofficial fan-made dataset and companion toolkit. Not affiliated with, endorsed by, or connected to Roblox Corporation or `・Void Squad・` (creators of *Reverse Tower Defense*). All game names, stats, badges, and mechanics belong to their respective owners. Licensed under MIT.
