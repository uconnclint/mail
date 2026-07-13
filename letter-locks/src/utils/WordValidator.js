class WordValidator {
  constructor(wordlistArray) {
    this.words = new Set((wordlistArray || []).map((word) => word.toUpperCase()));
  }

  validate(word, lockedLetters) {
    const w = String(word || '').toUpperCase();
    if (w.length < 3) return { valid: false, reason: 'TOO_SHORT' };

    const hasLock = lockedLetters.some((letter) => w.includes(letter));
    if (!hasLock) return { valid: false, reason: 'NO_LOCK' };

    if (!this.words.has(w)) return { valid: false, reason: 'NOT_A_WORD' };

    return { valid: true, reason: 'OK' };
  }
}
