const COLORS = {
    BLUE: 0x1B4DAF,
    ORANGE: 0xFF6B2C,
    GOLD: 0xFFD700,
    RED: 0xD63031,
    WHITE: 0xFFFFFF,
    COURT: 0xC8924A,
    CREAM: 0xF5E6CA,
    DARK: 0x14151F,
    GREEN: 0x20B26B,
    BLACK: 0x000000
};

const HEX = {
    BLUE: '#1B4DAF',
    ORANGE: '#FF6B2C',
    GOLD: '#FFD700',
    RED: '#D63031',
    WHITE: '#FFFFFF',
    COURT: '#C8924A',
    CREAM: '#F5E6CA',
    DARK: '#14151F',
    GREEN: '#20B26B'
};

const TIERS = {
    rookie: {
        label: 'Rookie',
        stars: 1,
        mathRange: { min: 1, max: 20 },
        shotClock: 20,
        meterSpeed: 1500,
        sweetSpotSize: 0.30,
        defenderHopSpeed: 1400,
        defenderHopHeight: 0.40,
        coinSwish: 3,
        coinBank: 2
    },
    varsity: {
        label: 'Varsity',
        stars: 2,
        mathRange: { min: 10, max: 100 },
        shotClock: 15,
        meterSpeed: 1200,
        sweetSpotSize: 0.25,
        defenderHopSpeed: 1100,
        defenderHopHeight: 0.55,
        coinSwish: 4,
        coinBank: 3
    },
    allstar: {
        label: 'All-Star',
        stars: 3,
        mathRange: { min: 100, max: 1000 },
        shotClock: 12,
        meterSpeed: 1000,
        sweetSpotSize: 0.20,
        defenderHopSpeed: 900,
        defenderHopHeight: 0.70,
        coinSwish: 5,
        coinBank: 4
    }
};

const GAME_WIDTH = 1024;
const GAME_HEIGHT = 768;
const POSSESSIONS_PER_HALF = 10;
const HALVES = 2;
const TOTAL_POSSESSIONS = POSSESSIONS_PER_HALF * HALVES;
const OPPONENT_SCORE_PER_TURNOVER = 2;
const PLAYER_SCORE_PER_BASKET = 2;
const WIN_BONUS_COINS = 5;
const PERFECT_BONUS_COINS = 10;

const FONT_DISPLAY = '"Bungee", Impact, sans-serif';
const FONT_BODY = '"Nunito", Arial, sans-serif';

const COURT_KEYS = {
    default: 'bg_court',
    neon: 'court_neon',
    blacktop: 'court_blacktop',
    space: 'court_space'
};

const JERSEY_TINTS = {
    default: 0x1B4DAF,
    flame: 0xD63031,
    galaxy: 0x4D2FB8,
    tiger: 0xFF8B1A,
    camo: 0x527D45,
    ice: 0x8FE7FF
};

const SHOE_TINTS = {
    default: 0xFFFFFF,
    gold: 0xFFD700,
    neon: 0x39FF14,
    lightning: 0x2E7CFF,
    lava: 0xD63031
};

const STORAGE_PREFIX = 'swish_';

const SwishUI = {
    button(scene, x, y, width, height, label, options, onPress) {
        const config = Object.assign({
            fill: COLORS.BLUE,
            stroke: COLORS.WHITE,
            textColor: HEX.WHITE,
            fontSize: 24,
            shadow: 0x0A2360
        }, options || {});

        const container = scene.add.container(x, y);
        const shadow = scene.add.graphics();
        const main = scene.add.graphics();
        const text = scene.add.text(0, 0, label, {
            fontFamily: config.display ? FONT_DISPLAY : FONT_BODY,
            fontSize: `${config.fontSize}px`,
            fontStyle: '800',
            color: config.textColor,
            align: 'center',
            wordWrap: { width: width - 22 }
        }).setOrigin(0.5);

        const draw = (fillColor) => {
            shadow.clear();
            shadow.fillStyle(config.shadow, 1);
            shadow.fillRoundedRect(-width / 2, -height / 2 + 4, width, height, 8);
            main.clear();
            main.fillStyle(fillColor, 1);
            main.fillRoundedRect(-width / 2, -height / 2, width, height, 8);
            main.lineStyle(3, config.stroke, 1);
            main.strokeRoundedRect(-width / 2, -height / 2, width, height, 8);
        };

        draw(config.fill);
        container.add([shadow, main, text]);
        container.setSize(width, height + 4);
        container.setInteractive({ useHandCursor: true });
        container.shadow = shadow;
        container.main = main;
        container.label = text;
        container.redraw = draw;
        container.baseY = y;
        container.on('pointerdown', () => {
            AudioManager.play(scene, 'sfx_click');
            container.y = container.baseY + 4;
            shadow.visible = false;
        });
        container.on('pointerup', () => {
            container.y = container.baseY;
            shadow.visible = true;
            if (onPress) {
                onPress();
            }
        });
        container.on('pointerout', () => {
            container.y = container.baseY;
            shadow.visible = true;
        });
        return container;
    },

    addCoinCounter(scene, x = 902, y = 42) {
        const container = scene.add.container(x, y).setDepth(1000);
        const bg = scene.add.graphics();
        bg.fillStyle(0x000000, 0.55);
        bg.fillRoundedRect(-74, -22, 148, 44, 8);
        bg.lineStyle(2, COLORS.GOLD, 1);
        bg.strokeRoundedRect(-74, -22, 148, 44, 8);
        const coin = scene.add.image(-48, 0, 'coin').setDisplaySize(28, 28);
        const text = scene.add.text(-25, 0, String(SaveManager.getCoins()), {
            fontFamily: FONT_DISPLAY,
            fontSize: '22px',
            color: HEX.GOLD
        }).setOrigin(0, 0.5);
        container.add([bg, coin, text]);
        container.valueText = text;
        container.refresh = () => text.setText(String(SaveManager.getCoins()));
        container.pulse = () => {
            container.refresh();
            scene.tweens.add({
                targets: container,
                scale: 1.12,
                duration: 90,
                yoyo: true,
                ease: 'Quad.easeOut'
            });
        };
        return container;
    },

    popText(scene, text, x, y, color = HEX.GOLD, fontSize = 48) {
        const label = scene.add.text(x, y, text, {
            fontFamily: FONT_DISPLAY,
            fontSize: `${fontSize}px`,
            color,
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5).setScale(0).setDepth(900);

        scene.tweens.add({
            targets: label,
            scale: { from: 0, to: 1.15 },
            duration: 220,
            ease: 'Back.Out',
            onComplete: () => {
                scene.tweens.add({
                    targets: label,
                    alpha: 0,
                    y: y - 40,
                    delay: 600,
                    duration: 300,
                    onComplete: () => label.destroy()
                });
            }
        });
        return label;
    }
};
