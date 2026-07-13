class ScoreManager {
  static getWordScore(word) {
    const len = word.length;
    if (len <= 3) return 1;
    if (len === 4) return 3;
    if (len === 5) return 5;
    if (len === 6) return 8;
    return 12;
  }

  static applyDoubleLockBonus(baseScore) {
    return Math.floor(baseScore * 1.5);
  }

  static getVaultWordScore(word) {
    return ScoreManager.getWordScore(word) * 3;
  }

  static getTier(score, vaultWordFound) {
    if (vaultWordFound) return 5;
    if (score >= 100) return 4;
    if (score >= 60) return 3;
    if (score >= 30) return 2;
    if (score >= 1) return 1;
    return 0;
  }

  static getTierName(tier) {
    const names = ['Rookie', 'Apprentice', 'Safecracker', 'Vault Hunter', 'Master Thief', 'Vault Cracker'];
    return names[tier] || names[0];
  }

  static getTierBadgeKey(tier) {
    const keys = ['badge_key', 'badge_key', 'badge_lock', 'badge_trophy', 'badge_diamond', 'badge_fox'];
    return keys[tier] || keys[0];
  }

  static getPointsToNextTier(score) {
    const thresholds = [1, 30, 60, 100];
    const next = thresholds.find((threshold) => threshold > score);
    return next ? next - score : null;
  }

  static getNextTierThreshold(score) {
    const thresholds = [1, 30, 60, 100];
    return thresholds.find((threshold) => threshold > score) || null;
  }
}
