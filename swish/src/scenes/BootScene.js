class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        this.cameras.main.setBackgroundColor(HEX.DARK);
        const barBack = this.add.rectangle(512, 408, 520, 28, 0x000000, 0.45).setStrokeStyle(3, COLORS.CREAM);
        const barFill = this.add.rectangle(262, 408, 0, 20, COLORS.GOLD).setOrigin(0, 0.5);
        this.add.text(512, 320, 'SWISH!', {
            fontFamily: FONT_DISPLAY,
            fontSize: '56px',
            color: HEX.GOLD
        }).setOrigin(0.5);
        this.add.text(512, 365, 'Warming up the court...', {
            fontFamily: FONT_BODY,
            fontSize: '22px',
            fontStyle: '800',
            color: HEX.WHITE
        }).setOrigin(0.5);

        this.load.on('progress', (value) => {
            barFill.width = 500 * value;
        });

        this.load.once('complete', () => {
            barFill.width = 500;
        });
    }

    create() {
        this.createGeneratedTextures();

        const fontPromise = document.fonts && document.fonts.load
            ? Promise.all([
                document.fonts.load('700 24px "Bungee"'),
                document.fonts.load('400 18px "Nunito"')
            ])
            : Promise.resolve();

        let started = false;
        const startTitle = () => {
            if (!started) {
                started = true;
                this.scene.start('TitleScene');
            }
        };

        fontPromise.then(startTitle).catch(() => {
            this.time.delayedCall(3000, startTitle);
        });
    }

    createGeneratedTextures() {
        const gfx = this.make.graphics({ add: false });
        this.createCourtBackground(gfx, 'bg_court', COLORS.COURT, COLORS.CREAM, 0x233B80);
        this.createTitleBackground(gfx);
        this.createLockerBackground(gfx);
        this.createCourtBackground(gfx, 'court_neon', 0x11151F, 0x47E8FF, 0xA536FF, true);
        this.createBlacktopBackground(gfx);
        this.createSpaceBackground(gfx);
        this.createPlayerTexture(gfx, 'player_idle', COLORS.BLUE, 0xFFFFFF, false);
        this.createPlayerTexture(gfx, 'player_shoot', COLORS.BLUE, 0xFFFFFF, true);
        this.createPlayerTexture(gfx, 'defender_idle', COLORS.ORANGE, 0xFFFFFF, false, true);
        this.createPlayerTexture(gfx, 'defender_block', COLORS.ORANGE, 0xFFFFFF, true, true);
        this.createBasketball(gfx);
        this.createHoop(gfx);
        this.createCoin(gfx);
        this.createConfetti(gfx);
        this.createShopTextures(gfx);
        gfx.destroy();
    }

    createCourtBackground(gfx, key, floorColor, lineColor, crowdColor, neon = false) {
        gfx.clear();
        gfx.fillStyle(floorColor, 1);
        gfx.fillRect(0, 0, 1024, 768);

        for (let i = 0; i < 22; i += 1) {
            gfx.lineStyle(2, neon ? 0x222A38 : 0xB67F3D, neon ? 0.35 : 0.25);
            gfx.beginPath();
            gfx.moveTo(i * 52, 150);
            gfx.lineTo(i * 52 - 90, 768);
            gfx.strokePath();
        }

        gfx.fillStyle(crowdColor, 0.9);
        gfx.fillRect(0, 0, 1024, 150);
        for (let i = 0; i < 42; i += 1) {
            const color = i % 3 === 0 ? COLORS.BLUE : i % 3 === 1 ? COLORS.ORANGE : COLORS.CREAM;
            gfx.fillStyle(color, 0.65);
            gfx.fillCircle(20 + i * 25, 70 + (i % 4) * 18, 8 + (i % 3));
        }

        gfx.lineStyle(neon ? 5 : 4, lineColor, neon ? 0.95 : 0.8);
        gfx.strokeCircle(255, 520, 250);
        gfx.strokeCircle(250, 520, 90);
        gfx.strokeRect(0, 255, 295, 330);
        gfx.beginPath();
        gfx.moveTo(0, 600);
        gfx.lineTo(1024, 600);
        gfx.strokePath();
        gfx.fillStyle(0x000000, 0.18);
        gfx.fillRect(0, 0, 1024, 768);

        if (neon) {
            gfx.lineStyle(2, 0xFF4FD8, 0.9);
            gfx.strokeCircle(760, 460, 190);
        }

        gfx.generateTexture(key, 1024, 768);
    }

    createTitleBackground(gfx) {
        gfx.clear();
        gfx.fillGradientStyle(0x1B4DAF, 0x1B4DAF, 0x101014, 0x101014, 1);
        gfx.fillRect(0, 0, 1024, 768);
        gfx.fillStyle(COLORS.COURT, 1);
        gfx.fillRect(0, 390, 1024, 378);
        gfx.lineStyle(5, COLORS.CREAM, 0.85);
        for (let i = 0; i < 9; i += 1) {
            gfx.beginPath();
            gfx.moveTo(512, 395);
            gfx.lineTo(80 + i * 108, 768);
            gfx.strokePath();
        }
        for (let i = 0; i < 38; i += 1) {
            gfx.fillStyle(i % 2 ? COLORS.ORANGE : COLORS.BLUE, 0.7);
            gfx.fillCircle(25 + i * 27, 180 + Math.sin(i) * 22, 10);
        }
        gfx.fillStyle(0x000000, 0.22);
        gfx.fillRect(0, 0, 1024, 768);
        gfx.generateTexture('bg_title', 1024, 768);
    }

    createLockerBackground(gfx) {
        gfx.clear();
        gfx.fillStyle(0x784E2B, 1);
        gfx.fillRect(0, 0, 1024, 768);
        for (let i = 0; i < 8; i += 1) {
            const x = 36 + i * 122;
            gfx.fillStyle(0xA86D39, 1);
            gfx.fillRoundedRect(x, 80, 98, 430, 8);
            gfx.fillStyle(COLORS.BLUE, 0.95);
            gfx.fillRoundedRect(x + 12, 112, 74, 350, 6);
            gfx.lineStyle(2, COLORS.CREAM, 0.35);
            gfx.strokeRoundedRect(x + 12, 112, 74, 350, 6);
        }
        gfx.fillStyle(0x5E371E, 1);
        gfx.fillRoundedRect(110, 525, 804, 62, 8);
        gfx.fillStyle(0x000000, 0.25);
        gfx.fillRect(0, 0, 1024, 768);
        gfx.generateTexture('bg_locker', 1024, 768);
    }

    createBlacktopBackground(gfx) {
        gfx.clear();
        gfx.fillStyle(0x3A3A3D, 1);
        gfx.fillRect(0, 0, 1024, 768);
        gfx.fillStyle(0x6EB3E7, 1);
        gfx.fillRect(0, 0, 1024, 210);
        gfx.lineStyle(4, 0xFFFFFF, 0.8);
        gfx.strokeCircle(255, 530, 245);
        gfx.strokeRect(0, 260, 300, 330);
        for (let x = 0; x < 1024; x += 42) {
            gfx.lineStyle(2, 0x222222, 0.5);
            gfx.beginPath();
            gfx.moveTo(x, 210);
            gfx.lineTo(x + 80, 768);
            gfx.strokePath();
        }
        gfx.lineStyle(3, 0x222222, 0.65);
        for (let i = 0; i < 18; i += 1) {
            gfx.beginPath();
            gfx.moveTo(i * 64, 188);
            gfx.lineTo(i * 64, 350);
            gfx.strokePath();
        }
        gfx.generateTexture('court_blacktop', 1024, 768);
    }

    createSpaceBackground(gfx) {
        gfx.clear();
        gfx.fillStyle(0x050816, 1);
        gfx.fillRect(0, 0, 1024, 768);
        for (let i = 0; i < 130; i += 1) {
            gfx.fillStyle(0xFFFFFF, Phaser.Math.FloatBetween(0.25, 0.95));
            gfx.fillCircle(Phaser.Math.Between(0, 1024), Phaser.Math.Between(0, 768), Phaser.Math.Between(1, 3));
        }
        gfx.fillStyle(0x1B4DAF, 0.7);
        gfx.fillCircle(875, 150, 95);
        gfx.fillStyle(0x152B4F, 0.9);
        gfx.fillRoundedRect(40, 315, 820, 360, 12);
        gfx.lineStyle(4, 0xAEEBFF, 0.9);
        gfx.strokeCircle(275, 520, 240);
        gfx.strokeRect(40, 345, 270, 290);
        gfx.generateTexture('court_space', 1024, 768);
    }

    createPlayerTexture(gfx, key, jerseyColor, shoeColor, actionPose, facingLeft = false) {
        gfx.clear();
        gfx.fillStyle(0x6B3F2B, 1);
        gfx.fillCircle(128, 54, 34);
        gfx.fillStyle(jerseyColor, 1);
        gfx.fillRoundedRect(86, 90, 84, 112, 10);
        gfx.fillStyle(0xFFFFFF, 1);
        gfx.fillRect(103, 110, 50, 8);
        gfx.fillStyle(jerseyColor, 0.95);
        gfx.fillRoundedRect(76, 200, 38, 92, 8);
        gfx.fillRoundedRect(142, 200, 38, 92, 8);
        gfx.fillStyle(shoeColor, 1);
        gfx.fillRoundedRect(62, 288, 58, 24, 8);
        gfx.fillRoundedRect(136, 288, 58, 24, 8);
        gfx.lineStyle(12, 0x6B3F2B, 1);
        const dir = facingLeft ? -1 : 1;
        if (actionPose) {
            gfx.beginPath();
            gfx.moveTo(92, 104);
            gfx.lineTo(128 - dir * 42, 48);
            gfx.strokePath();
            gfx.beginPath();
            gfx.moveTo(164, 105);
            gfx.lineTo(128 + dir * 54, 22);
            gfx.strokePath();
        } else {
            gfx.beginPath();
            gfx.moveTo(92, 110);
            gfx.lineTo(72, 170);
            gfx.strokePath();
            gfx.beginPath();
            gfx.moveTo(164, 110);
            gfx.lineTo(188, 168);
            gfx.strokePath();
        }
        gfx.fillStyle(0x111111, 1);
        gfx.fillCircle(116 + dir * 10, 48, 4);
        gfx.fillCircle(136 + dir * 10, 48, 4);
        if (actionPose && !facingLeft) {
            gfx.fillStyle(COLORS.ORANGE, 1);
            gfx.fillCircle(192, 24, 22);
            gfx.lineStyle(3, 0x111111, 0.8);
            gfx.strokeCircle(192, 24, 22);
        }
        if (actionPose && facingLeft) {
            gfx.fillStyle(COLORS.ORANGE, 1);
            gfx.fillCircle(56, 24, 22);
            gfx.lineStyle(3, 0x111111, 0.8);
            gfx.strokeCircle(56, 24, 22);
        }
        gfx.generateTexture(key, 256, 320);
    }

    createBasketball(gfx) {
        gfx.clear();
        gfx.fillStyle(COLORS.ORANGE, 1);
        gfx.fillCircle(32, 32, 29);
        gfx.lineStyle(3, 0x111111, 0.75);
        gfx.strokeCircle(32, 32, 29);
        gfx.beginPath();
        gfx.moveTo(32, 4);
        gfx.lineTo(32, 60);
        gfx.moveTo(4, 32);
        gfx.lineTo(60, 32);
        gfx.strokePath();
        gfx.strokeCircle(13, 32, 20);
        gfx.strokeCircle(51, 32, 20);
        gfx.generateTexture('basketball', 64, 64);
    }

    createHoop(gfx) {
        gfx.clear();
        gfx.fillStyle(0xF8FAFF, 1);
        gfx.fillRoundedRect(42, 12, 150, 105, 8);
        gfx.lineStyle(6, COLORS.ORANGE, 1);
        gfx.strokeRect(86, 44, 62, 42);
        gfx.lineStyle(9, COLORS.ORANGE, 1);
        gfx.strokeEllipse(128, 132, 96, 24);
        gfx.lineStyle(3, COLORS.WHITE, 0.9);
        for (let i = 0; i < 7; i += 1) {
            gfx.beginPath();
            gfx.moveTo(86 + i * 14, 140);
            gfx.lineTo(102 + i * 8, 230);
            gfx.strokePath();
        }
        gfx.lineStyle(3, COLORS.CREAM, 0.9);
        gfx.strokeRoundedRect(92, 140, 72, 92, 18);
        gfx.generateTexture('hoop', 256, 256);
    }

    createCoin(gfx) {
        gfx.clear();
        gfx.fillStyle(0xB88700, 1);
        gfx.fillCircle(32, 32, 31);
        gfx.fillStyle(COLORS.GOLD, 1);
        gfx.fillCircle(30, 29, 27);
        gfx.lineStyle(4, 0x8F6800, 0.8);
        gfx.strokeCircle(30, 29, 22);
        gfx.generateTexture('coin', 64, 64);
    }

    createConfetti(gfx) {
        gfx.clear();
        gfx.fillStyle(COLORS.WHITE, 1);
        gfx.fillRect(0, 0, 8, 8);
        gfx.generateTexture('confetti_particle', 8, 8);
    }

    createShopTextures(gfx) {
        const makeThumb = (key, color, w, h, labelShape) => {
            gfx.clear();
            gfx.fillStyle(0xFFFFFF, 1);
            gfx.fillRoundedRect(0, 0, w, h, 10);
            gfx.fillStyle(color, 1);
            if (labelShape === 'shoe') {
                gfx.fillRoundedRect(16, 28, w - 32, 30, 12);
                gfx.fillRoundedRect(58, 10, 34, 28, 8);
            } else {
                gfx.fillRoundedRect(30, 24, w - 60, h - 44, 10);
                gfx.fillRect(18, 34, 24, 44);
                gfx.fillRect(w - 42, 34, 24, 44);
            }
            gfx.generateTexture(key, w, h);
        };

        SHOP_CATEGORIES.Jerseys.items.forEach((item) => makeThumb(item.assetKey, item.tint || COLORS.BLUE, 128, 160, 'jersey'));
        SHOP_CATEGORIES.Shoes.items.forEach((item) => makeThumb(item.assetKey, item.tint || COLORS.WHITE, 128, 80, 'shoe'));
    }
}
