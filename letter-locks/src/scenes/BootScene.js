class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.createPlaceholderTextures();

    const label = this.add.text(512, 330, 'Loading...', {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '44px',
      color: '#F0F4F8',
    }).setOrigin(0.5);

    const barBack = this.add.rectangle(512, 390, 420, 22, 0x1E3A5F).setStrokeStyle(2, 0xF0F4F8);
    const barFill = this.add.rectangle(304, 390, 0, 16, 0xF59E0B).setOrigin(0, 0.5);

    this.load.on('progress', (value) => {
      barFill.width = 412 * value;
    });

    this.load.on('complete', () => {
      barFill.width = 412;
      label.setText('Vault ready!');
    });

    this.load.json('wordlist', 'assets/data/wordlist.json');
    this.load.json('puzzles', 'assets/data/daily_puzzles.json');
  }

  create() {
    this.scene.start('TitleScene');
  }

  createPlaceholderTextures() {
    this.makeMascotTexture('rex_standing', 0xD97706, false);
    this.makeMascotTexture('rex_celebrate', 0xF59E0B, true);
    this.makeVaultDoorTexture();
    this.makePadlockTexture();
    this.makeBadgeTexture('badge_key', 0xF59E0B, 'K');
    this.makeBadgeTexture('badge_lock', 0xF59E0B, 'L');
    this.makeBadgeTexture('badge_trophy', 0xFBBF24, 'T');
    this.makeBadgeTexture('badge_diamond', 0x93C5FD, 'D');
    this.makeBadgeTexture('badge_fox', 0xF97316, 'F');
    this.makeTitleBackgroundTexture();
  }

  makeMascotTexture(key, color, celebrating) {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xFFFFFF, 0);
    g.fillRect(0, 0, 300, 400);
    g.fillStyle(color);
    g.fillEllipse(150, 180, 138, 150);
    g.fillTriangle(85, 115, 115, 45, 140, 130);
    g.fillTriangle(160, 130, 190, 45, 220, 115);
    g.fillStyle(0x111827);
    g.fillRoundedRect(90, 70, 120, 46, 16);
    g.fillStyle(0xF0F4F8);
    g.fillCircle(125, 165, 18);
    g.fillCircle(175, 165, 18);
    g.fillStyle(0x111827);
    g.fillCircle(128, 167, 7);
    g.fillCircle(178, 167, 7);
    g.lineStyle(5, 0xF59E0B);
    g.strokeCircle(176, 165, 26);
    g.fillStyle(0xF59E0B);
    g.fillRoundedRect(205, celebrating ? 70 : 230, 26, 130, 10);
    g.fillCircle(218, celebrating ? 70 : 230, 28);
    g.fillStyle(0xFFFFFF);
    g.fillEllipse(150, 230, 72, 54);
    g.fillStyle(0x111827);
    g.fillRoundedRect(112, 210, 76, 14, 7);
    if (celebrating) {
      g.lineStyle(14, 0xF0F4F8);
      g.lineBetween(105, 220, 55, 95);
      g.lineBetween(195, 220, 245, 95);
    } else {
      g.lineStyle(14, 0xF0F4F8);
      g.lineBetween(100, 240, 55, 300);
      g.lineBetween(200, 240, 245, 300);
    }
    g.generateTexture(key, 300, 400);
    g.destroy();
  }

  makeVaultDoorTexture() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xFFFFFF, 0);
    g.fillRect(0, 0, 512, 512);
    g.fillStyle(0x64748B);
    g.fillCircle(256, 256, 220);
    g.lineStyle(18, 0xF59E0B);
    g.strokeCircle(256, 256, 180);
    g.lineStyle(14, 0x1E293B);
    g.strokeCircle(256, 256, 220);
    g.lineStyle(20, 0xF59E0B);
    g.lineBetween(256, 132, 256, 380);
    g.lineBetween(132, 256, 380, 256);
    g.lineBetween(170, 170, 342, 342);
    g.lineBetween(342, 170, 170, 342);
    g.fillStyle(0xF59E0B);
    g.fillCircle(256, 256, 52);
    g.fillStyle(0x0D1B2A);
    g.fillRoundedRect(244, 246, 24, 62, 12);
    g.generateTexture('vault_door', 512, 512);
    g.destroy();
  }

  makePadlockTexture() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xFFFFFF, 0);
    g.fillRect(0, 0, 128, 128);
    g.lineStyle(12, 0x111827);
    g.strokeRoundedRect(34, 18, 60, 58, 30);
    g.fillStyle(0xF59E0B);
    g.fillRoundedRect(24, 58, 80, 58, 12);
    g.lineStyle(5, 0x111827);
    g.strokeRoundedRect(24, 58, 80, 58, 12);
    g.fillStyle(0xFFFFFF, 0.75);
    g.fillRoundedRect(38, 70, 28, 8, 4);
    g.generateTexture('padlock', 128, 128);
    g.destroy();
  }

  makeBadgeTexture(key, color, letter) {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xFFFFFF, 0);
    g.fillRect(0, 0, 128, 128);
    g.fillStyle(color);
    g.fillCircle(64, 64, 54);
    g.lineStyle(8, 0x111827);
    g.strokeCircle(64, 64, 54);
    g.fillStyle(0xFFFFFF, 0.9);
    g.fillCircle(45, 42, 11);
    g.generateTexture(key, 128, 128);
    g.destroy();

    const label = this.add.text(0, 0, letter, {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '64px',
      color: '#111827',
    }).setVisible(false);
    label.destroy();
  }

  makeTitleBackgroundTexture() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillGradientStyle(0x0D1B2A, 0x0D1B2A, 0x07111F, 0x07111F, 1);
    g.fillRect(0, 0, 1024, 768);
    g.lineStyle(1, 0x1E3A5F, 0.25);
    for (let x = -768; x < 1024; x += 36) {
      g.lineBetween(x, 768, x + 768, 0);
    }
    g.fillStyle(0xF59E0B, 0.22);
    for (let y = 130; y < 690; y += 70) {
      for (let x = 50; x < 960; x += 92) {
        g.fillRoundedRect(x, y, 70, 42, 6);
      }
    }
    g.fillStyle(0xF59E0B, 0.15);
    g.fillCircle(790, 330, 210);
    g.generateTexture('title_bg', 1024, 768);
    g.destroy();
  }
}
