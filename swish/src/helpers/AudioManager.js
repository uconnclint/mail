const AudioManager = {
    ensureMuteState(scene) {
        scene.sound.mute = SaveManager.isMuted();
    },

    unlock(scene) {
        if (scene.sound.context && scene.sound.context.state === 'suspended') {
            scene.sound.context.resume();
        }
    },

    toggleMute(scene) {
        scene.sound.mute = !scene.sound.mute;
        SaveManager.setMuted(scene.sound.mute);
        return scene.sound.mute;
    },

    play(scene, key) {
        if (!scene || scene.sound.mute) {
            return;
        }

        const context = scene.sound.context;
        if (!context || context.state !== 'running') {
            return;
        }

        const soundMap = {
            sfx_correct: [523, 659, 0.09],
            sfx_wrong: [180, 120, 0.18],
            sfx_whistle: [1200, 900, 0.12],
            sfx_swish: [660, 880, 0.18],
            sfx_bank: [260, 440, 0.16],
            sfx_block: [120, 90, 0.16],
            sfx_brick: [190, 130, 0.16],
            sfx_coin: [880, 1320, 0.12],
            sfx_purchase: [523, 1046, 0.16],
            sfx_equip: [440, 660, 0.1],
            sfx_deny: [220, 160, 0.16],
            sfx_click: [360, 420, 0.06],
            sfx_buzzer: [150, 100, 0.35]
        };

        const params = soundMap[key] || soundMap.sfx_click;
        this.tone(context, params[0], params[2] * 0.55, 0);
        this.tone(context, params[1], params[2] * 0.65, params[2] * 0.45);
    },

    tone(context, frequency, duration, delay) {
        const startAt = context.currentTime + delay;
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(frequency, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.05, startAt + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + duration + 0.02);
    },

    makeMuteButton(scene, x = 44, y = 42) {
        this.ensureMuteState(scene);
        const container = scene.add.container(x, y).setDepth(1000);
        const bg = scene.add.graphics();
        const icon = scene.add.text(0, 0, scene.sound.mute ? 'OFF' : 'ON', {
            fontFamily: FONT_BODY,
            fontSize: '13px',
            fontStyle: '800',
            color: HEX.WHITE,
            align: 'center'
        }).setOrigin(0.5);

        const draw = () => {
            bg.clear();
            bg.fillStyle(0x000000, 0.55);
            bg.fillRoundedRect(-28, -18, 56, 36, 8);
            bg.lineStyle(2, COLORS.WHITE, 0.8);
            bg.strokeRoundedRect(-28, -18, 56, 36, 8);
            icon.setText(scene.sound.mute ? 'OFF' : 'ON');
        };

        draw();
        container.add([bg, icon]);
        container.setSize(56, 36);
        container.setInteractive({ useHandCursor: true });
        container.on('pointerdown', () => {
            AudioManager.toggleMute(scene);
            draw();
        });
        return container;
    }
};
