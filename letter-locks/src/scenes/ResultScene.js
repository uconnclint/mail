class ResultScene extends Phaser.Scene {
  constructor() {
    super('ResultScene');
  }

  init(data) {
    this.score = data.score || 0;
    this.foundWords = data.foundWords || [];
    this.tier = data.tier || 0;
    this.vaultWordFound = Boolean(data.vaultWordFound);
    this.puzzle = data.puzzle;
  }

  create() {
    this.add.rectangle(512, 384, 1024, 768, 0x0D1B2A);
    this.add.image(150, 140, 'vault_door').setAlpha(0.18).setDisplaySize(280, 280);

    const tierName = ScoreManager.getTierName(this.tier);
    this.add.image(512, 120, ScoreManager.getTierBadgeKey(this.tier)).setDisplaySize(110, 110);
    this.add.text(512, 210, tierName, {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '56px',
      color: '#F59E0B',
    }).setOrigin(0.5);
    this.add.text(512, 270, `Final Score: ${this.score}`, {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '30px',
      color: '#F0F4F8',
      fontStyle: '800',
    }).setOrigin(0.5);

    if (this.tier >= 3) {
      this.add.image(830, 300, 'rex_celebrate').setDisplaySize(210, 280);
    }

    this.add.rectangle(512, 450, 560, 230, 0x0A1628, 0.92).setStrokeStyle(2, 0x1E3A5F);
    this.add.text(250, 352, 'Your Words', {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '34px',
      color: '#F0F4F8',
    });

    const words = this.foundWords.map((entry) => `${entry.word} (+${entry.points})`).join(', ') || 'No words found yet.';
    this.add.text(250, 402, words, {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '20px',
      color: '#F0F4F8',
      wordWrap: { width: 520 },
      lineSpacing: 8,
    });

    this.createButton(385, 640, 230, 56, 'See Leaderboard', 0x3B82F6, () => this.scene.start('LeaderboardScene'));
    this.createButton(650, 640, 210, 56, 'Keep Playing', 0xF59E0B, () => {
      this.scene.start('GameScene', { puzzle: this.puzzle, resume: true });
    }, '#0A1628');
  }

  createButton(x, y, width, height, label, color, callback, textColor = '#F0F4F8') {
    const button = this.add.container(x, y);
    const rect = this.add.rectangle(0, 0, width, height, color).setOrigin(0.5);
    const text = this.add.text(0, 0, label, {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '27px',
      color: textColor,
    }).setOrigin(0.5);
    const zone = this.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', callback);
    button.add([rect, text, zone]);
    button.setSize(width, height);
    return button;
  }
}
