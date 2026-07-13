class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    this.add.image(512, 384, 'title_bg').setDisplaySize(1024, 768);
    this.add.image(850, 395, 'vault_door').setAlpha(0.25).setDisplaySize(410, 410);

    const puzzles = this.cache.json.get('puzzles') || [];
    this.puzzleManager = new PuzzleManager(puzzles);
    const puzzle = this.puzzleManager.getTodaysPuzzle();

    this.add.text(96, 130, 'Letter Locks', {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '76px',
      color: '#F59E0B',
      stroke: '#0A1628',
      strokeThickness: 8,
    });

    this.add.text(100, 220, "Crack today's vault before the day is done!", {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '27px',
      fontStyle: '700',
      color: '#F0F4F8',
      wordWrap: { width: 470 },
    });

    this.add.text(102, 292, this.formatDate(puzzle.date), {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '24px',
      color: '#F0F4F8',
    });

    this.add.image(740, 430, 'rex_standing').setDisplaySize(270, 360);

    this.createButton(102, 400, 330, 60, "Play Today's Vault", 0x3B82F6, () => {
      this.playSfx('sfx_button_click');
      if (this.sound.context && this.sound.context.state === 'suspended') {
        this.sound.context.resume();
      }
      this.scene.start('GameScene', { puzzle });
    });

    this.createButton(102, 486, 250, 56, 'Leaderboard', 0x0A1628, () => {
      this.playSfx('sfx_button_click');
      this.scene.start('LeaderboardScene');
    }, true);
  }

  createButton(x, y, width, height, label, color, callback, outlined = false) {
    const button = this.add.container(x, y);
    const rect = this.add.rectangle(0, 0, width, height, color, outlined ? 0.55 : 1)
      .setOrigin(0, 0)
      .setStrokeStyle(outlined ? 2 : 0, 0x3B82F6);
    const text = this.add.text(width / 2, height / 2, label, {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '30px',
      color: '#F0F4F8',
    }).setOrigin(0.5);
    const zone = this.add.zone(width / 2, height / 2, width, height).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', callback);
    button.add([rect, text, zone]);
    button.setSize(width, height);
    return button;
  }

  formatDate(dateString) {
    const date = new Date(`${dateString}T12:00:00`);
    return date.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  playSfx(key) {
    if (this.cache.audio.exists(key)) {
      this.sound.play(key);
    }
  }
}
