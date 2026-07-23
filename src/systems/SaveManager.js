import { badges, collectibles, neighborhoods } from "../data/index.js";
import { CE, mergeSaveWithDefaults } from "../engine-bridge.js";

// ============================================================
// SaveManager — thin facade over the shared engine save service
// (CE.save, see ../engine-bridge.js). Keeps the ORIGINAL public API
// EXACTLY (load/mergeWithDefaults/persist/getSnapshot/getSettings/
// updateSettings/startShift/getUnlockedNeighborhoods/
// getLastSavedLabel/applyShiftResults/unlockCollectibles/
// unlockBadges/unlockNextNeighborhood/countOwnedCollectiblesByCategory/
// getBadgeStatus), so every scene that imports SaveManager is
// completely unchanged by this commit.
//
// `this.data` is now a GETTER over CE.save.get() — the engine's own
// "live, mutable state object" (engine/core/save.js's own wording).
// Every method below that mutates `this.data.progress.X`/
// `this.data.stats.X` in place and then calls `this.persist()` keeps
// working byte-for-byte unchanged, because it's mutating the SAME live
// object CE.save holds internally, not a local copy. What moved into
// the engine: storage probing, in-memory fallback on locked-down
// storage, debounced writes with a pagehide/visibilitychange
// auto-flush, and the mystery-mailroom-save-v1 legacy-key adoption
// (engine-bridge.js's saveMigrate — see that file for the deep-merge
// rationale and the deliberately-NOT-enabled ctx.progress note).
//
// getSettings()/updateSettings() now DERIVE from CE.settings instead of
// `this.data.settings` (see the "Mute + read-aloud -> CE.settings"
// commit): AudioManager/ReadAloudManager read/write CE.settings
// directly for their own isEnabled/setEnabled/getRate/setRate, and
// SettingsScene.js reads current values straight off
// `saveManager.getSettings()` in several places (toggle computation,
// label refresh) — kept working, unmodified, by making these two
// methods a pure translating VIEW over CE.settings rather than a
// second, independent copy of the same three fields. `settings` is no
// longer part of SAVE_DEFAULTS (engine-bridge.js) for this reason —
// CE.settings is its one and only home now.
// ============================================================

export class SaveManager {
  constructor() {
    this.lastSavedAt = Date.now();
  }

  get data() {
    return CE.save.get();
  }

  // No longer parses raw storage (CE.save already loaded — including
  // legacy-key adoption — at module-eval time, before this class is
  // ever constructed). Kept for API compatibility: returns the current
  // live state, same as every other read in this file.
  load() {
    return this.data;
  }

  mergeWithDefaults(partialSave) {
    return mergeSaveWithDefaults(partialSave);
  }

  // Debounced now (CE.save.save()), not a synchronous
  // window.localStorage.setItem — CE.save's own pagehide/
  // visibilitychange listeners still flush immediately on tab close or
  // backgrounding, so nothing is lost, it just may land a few hundred
  // ms later than before. lastSavedAt marks when persist() was called,
  // same as originally (used only for the "Saved on this device at
  // HH:MM" label — imperceptible either way at that resolution).
  persist() {
    CE.save.save();
    this.lastSavedAt = Date.now();
    return this.lastSavedAt;
  }

  getSnapshot() {
    return structuredClone(this.data);
  }

  // Translates CE.settings' flat {muted, readAloud, speechRate, ...}
  // shape back into this game's original {soundOn, readAloudOn,
  // speechRate} field names — a fresh plain object each call (unlike
  // the original, which returned a live-referenced sub-object; every
  // real caller only ever reads fields off the result, never mutates
  // it, so this is behaviorally identical and slightly safer).
  getSettings() {
    return {
      soundOn: !CE.settings.get('muted'),
      readAloudOn: !!CE.settings.get('readAloud'),
      speechRate: CE.settings.get('speechRate') ?? 1,
    };
  }

  updateSettings(patch) {
    if (patch && typeof patch === "object") {
      if ("soundOn" in patch) CE.settings.set('muted', !patch.soundOn);
      if ("readAloudOn" in patch) CE.settings.set('readAloud', patch.readAloudOn);
      if ("speechRate" in patch) CE.settings.set('speechRate', patch.speechRate);
    }

    return this.getSettings();
  }

  startShift() {
    this.data.stats.shiftsStarted += 1;
    this.persist();
  }

  getUnlockedNeighborhoods() {
    const unlocked = new Set(this.data.progress.unlockedNeighborhoodIds);
    return neighborhoods.filter((neighborhood) => unlocked.has(neighborhood.id));
  }

