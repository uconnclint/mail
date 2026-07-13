class HalftimeScene extends Phaser.Scene {
    constructor() {
        super('HalftimeScene');
    }

    create() {
        AudioManager.ensureMuteState(this);
        this.add.image(512, 384, 'bg_court');
        this.add.rectangle(512, 384, 1024, 768, 0x000000, 0.58);
        AudioManager.makeMuteButton(this, 44, 42);
        AudioManager.play(this, 'sfx_buzzer');

        const gameState = this.registry.get('gameState') || { playerScore: 0, opponentScore: 0 };
        this.add.text(512, 148, 'HALFTIME', {
            fontFamily: FONT_DISPLAY,
            fontSize: '60px',
            color: HEX.GOLD,
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5);
        this.add.text(512, 274, `${gameState.playerScore} - ${gameState.opponentScore}`, {
            fontFamily: FONT_DISPLAY,
            fontSize: '88px',
            color: HEX.WHITE,
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5);

        const countdown = this.add.text(512, 390, 'Back in 5', {
            fontFamily: FONT_BODY,
            fontSize: '34px',
            fontStyle: '800',
            color: HEX.CREAM
        }).setOrigin(0.5);

        let seconds = 5;
        this.time.addEvent({
            delay: 1000,
            repeat: 4,
            callback: () => {
                seconds -= 1;
                countdown.setText(seconds > 0 ? `Back in ${seconds}` : 'Back to action!');
                if (seconds === 0) {
                    this.resumeGame();
                }
            }
        });

        SwishUI.button(this, 512, 505, 230, 58, 'VISIT SHOP', {
            fill: COLORS.WHITE,
            stroke: COLORS.BLUE,
            textColor: HEX.BLUE,
            shadow: 0xC9C9C9,
            fontSize: 22
        }, () => {
            this.registry.set('previousScene', 'HalftimeScene');
            this.scene.start('ShopScene');
        });
    }

    resumeGame() {
        const gameState = this.registry.get('gameState') || {};
        gameState.currentHalf = 2;
        this.registry.set('currentHalf', 2);
        this.registry.set('gameState', gameState);
        this.scene.start('GameScene');
    }
}
