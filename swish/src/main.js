const config = {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 800 },
            debug: false
        }
    },
    scene: [
        BootScene,
        TitleScene,
        DifficultySelectScene,
        GameScene,
        HalftimeScene,
        ResultScene,
        ShopScene
    ],
    input: {
        activePointers: 1
    },
    audio: {
        disableWebAudio: false
    }
};

const game = new Phaser.Game(config);