  getLastSavedLabel() {
    return `Saved on this device at ${new Date(this.lastSavedAt).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    })}`;
  }

  applyShiftResults(summary) {
    const stats = this.data.stats;

    stats.shiftsCompleted += 1;
    stats.totalDeliveries += summary.totalDeliveries;
    stats.totalCorrect += summary.correct;
    stats.totalIncorrect += summary.incorrect;
    stats.bestStreak = Math.max(stats.bestStreak, summary.maxStreak);
    stats.readAloudUses += summary.readAloudUses;
    stats.hintsUsed += summary.hintsUsed;
    stats.sequenceSolved += summary.archetypeCounts.sequence || 0;
    stats.causeEffectSolved += summary.archetypeCounts.cause_effect || 0;
    stats.contradictionSolved += summary.archetypeCounts.contradiction || 0;
    stats.multiClueSolved += summary.archetypeCounts.multi_clue || 0;
    stats.hardCasesSolved += summary.hardCasesSolved;
    stats.weatherCasesSolved += summary.weatherCaseSolved ? 1 : 0;

    if (summary.perfectShift) {
      stats.perfectShifts += 1;
    }

    if (summary.hintsUsed === 0) {
      stats.noHintShifts += 1;
    }

    const visited = new Set(stats.neighborhoodsVisited);
    summary.neighborhoodIds.forEach((id) => visited.add(id));
    stats.neighborhoodsVisited = [...visited];

    const newCollectibles = this.unlockCollectibles(summary);
    const newBadges = this.unlockBadges(summary, newCollectibles);
    const unlockedNeighborhood = this.unlockNextNeighborhood();

    this.data.progress.lastSummary = {
      timestamp: Date.now(),
      summary,
      newCollectibles: newCollectibles.map((collectible) => collectible.id),
      newBadges: newBadges.map((badge) => badge.id),
      unlockedNeighborhoodId: unlockedNeighborhood?.id || null,
    };

    this.persist();

    return {
      newCollectibles,
      newBadges,
      unlockedNeighborhood,
      saveLabel: this.getLastSavedLabel(),
      snapshot: this.getSnapshot(),
    };
  }

  unlockCollectibles(summary) {
    const owned = new Set(this.data.progress.ownedCollectibleIds);
    const awarded = [];
    const addCollectible = (collectible) => {
      if (!collectible || owned.has(collectible.id) || awarded.find((entry) => entry.id === collectible.id)) {
        return;
      }

      awarded.push(collectible);
    };

    const neighborhoodSticker = collectibles.find(
      (collectible) =>
        collectible.category === "sticker"
        && summary.neighborhoodIds.includes(collectible.neighborhoodId)
        && !owned.has(collectible.id),
    );

    addCollectible(neighborhoodSticker);

    const themedMail = collectibles.find((collectible) => {
      if (owned.has(collectible.id) || collectible.category !== "mail-item") {
        return false;
      }

      if (collectible.id.includes("haunted-library")) {
        return summary.archetypeCounts.contradiction > 0;
      }

      if (collectible.id.includes("moonlight-seeds") || collectible.id.includes("midnight-magazine")) {
        return summary.archetypeCounts.cause_effect > 0 || summary.neighborhoodIds.includes("fang-street");
      }

      if (collectible.id.includes("sneeze-proof-scroll-tube")) {
        return summary.archetypeCounts.multi_clue > 0 || summary.neighborhoodIds.includes("tentacle-terrace");
      }

      if (collectible.id.includes("light-bulb-postcard") || collectible.id.includes("candle-seed-packet")) {
        return summary.hardCasesSolved > 0 || summary.neighborhoodIds.includes("lantern-lane");
      }

      if (collectible.id.includes("tentacle-socks")) {
        return summary.neighborhoodIds.includes("tentacle-terrace");
      }

      if (collectible.id.includes("bat-birthday-card")) {
        return summary.neighborhoodIds.includes("fang-street");
      }

      if (collectible.id.includes("slime-safe-umbrella") || collectible.id.includes("crisp-cracker-coupon")) {
        return summary.neighborhoodIds.includes("goo-gulch");
      }

      return true;
    });

    addCollectible(themedMail);

    const bonusReward = collectibles.find((collectible) => {
      if (owned.has(collectible.id) || awarded.find((entry) => entry.id === collectible.id)) {
        return false;
      }

      if (collectible.category === "stamp") {
        if (collectible.id === "stamp-piepriority") {
          return summary.hintsUsed === 0;
        }

        if (collectible.id === "stamp-moonmail") {
          return summary.perfectShift;
        }

        return summary.correct >= Math.max(5, summary.totalDeliveries - 1);
      }

      if (collectible.category === "vehicle") {
        if (collectible.id === "vehicle-puddle-boat") {
          return summary.weatherCaseSolved;
        }

        if (collectible.id === "vehicle-sky-scooter") {
          return summary.archetypeCounts.sequence > 0;
        }

        return summary.maxStreak >= 5 || summary.perfectShift;
      }

      return collectible.rarity === "rare" && summary.hardCasesSolved > 0;
    });

    addCollectible(bonusReward);

    this.data.progress.ownedCollectibleIds.push(...awarded.map((collectible) => collectible.id));
    return awarded;
  }

