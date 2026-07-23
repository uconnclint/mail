// ============================================================
// engine-bridge.js — ES module bridge between Mystery Mailroom's game
// code and clint-engine.
//
// Real ESM, no window.CE global needed: mail is already a real
// ES-module/Vite game (like netrunner, the Vite-path precedent this
// migration follows), unlike the classic-script Phaser games (e.g.
// critter-codex) that need a window bridge because their scene files
// are plain <script> globals. This file builds ONE shared `CE` service
// bundle at module-eval time and exports it as a named singleton; any
// module that needs save/settings does
// `import { CE } from '../engine-bridge.js'`.
//
// SINGLE-KEY ADOPTION (simpler than netrunner's four-key fold): the
// pre-engine src/systems/SaveManager.js kept EVERYTHING — settings,
// progress, stats — inside ONE localStorage key,
// `mystery-mailroom-save-v1`, as one nested JSON blob
// ({version, settings, progress, stats}). createSave()'s legacyKeys+
// migrate() adopts the progress/stats portion (see migrateLegacySave
// below); createSettings()'s legacyReaders adopts the settings portion
// separately (see readLegacySettings below) — core/save.js and
// core/settings.js are fully decoupled modules, each with its own
// storage probe and key, so both read the SAME raw legacy blob
// independently rather than sharing any parsed state.
//
// ctx.progress is DELIBERATELY NOT enabled (left out of the options
// below, so it stays null): Mystery Mailroom's own save blob already
// owns a `progress` subtree (unlockedNeighborhoodIds/
// ownedCollectibleIds/unlockedBadgeIds/lastSummary — see SAVE_DEFAULTS).
// Enabling `progress: {...}` here would make createProgress() claim
// that exact same save.get().progress slot for the engine's own
// XP/badge system instead (context.js's own JSDoc + CHANGELOG 0.1.2/
// 0.1.3 document this explicitly — netrunner hit this collision for
// real and had to rename its own key to `run` to route around it,
// back when ctx.progress was unconditional). Since this migration
// starts on an engine version where ctx.progress is already opt-in,
// no rename is needed here — just don't pass `progress:{...}`.
// ============================================================

import { createGameContext } from '../engine/core/context.js';
import { neighborhoods } from './data/index.js';

const LEGACY_SAVE_KEY = 'mystery-mailroom-save-v1';

function firstNeighborhoodId() {
  return neighborhoods.slice().sort((left, right) => left.unlockOrder - right.unlockOrder)[0].id;
}

// Mirrors the pre-engine SaveManager.js's defaultSaveData() shape
// exactly (duplicated here, not imported — SaveManager.js now imports
// CE FROM this file, so this file importing back from SaveManager.js
// would be circular; same reasoning as netrunner's engine-bridge.js).
//
// `settings` (soundOn/readAloudOn/speechRate) is deliberately NOT part
// of this shape: core/settings.js (CE.settings, not CE.save) is the
// one and only source of truth for those three fields — see
// readLegacySettings below and AudioManager.js/ReadAloudManager.js.
// Keeping them out of the save blob entirely (rather than leaving a
// second, unread copy sitting inert here) avoids exactly the kind of
// two-systems-sharing-one-slot landmine this engine exists to
// eliminate.
const SAVE_DEFAULTS = {
  version: 1,
  progress: {
    unlockedNeighborhoodIds: [firstNeighborhoodId()],
    ownedCollectibleIds: [],
    unlockedBadgeIds: [],
    lastSummary: null,
  },
  stats: {
    shiftsStarted: 0,
    shiftsCompleted: 0,
    totalDeliveries: 0,
    totalCorrect: 0,
    totalIncorrect: 0,
    bestStreak: 0,
    perfectShifts: 0,
    noHintShifts: 0,
    readAloudUses: 0,
    hintsUsed: 0,
    sequenceSolved: 0,
    causeEffectSolved: 0,
    contradictionSolved: 0,
    multiClueSolved: 0,
    hardCasesSolved: 0,
    neighborhoodsVisited: [],
    weatherCasesSolved: 0,
  },
};

const isPlainObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * Deep-merge a partial save blob over SAVE_DEFAULTS, one subtree at a
 * time — reimplements the exact merge the pre-engine SaveManager.js's
 * mergeWithDefaults() always did on every load. ctx.save's own
 * loadFor() (engine/core/save.js) only shallow-merges TOP-LEVEL keys,
 * so a legacy or older blob missing a newer field inside `stats` (say)
 * would otherwise lose that field's default silently. Doing the full
 * three-subtree deep merge HERE, once, means the object handed back is
 * already complete; everything SaveManager.js writes from then on is
 * the full live object anyway (see its facade), so this is the only
 * place the deep merge ever needs to run.
 * @param {*} partialSave
 * @returns {object}
 */
export function mergeSaveWithDefaults(partialSave) {
  const partial = isPlainObject(partialSave) ? partialSave : {};
  // eslint-disable-next-line no-unused-vars -- destructured only to EXCLUDE it below
  const { settings: _legacySettingsIgnored, ...partialWithoutSettings } = partial;
  return {
    ...SAVE_DEFAULTS,
    ...partialWithoutSettings,
    progress: { ...SAVE_DEFAULTS.progress, ...(isPlainObject(partial.progress) ? partial.progress : {}) },
    stats: { ...SAVE_DEFAULTS.stats, ...(isPlainObject(partial.stats) ? partial.stats : {}) },
  };
}

// migrate(data, fromKey): createSave() calls this with `data` = the
// already JSON.parsed contents of mystery-mailroom-save-v1 (the ONLY
// entry in legacySaveKeys below, so fromKey is always that same string
// here). Just the shared deep-merge helper above — the legacy blob's
// `progress`/`stats` subtrees round-trip through the SAME merge
// whether adopting a legacy key or reloading an already-migrated one.
// Any `settings` subtree on the legacy blob is deliberately dropped
// here (mergeSaveWithDefaults excludes it) — readLegacySettings below
// is what adopts it, into CE.settings, not CE.save.
function migrateLegacySave(data) {
  return mergeSaveWithDefaults(data);
}

// ---- Settings adoption -------------------------------------------
// soundOn/readAloudOn/speechRate lived INSIDE the legacy save blob's
// `settings` subtree, not a separate key — this reader parses the SAME
// mystery-mailroom-save-v1 key a second time, independently of
// migrateLegacySave above (core/settings.js and core/save.js are fully
// decoupled modules, each with its own storage probe/key), and pulls
// out just the three fields the engine's settings service owns.
//
// INVERTED ON PURPOSE (soundOn -> muted): the pre-engine game's default
// was soundOn:true (audible unless a kid explicitly muted it); the
// engine's new portfolio-wide standard (Q11) is muted:true (silent
// until a kid explicitly un-mutes). A RETURNING player's existing
// soundOn value is honored exactly as they left it — soundOn:true
// adopts as muted:false (still audible, unchanged from their prior
// experience — this is "legacy data sacred": don't silence a kid who
// was already listening), soundOn:false adopts as muted:true. Only a
// genuinely fresh player (no legacy blob at all — this reader returns
// null) falls through to the engine's muted:true default.
function readLegacySettings(storage) {
  let raw;
  try {
    raw = storage.getItem(LEGACY_SAVE_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isPlainObject(parsed) || !isPlainObject(parsed.settings)) return null;

  const legacy = parsed.settings;
  const partial = {};
  if (typeof legacy.soundOn === 'boolean') partial.muted = !legacy.soundOn;
  if (typeof legacy.readAloudOn === 'boolean') partial.readAloud = legacy.readAloudOn;
  if (typeof legacy.speechRate === 'number') partial.speechRate = legacy.speechRate;
  return partial;
}

export const CE = createGameContext({
  gameId: 'mystery-mailroom',
  saveVersion: 1,
  saveDefaults: SAVE_DEFAULTS,
  legacySaveKeys: [LEGACY_SAVE_KEY],
  saveMigrate: migrateLegacySave,
  legacySettingsReaders: [readLegacySettings],
  // `extra` seeds ONE flat game-specific settings key (speechRate) —
  // see core/settings.js: options.settings.extra becomes createSettings()'s
  // own `defaults`, spread flat alongside the four built-ins
  // (muted/quietCelebrations/reducedMotion/readAloud), NOT nested under
  // a literal `extra` key in the resulting state.
  settings: { extra: { speechRate: 1 } },
  // progress: intentionally omitted — see the file header comment.
});
