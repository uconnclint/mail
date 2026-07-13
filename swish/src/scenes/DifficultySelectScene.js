class DifficultySelectScene extends Phaser.Scene {
    constructor() {
        super('DifficultySelectScene');
    }

    create() {
        AudioManager.ensureMuteState(this);
        this.add.image(512, 384, 'bg_title');
        AudioManager.makeMuteButton(this, 44, 42);
        SwishUI.addCoinCounter(this, 910, 42);

        this.add.text(512, 96, 'Pick Your Matchup', {
            fontFamily: FONT_DISPLAY,
            fontSize: '48px',
            color: HEX.GOLD,
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        const tiers = [
            ['rookie', 'Within 20', 238],
            ['varsity', 'Within 100', 512],
            ['allstar', 'Within 1,000', 786]
        ];

        tiers.forEach(([key, subtitle, x]) => {
            const tier = TIERS[key];
            const card = this.add.container(x, 360);
            const bg = this.add.graphics();
            bg.fillStyle(0xFFFFFF, 0.94);
            bg.fillRoundedRect(-118, -172, 236, 344, 8);
            bg.lineStyle(4, key === 'rookie' ? COLORS.GREEN : key === 'varsity' ? COLORS.BLUE : COLORS.ORANGE, 1);
            bg.strokeRoundedRect(-118, -172, 236, 344, 8);
            card.add(bg);
            card.add(this.add.text(0, -108, tier.label, {
                fontFamily: FONT_DISPLAY,
                fontSize: '28px',
                color: HEX.DARK,
                align: 'center'
            }).setOrigin(0.5));
            card.add(this.add.text(0, -56, '★'.repeat(tier.stars), {
                fontFamily: FONT_BODY,
                fontSize: '34px',
                color: HEX.GOLD
            }).setOrigin(0.5));
            card.add(this.add.text(0, 3, subtitle, {
                fontFamily: FONT_BODY,
                fontSize: '22px',
                fontStyle: '800',
                color: HEX.DARK
            }).setOrigin(0.5));
            card.add(this.add.text(0, 42, `${tier.shotClock}s clock`, {
                fontFamily: FONT_BODY,
                fontSize: '18px',
                color: '#333333'
            }).setOrigin(0.5));

            const playButton = SwishUI.button(this, x, 486, 170, 56, 'START', {
                fill: key === 'rookie' ? COLORS.GREEN : key === 'varsity' ? COLORS.BLUE : COLORS.ORANGE,
                fontSize: 21
            }, () => this.startGame(key));
            playButton.setDepth(5);
        });

        SwishUI.button(this, 110, 704, 150, 52, 'BACK', {
            fill: COLORS.WHITE,
            stroke: COLORS.BLUE,
            textColor: HEX.BLUE,
            shadow: 0xC9C9C9,
            fontSize: 20
        }, () => this.scene.start('TitleScene'));
    }

    startGame(tierKey) {
        this.registry.set('selectedTier', tierKey);
        this.registry.set('currentHalf', 1);
        this.registry.set('gameState', {
            tierKey,
            playerScore: 0,
            opponentScore: 0,
            possession: 1,
            currentHalf: 1
        });
        this.registry.set('gameStats', {
            correctAnswers: 0,
            wrongAnswers: 0,
            timeouts: 0,
            shotAttempts: 0,
            basketsMade: 0,
            swishCount: 0,
            bankCount: 0,
            blockedCount: 0,
            missedCount: 0,
            coinsEarned: 0
        });
        this.registry.set('resultCoinsAwarded', false);
        this.scene.start('GameScene');
    }
}