  unlockBadges(summary, newCollectibles) {
    const unlockedIds = new Set(this.data.progress.unlockedBadgeIds);
    const earned = [];
    const stickerCount = this.countOwnedCollectiblesByCategory("sticker");

    badges.forEach((badge) => {
      if (unlockedIds.has(badge.id)) {
        return;
      }

      const { criteria } = badge;
      let achieved = false;

      if (criteria.perfectShift) {
        achieved = summary.perfectShift;
      } else if (criteria.streak) {
        achieved = summary.maxStreak >= criteria.streak;
      } else if (criteria.templateArchetype) {
        achieved = (summary.perfectArchetypes[criteria.templateArchetype] || 0) > 0;
      } else if (criteria.maxReadAloudUses !== undefined) {
        achieved = summary.readAloudUses <= criteria.maxReadAloudUses && summary.hintsUsed === 0;
      } else if (criteria.collectedRarity) {
        achieved = newCollectibles.some((collectible) => collectible.rarity === criteria.collectedRarity);
      } else if (criteria.neighborhoodsVisited) {
        achieved = this.data.stats.neighborhoodsVisited.length >= criteria.neighborhoodsVisited;
      } else if (criteria.collectibleCategory) {
        achieved = this.countOwnedCollectiblesByCategory(criteria.collectibleCategory) >= criteria.count;
      } else if (criteria.recoveredAfterMistake) {
        achieved = summary.recoveredAfterMistake;
      } else if (criteria.weatherCaseSolved) {
        achieved = summary.weatherCaseSolved;
      } else if (criteria.stickerBookPagesUnlocked) {
        achieved = Math.ceil(stickerCount / 6) >= criteria.stickerBookPagesUnlocked;
      }

      if (achieved) {
        unlockedIds.add(badge.id);
        earned.push(badge);
      }
    });

    this.data.progress.unlockedBadgeIds = [...unlockedIds];
    return earned;
  }

  unlockNextNeighborhood() {
    const unlockedIds = new Set(this.data.progress.unlockedNeighborhoodIds);
    const nextNeighborhood = neighborhoods
      .slice()
      .sort((left, right) => left.unlockOrder - right.unlockOrder)
      .find((neighborhood) => !unlockedIds.has(neighborhood.id));

    if (!nextNeighborhood) {
      return null;
    }

    if (this.data.stats.shiftsCompleted >= unlockedIds.size) {
      this.data.progress.unlockedNeighborhoodIds.push(nextNeighborhood.id);
      return nextNeighborhood;
    }

    return null;
  }

  countOwnedCollectiblesByCategory(category) {
    const owned = new Set(this.data.progress.ownedCollectibleIds);
    return collectibles.filter(
      (collectible) => collectible.category === category && owned.has(collectible.id),
    ).length;
  }

  getBadgeStatus(badge) {
    const unlocked = this.data.progress.unlockedBadgeIds.includes(badge.id);
    let progress = "Locked";

    if (unlocked) {
      progress = "Unlocked";
    } else if (badge.criteria.streak) {
      progress = `${Math.min(this.data.stats.bestStreak, badge.criteria.streak)}/${badge.criteria.streak} streak`;
    } else if (badge.criteria.neighborhoodsVisited) {
      progress = `${this.data.stats.neighborhoodsVisited.length}/${badge.criteria.neighborhoodsVisited} neighborhoods`;
    } else if (badge.criteria.collectibleCategory) {
      progress = `${this.countOwnedCollectiblesByCategory(badge.criteria.collectibleCategory)}/${badge.criteria.count} collected`;
    } else if (badge.criteria.stickerBookPagesUnlocked) {
      progress = `${Math.ceil(this.countOwnedCollectiblesByCategory("sticker") / 6)}/${badge.criteria.stickerBookPagesUnlocked} pages`;
    }

    return { unlocked, progress };
  }
}
