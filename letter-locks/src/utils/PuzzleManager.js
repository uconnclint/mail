class PuzzleManager {
  constructor(puzzleData) {
    this.puzzleData = Array.isArray(puzzleData) ? puzzleData : [];
  }

  getTodaysPuzzle() {
    if (!this.puzzleData.length) {
      return {
        date: this.getTodayString(),
        letters: ['R', 'A', 'T', 'E', 'S', 'I', 'N', 'G', 'O'],
        locked: [1, 4],
        vault_word: 'ROASTING',
      };
    }

    const today = this.getTodayString();
    const exactMatch = this.puzzleData.find((puzzle) => puzzle.date === today);
    if (exactMatch) {
      return this.normalizePuzzle(exactMatch, today);
    }

    const fallback = this.puzzleData[this.getDayOfYear() % this.puzzleData.length];
    return this.normalizePuzzle(fallback, today);
  }

  isNewDay(storedDate) {
    return storedDate !== this.getTodayString();
  }

  getTodayString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getDayOfYear() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const difference = now - start;
    return Math.floor(difference / 86400000);
  }

  normalizePuzzle(puzzle, date) {
    return {
      date: puzzle.date || date,
      letters: (puzzle.letters || []).slice(0, 9).map((letter) => String(letter).toUpperCase()),
      locked: (puzzle.locked || [0, 4]).slice(0, 2),
      vault_word: String(puzzle.vault_word || '').toUpperCase(),
    };
  }
}
