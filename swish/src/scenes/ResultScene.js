class ResultScene extends Phaser.Scene {
    constructor() {
        super('ResultScene');
    }

    create() {
        AudioManager.ensureMuteState(this);
        this.add.image(512, 384, 'bg_title');
        this.add.rectangle(512, 384, 1024, 768, 0x000000, 0.55);
        AudioManager.makeMuteButton(this, 44, 42);
        AudioManager.play(this, 'sfx_buzzer');

        const gameState = this.registry.get('gameState') || { playerScore: 0, opponentScore: 0, tierKey: 'rookie' };
        const stats = this.registry.get('gameStats') || {};
        const won = gameState.playerScore > gameState.opponentScore;
        const finalBonus = CoinManager.calculateFinalBonus(gameState, stats);
        const totalCoins = (stats.coinsEarned || 0) + finalBonus;

        if (!this.registry.get('resultCoinsAwarded')) {
            SaveManager.addCoins(totalCoins);
            SaveManager.setBestScore(gameState.tierKey, gameState.playerScore);
            SaveManager.incrementGamesPlayed();
            SaveManager.addTotalBaskets(stats.basketsMade || 0);
            this.registry.set('resultCoinsAwarded', true);
        }

        SwishUI.addCoinCounter(this, 910, 42);

        this.add.text(512, 92, won ? 'YOU WIN!' : 'FINAL BUZZER', {
            fontFamily: FONT_DISPLAY,
            fontSize: '56px',
            color: won ? HEX.GOLD : HEX.WHITE,
            stroke: '#000000',
            strokeThickness: 7
        }).setOrigin(0.5);

        this.add.text(512, 182, `${gameState.playerScore} - ${gameState.opponentScore}`, {
            fontFamily: FONT_DISPLAY,
            fontSize: '76px',
            color: HEX.WHITE,
            stroke: '#000000',
            strokeThickness: 7
        }).setOrigin(0.5);

        const attempts = (stats.correctAnswers || 0) + (stats.wrongAnswers || 0) + (stats.timeouts || 0);
        const accuracy = attempts ? Math.round(((stats.correctAnswers || 0) / attempts) * 100) : 0;
        const statLines = [
            `Math accuracy: ${accuracy}%`,
            `Baskets made: ${stats.basketsMade || 0}`,
            `Swishes: ${stats.swishCount || 0}   Banks: ${stats.bankCount || 0}`,
            `Coins earned: ${totalCoins}`
        ];

        this.add.text(512, 315, statLines.join('\n'), {
            fontFamily: FONT_BODY,
            fontSize: '27px',
            fontStyle: '800',
            color: HEX.CREAM,
            align: 'center',
            lineSpacing: 12
        }).setOrigin(0.5);

        SwishUI.button(this, 318, 570, 220, 58, 'PLAY AGAIN', {
            fill: COLORS.BLUE,
            fontSize: 21
        }, () => this.scene.start('DifficultySelectScene'));

        SwishUI.button(this, 512, 570, 150, 58, 'SHOP', {
            fill: COLORS.WHITE,
            stroke: COLORS.BLUE,
            textColor: HEX.BLUE,
            shadow: 0xC9C9C9,
            fontSize: 21
        }, () => {
            this.registry.set('previousScene', 'ResultScene');
            this.scene.start('ShopScene');
        });

        SwishUI.button(this, 704, 570, 160, 58, 'HOME', {
            fill: COLORS.ORANGE,
            shadow: 0x8F3814,
            fontSize: 21
        }, () => this.scene.start('TitleScene'));
    }
}
