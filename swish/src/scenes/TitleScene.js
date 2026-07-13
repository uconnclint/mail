class TitleScene extends Phaser.Scene {
    constructor() {
        super('TitleScene');
    }

    create() {
        AudioManager.ensureMuteState(this);
        this.input.once('pointerdown', () => AudioManager.unlock(this));

        this.add.image(512, 384, 'bg_title');
        this.createCrowdWave();
        AudioManager.makeMuteButton(this, 44, 42);
        SwishUI.addCoinCounter(this, 910, 42);

        this.add.text(512, 160, 'SWISH!', {
            fontFamily: FONT_DISPLAY,
            fontSize: '92px',
            color: HEX.GOLD,
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5);

        this.add.text(512, 238, 'Solve the math. Time the shot. Nothing but net.', {
            fontFamily: FONT_BODY,
            fontSize: '25px',
            fontStyle: '800',
            color: HEX.WHITE,
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        SwishUI.button(this, 512, 375, 260, 68, 'PLAY', {
            fill: COLORS.BLUE,
            shadow: 0x0A2360,
            display: true,
            fontSize: 30
        }, () => this.scene.start('DifficultySelectScene'));

        SwishUI.button(this, 512, 470, 260, 62, 'SHOP', {
            fill: COLORS.WHITE,
            stroke: COLORS.BLUE,
            shadow: 0xC9C9C9,
            textColor: HEX.BLUE,
            display: true,
            fontSize: 26
        }, () => {
            this.registry.set('previousScene', 'TitleScene');
            this.scene.start('ShopScene');
        });

        this.add.text(512, 620, '1 2 3 4 = answers    SPACE = shoot', {
            fontFamily: FONT_BODY,
            fontSize: '20px',
            fontStyle: '800',
            color: HEX.CREAM,
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
    }

    createCrowdWave() {
        for (let i = 0; i < 18; i += 1) {
            const dot = this.add.circle(90 + i * 50, 98 + (i % 2) * 16, 8, i % 2 ? COLORS.ORANGE : COLORS.BLUE, 0.8);
            this.tweens.add({
                targets: dot,
                y: dot.y - 18,
                duration: 520,
                yoyo: true,
                repeat: -1,
                delay: i * 55,
                ease: 'Sine.easeInOut'
            });
        }
    }
}
