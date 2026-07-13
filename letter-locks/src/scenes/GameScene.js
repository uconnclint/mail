class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.storageKey = 'letterLocks_session';
  }

  init(data) {
    const puzzles = this.cache.json.get('puzzles') || [];
    this.puzzleManager = new PuzzleManager(puzzles);
    this.puzzle = data.puzzle || this.puzzleManager.getTodaysPuzzle();
    this.wordlist = this.cache.json.get('wordlist') || [];
    this.validator = new WordValidator(this.wordlist);
    this.currentTiles = [];
    this.tiles = [];
    this.foundWords = [];
    this.score = 0;
    this.displayScore = 0;
    this.vaultWordFound = false;
    this.submitted = false;
    this.selectedSchool = 'East';
    this.initialsInput = null;
  }

  create() {
    this.loadSession();
    this.createBackground();
    this.createHeader();
    this.createWordBar();
    this.createGrid();
    this.createControls();
    this.createFoundWordsPanel();
    this.createSubmitScoreButton();
    this.renderFoundWords();
    this.updateWordBar();
    this.updateScoreText(true);

    this.input.keyboard.on('keydown-ENTER', () => this.submitWord());
    this.events.once('shutdown', () => this.cleanupHtmlInput());
  }

  createBackground() {
    this.add.rectangle(512, 384, 1024, 768, 0x0D1B2A);
    this.add.image(900, 120, 'vault_door').setDisplaySize(270, 270).setAlpha(0.18);
    const grid = this.add.graphics();
    grid.lineStyle(1, 0x1E3A5F, 0.22);
    for (let x = -768; x < 1024; x += 36) {
      grid.lineBetween(x, 768, x + 768, 0);
    }
  }

  createHeader() {
    this.add.text(44, 32, 'Letter Locks', {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '42px',
      color: '#F59E0B',
    });

    this.scoreText = this.add.text(780, 38, 'Score: 0', {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '32px',
      color: '#F59E0B',
    });

    this.progressBack = this.add.rectangle(895, 90, 210, 12, 0x1E3A5F).setOrigin(0.5);
    this.progressFill = this.add.rectangle(790, 90, 0, 8, 0x10B981).setOrigin(0, 0.5);
    this.tierText = this.add.text(790, 104, '', {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '18px',
      color: '#F0F4F8',
    });
  }

  createWordBar() {
    this.wordBarBack = this.add.rectangle(372, 118, 560, 70, 0x0A1628, 0.92)
      .setStrokeStyle(2, 0x1E3A5F);
    this.wordText = this.add.text(372, 118, '', {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '38px',
      color: '#F0F4F8',
    }).setOrigin(0.5);
    this.messageText = this.add.text(372, 165, '', {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '18px',
      color: '#F59E0B',
      fontStyle: '800',
    }).setOrigin(0.5);
  }

  createGrid() {
    const startX = 240;
    const startY = 225;
    const size = 80;
    const gap = 12;
    const lockedSet = new Set(this.puzzle.locked);

    this.puzzle.letters.forEach((letter, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = startX + col * (size + gap);
      const y = startY + row * (size + gap);
      const isLocked = lockedSet.has(index);
      const container = this.add.container(x, y);
      const glow = this.add.rectangle(0, 0, size + 14, size + 14, 0xF59E0B, isLocked ? 0.35 : 0)
        .setOrigin(0.5);
      const face = this.add.rectangle(0, 0, size, size, isLocked ? 0xF59E0B : 0x1E3A5F)
        .setOrigin(0.5)
        .setStrokeStyle(2, 0xF0F4F8, 0.35);
      const shine = this.add.rectangle(-18, -24, 34, 5, 0xF0F4F8, 0.2).setOrigin(0.5);
      const label = this.add.text(0, 6, letter, {
        fontFamily: '"Boogaloo", sans-serif',
        fontSize: '42px',
        color: '#F0F4F8',
      }).setOrigin(0.5);

      const zone = this.add.zone(0, 0, size, size).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => this.toggleTile(index));
      container.add([glow, face, shine, label, zone]);
      if (isLocked) {
        const lock = this.add.image(24, -22, 'padlock').setDisplaySize(24, 24);
        container.add(lock);
        this.tweens.add({
          targets: glow,
          alpha: { from: 0.25, to: 0.8 },
          duration: 750,
          yoyo: true,
          repeat: -1,
        });
      }

      container.setSize(size, size);
      this.tiles.push({ index, letter, container, face, glow, isLocked, selected: false });
    });
  }

  createControls() {
    this.createButton(210, 540, 200, 56, 'Submit', 0x3B82F6, () => this.submitWord());
    this.createButton(440, 540, 160, 56, 'Clear', 0x0A1628, () => this.clearWord(), true);
  }

  createFoundWordsPanel() {
    this.add.rectangle(700, 145, 292, 520, 0x0A1628, 0.92).setOrigin(0, 0).setStrokeStyle(2, 0x1E3A5F);
    this.add.text(724, 166, 'Words Found', {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '34px',
      color: '#F0F4F8',
    });
    this.foundCountText = this.add.text(724, 207, '', {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '18px',
      color: '#F59E0B',
      fontStyle: '800',
      wordWrap: { width: 240 },
    });
    this.foundContainer = this.add.container(724, 268);
  }

  createSubmitScoreButton() {
    this.createButton(372, 650, 260, 58, 'Submit Score', 0xF59E0B, () => this.openScoreModal(), false, '#0A1628');
  }

  createButton(x, y, width, height, label, color, callback, outlined = false, textColor = '#F0F4F8') {
    const button = this.add.container(x, y);
    const rect = this.add.rectangle(0, 0, width, height, color, outlined ? 0.45 : 1)
      .setOrigin(0.5)
      .setStrokeStyle(outlined ? 2 : 0, 0x3B82F6);
    const text = this.add.text(0, 0, label, {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '28px',
      color: textColor,
    }).setOrigin(0.5);
    const zone = this.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      this.playSfx('sfx_button_click');
      callback();
    });
    button.add([rect, text, zone]);
    button.setSize(width, height);
    return button;
  }

  toggleTile(index) {
    const tile = this.tiles[index];
    tile.selected = !tile.selected;
    if (tile.selected) {
      this.currentTiles.push(tile);
    } else {
      this.currentTiles = this.currentTiles.filter((item) => item.index !== index);
    }
    this.tweens.add({
      targets: tile.container,
      scale: tile.selected ? 1.15 : 1,
      duration: 120,
      ease: Phaser.Math.Easing.Back.Out,
    });
    tile.face.setStrokeStyle(tile.selected ? 4 : 2, tile.selected ? 0xFFFFFF : 0xF0F4F8, tile.selected ? 1 : 0.35);
    this.playSfx('sfx_tile_tap');
    this.updateWordBar();
  }

  updateWordBar(message = '') {
    const word = this.getCurrentWord();
    this.wordText.setText(word || 'Tap letters to spell a word');
    this.wordText.setColor(word ? '#F0F4F8' : '#6B8BAE');
    this.messageText.setText(message);
  }

  getCurrentWord() {
    return this.currentTiles.map((tile) => tile.letter).join('');
  }

  submitWord() {
    const word = this.getCurrentWord();
    const lockedLetters = this.puzzle.locked.map((index) => this.puzzle.letters[index]);
    const result = this.validator.validate(word, lockedLetters);

    if (!result.valid) {
      this.handleInvalid(result.reason);
      return;
    }

    if (this.foundWords.some((entry) => entry.word === word)) {
      this.handleInvalid('ALREADY_FOUND');
      return;
    }

    const usesBothLocks = lockedLetters.every((letter) => word.includes(letter));
    const isVaultWord = word === this.puzzle.vault_word;
    const baseScore = ScoreManager.getWordScore(word);
    let points = baseScore;
    let message = `+${points} pts`;

    if (isVaultWord) {
      points = ScoreManager.getVaultWordScore(word);
      this.vaultWordFound = true;
      message = `VAULT CRACKED! +${points} pts`;
    } else if (usesBothLocks) {
      points = ScoreManager.applyDoubleLockBonus(baseScore);
      message = `DOUBLE LOCK! +${points} pts`;
    }

    this.foundWords.push({ word, points, usesBothLocks, isVaultWord });
    this.score += points;
    this.animateWordFound(isVaultWord, message);
    this.updateScoreText();
    this.renderFoundWords();
    this.saveSession();
    this.clearWord(false);
  }

  handleInvalid(reason) {
    const messages = {
      TOO_SHORT: 'Use 3 or more letters!',
      NO_LOCK: 'Use a locked letter!',
      NOT_A_WORD: 'Not in the vault list.',
      ALREADY_FOUND: 'Already found!',
    };
    this.updateWordBar(messages[reason] || 'Try another word!');
    this.playSfx(reason === 'ALREADY_FOUND' ? 'sfx_already_found' : 'sfx_invalid');

    this.tweens.add({
      targets: this.wordBarBack,
      x: { from: 364, to: 380 },
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.wordBarBack.setX(372),
    });

    if (reason === 'NO_LOCK') {
      this.tiles.filter((tile) => tile.isLocked).forEach((tile) => {
        this.tweens.add({
          targets: tile.container,
          x: tile.container.x + 8,
          duration: 45,
          yoyo: true,
          repeat: 3,
          onComplete: () => tile.container.setX(240 + (tile.index % 3) * 92),
        });
      });
    }
  }

  animateWordFound(isVaultWord, message) {
    this.playSfx(isVaultWord ? 'sfx_vault_crack' : 'sfx_word_found');
    this.updateWordBar(message);
    this.currentTiles.forEach((tile, idx) => {
      this.tweens.add({
        targets: tile.container,
        scale: 1.3,
        duration: 90,
        delay: idx * 30,
        yoyo: true,
        ease: Phaser.Math.Easing.Back.Out,
      });
    });

    if (isVaultWord) {
      const banner = this.add.text(512, 360, 'VAULT CRACKED!', {
        fontFamily: '"Boogaloo", sans-serif',
        fontSize: '66px',
        color: '#F59E0B',
        stroke: '#0A1628',
        strokeThickness: 8,
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({
        targets: banner,
        alpha: 1,
        y: 330,
        duration: 250,
        yoyo: true,
        hold: 700,
        onComplete: () => banner.destroy(),
      });
    }
  }

  clearWord(playClick = true) {
    if (playClick) {
      this.playSfx('sfx_button_click');
    }
    this.currentTiles.forEach((tile) => {
      tile.selected = false;
      tile.container.setScale(1);
      tile.face.setStrokeStyle(2, 0xF0F4F8, 0.35);
    });
    this.currentTiles = [];
    this.updateWordBar();
  }

  updateScoreText(skipTween = false) {
    const oldScore = this.displayScore;
    const newScore = this.score;
    if (skipTween) {
      this.displayScore = newScore;
      this.scoreText.setText(`Score: ${newScore}`);
    } else {
      this.tweens.addCounter({
        from: oldScore,
        to: newScore,
        duration: 300,
        onUpdate: (tween) => {
          this.displayScore = Math.round(tween.getValue());
          this.scoreText.setText(`Score: ${this.displayScore}`);
        },
      });
    }

    const tier = ScoreManager.getTier(this.score, this.vaultWordFound);
    const next = ScoreManager.getNextTierThreshold(this.score);
    const thresholds = [0, 1, 30, 60, 100];
    const previous = thresholds[Math.max(0, tier)] || 0;
    const fillWidth = next ? Phaser.Math.Clamp(((this.score - previous) / (next - previous)) * 210, 0, 210) : 210;
    this.progressFill.width = fillWidth;
    this.tierText.setText(next ? `${ScoreManager.getPointsToNextTier(this.score)} pts to next tier` : ScoreManager.getTierName(tier));
  }

  renderFoundWords() {
    this.foundContainer.removeAll(true);
    this.foundCountText.setText(`You found ${this.foundWords.length} words. Can you find more?`);

    if (!this.foundWords.length) {
      this.foundContainer.add(this.add.text(0, 0, 'No words yet.', {
        fontFamily: '"Nunito", sans-serif',
        fontSize: '20px',
        color: '#6B8BAE',
      }));
      return;
    }

    this.foundWords.slice(-14).reverse().forEach((entry, idx) => {
      const y = idx * 30;
      const chip = this.add.rectangle(0, y, 244, 24, entry.isVaultWord ? 0xF59E0B : 0x1E3A5F, 0.9)
        .setOrigin(0, 0)
        .setStrokeStyle(1, entry.usesBothLocks ? 0xF59E0B : 0x3B82F6, 0.75);
      const label = this.add.text(12, y + 12, `${entry.word}  +${entry.points}`, {
        fontFamily: '"Nunito", sans-serif',
        fontSize: '18px',
        color: entry.isVaultWord ? '#0A1628' : '#F0F4F8',
        fontStyle: '800',
      }).setOrigin(0, 0.5);
      this.foundContainer.add([chip, label]);
    });
  }

  openScoreModal() {
    if (this.modal) return;
    this.add.rectangle(512, 384, 1024, 768, 0x000000, 0.55).setDepth(20);
    this.modal = this.add.container(512, 820).setDepth(21);
    const panel = this.add.rectangle(0, 0, 520, 370, 0x0A1628, 0.98).setStrokeStyle(2, 0xF59E0B);
    const title = this.add.text(0, -145, `Done for today? You scored ${this.score} points!`, {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '32px',
      color: '#F59E0B',
      align: 'center',
      wordWrap: { width: 460 },
    }).setOrigin(0.5);
    const initialsLabel = this.add.text(-170, -80, 'Initials', {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '22px',
      color: '#F0F4F8',
      fontStyle: '800',
    }).setOrigin(0.5);
    const schoolLabel = this.add.text(0, 10, 'School', {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '22px',
      color: '#F0F4F8',
      fontStyle: '800',
    }).setOrigin(0.5);
    this.modal.add([panel, title, initialsLabel, schoolLabel]);

    ['East', 'South', 'West'].forEach((school, idx) => {
      const button = this.createButton(-150 + idx * 150, 58, 120, 48, school, school === this.selectedSchool ? 0x10B981 : 0x1E3A5F, () => {
        this.selectedSchool = school;
      });
      this.modal.add(button);
    });

    const postButton = this.createButton(0, 134, 250, 54, 'Post My Score', 0xF59E0B, () => this.postScore(), false, '#0A1628');
    this.modal.add(postButton);
    this.tweens.add({ targets: this.modal, y: 384, duration: 260, ease: Phaser.Math.Easing.Back.Out });
    this.time.delayedCall(120, () => this.createInitialsInput());
  }

  createInitialsInput() {
    this.cleanupHtmlInput();
    const rect = this.game.canvas.getBoundingClientRect();
    const scaleX = rect.width / this.scale.width;
    const scaleY = rect.height / this.scale.height;
    const x = rect.left + (512 - 35) * scaleX;
    const y = rect.top + (384 - 108) * scaleY;

    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 3;
    input.autocapitalize = 'characters';
    input.autocorrect = 'off';
    input.style.cssText = `
      position: absolute;
      top: ${y}px; left: ${x}px;
      width: ${120 * scaleX}px; height: ${56 * scaleY}px;
      font-size: ${32 * scaleY}px; text-align: center;
      background: #1E3A5F; color: #F0F4F8;
      border: 2px solid #F59E0B; border-radius: 8px;
      font-family: "Boogaloo", sans-serif;
      text-transform: uppercase;
      z-index: 10;
    `;
    input.addEventListener('input', () => {
      input.value = input.value.toUpperCase().replace(/[^A-Z]/g, '');
    });
    document.body.appendChild(input);
    input.focus();
    this.initialsInput = input;
  }

  async postScore() {
    const initials = (this.initialsInput?.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
    if (!initials) {
      this.updateWordBar('Enter your initials first.');
      return;
    }

    this.submitted = true;
    const payload = {
      initials,
      school: this.selectedSchool,
      score: this.score,
      word_count: this.foundWords.length,
      vault_word_found: this.vaultWordFound,
      puzzle_date: this.puzzle.date,
    };
    localStorage.setItem('letterLocks_lastSubmission', JSON.stringify(payload));
    this.saveSession();
    this.cleanupHtmlInput();
    this.scene.start('ResultScene', {
      score: this.score,
      foundWords: this.foundWords,
      tier: ScoreManager.getTier(this.score, this.vaultWordFound),
      vaultWordFound: this.vaultWordFound,
      puzzle: this.puzzle,
    });
  }

  loadSession() {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) return;
    try {
      const session = JSON.parse(raw);
      if (this.puzzleManager.isNewDay(session.puzzleDate)) {
        localStorage.removeItem(this.storageKey);
        return;
      }
      this.foundWords = Array.isArray(session.foundWords) ? session.foundWords : [];
      this.score = Number(session.score) || 0;
      this.vaultWordFound = Boolean(session.vaultWordFound);
      this.submitted = Boolean(session.submitted);
    } catch (error) {
      localStorage.removeItem(this.storageKey);
    }
  }

  saveSession() {
    localStorage.setItem(this.storageKey, JSON.stringify({
      puzzleDate: this.puzzle.date,
      foundWords: this.foundWords,
      score: this.score,
      tier: ScoreManager.getTier(this.score, this.vaultWordFound),
      vaultWordFound: this.vaultWordFound,
      submitted: this.submitted,
    }));
  }

  cleanupHtmlInput() {
    if (this.initialsInput && this.initialsInput.parentNode) {
      this.initialsInput.parentNode.removeChild(this.initialsInput);
    }
    this.initialsInput = null;
  }

  playSfx(key) {
    if (this.cache.audio.exists(key)) {
      this.sound.play(key);
    }
  }
}
