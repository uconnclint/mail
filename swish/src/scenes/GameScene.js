class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    create() {
        AudioManager.ensureMuteState(this);
        this.tierKey = this.registry.get('selectedTier') || 'rookie';
        this.tier = TIERS[this.tierKey];
        this.gameState = this.registry.get('gameState') || {
            tierKey: this.tierKey,
            playerScore: 0,
            opponentScore: 0,
            possession: 1,
            currentHalf: this.registry.get('currentHalf') || 1
        };
        this.stats = this.registry.get('gameStats') || {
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
        };

        this.currentPhase = 'setup';
        this.answerButtons = [];
        this.activeTweens = [];
        this.shotResolved = false;
        this.defenderChecked = false;
        this.ballInFlight = false;
        this.defenderBaseY = 430;
        this.defenderHopPixels = 100 + Math.round(this.tier.defenderHopHeight * 95);

        this.createCourt();
        this.createHud();
        this.createActors();
        this.createPowerMeter();
        this.createShotZone();
        this.createParticles();
        this.createKeyboard();
        this.createBlurHandling();
        this.startDefenderHop();
        this.startPossession();
    }

    createCourt() {
        const courtId = SaveManager.getEquipped('Courts');
        const courtKey = COURT_KEYS[courtId] || COURT_KEYS.default;
        this.add.image(512, 384, courtKey);
        this.add.rectangle(512, 688, 1024, 160, 0x000000, 0.35);
        this.hoop = this.add.image(808, 266, 'hoop').setDisplaySize(180, 180).setDepth(8);
        this.hoopTrigger = this.add.zone(800, 270, 46, 24);
        this.physics.add.existing(this.hoopTrigger, true);
    }

    createHud() {
        this.scoreBar = this.add.container(512, 46).setDepth(50);
        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.76);
        bg.fillRoundedRect(-475, -38, 950, 76, 8);
        bg.fillStyle(COLORS.BLUE, 1);
        bg.fillRoundedRect(-455, -28, 140, 56, 8);
        bg.fillStyle(COLORS.ORANGE, 1);
        bg.fillRoundedRect(315, -28, 140, 56, 8);
        this.scoreBar.add(bg);
        this.scoreBar.add(this.add.text(-385, -3, 'YOU', {
            fontFamily: FONT_BODY,
            fontSize: '17px',
            fontStyle: '800',
            color: HEX.WHITE
        }).setOrigin(0.5));
        this.scoreBar.add(this.add.text(385, -3, 'OPP', {
            fontFamily: FONT_BODY,
            fontSize: '17px',
            fontStyle: '800',
            color: HEX.WHITE
        }).setOrigin(0.5));
        this.playerScoreText = this.add.text(-300, -2, String(this.gameState.playerScore), {
            fontFamily: FONT_DISPLAY,
            fontSize: '34px',
            color: HEX.WHITE
        }).setOrigin(0.5);
        this.opponentScoreText = this.add.text(300, -2, String(this.gameState.opponentScore), {
            fontFamily: FONT_DISPLAY,
            fontSize: '34px',
            color: HEX.WHITE
        }).setOrigin(0.5);
        this.problemText = this.add.text(0, -2, '', {
            fontFamily: FONT_DISPLAY,
            fontSize: '29px',
            color: HEX.GOLD,
            align: 'center'
        }).setOrigin(0.5);
        this.scoreBar.add([this.playerScoreText, this.opponentScoreText, this.problemText]);

        this.clockGraphics = this.add.graphics().setDepth(60);
        this.clockText = this.add.text(952, 46, '', {
            fontFamily: FONT_DISPLAY,
            fontSize: '21px',
            color: HEX.WHITE
        }).setOrigin(0.5).setDepth(61);

        AudioManager.makeMuteButton(this, 44, 42);
        this.coinCounter = SwishUI.addCoinCounter(this, 148, 42);
        this.updateProjectedCoinCounter();

        this.possessionText = this.add.text(512, 104, '', {
            fontFamily: FONT_BODY,
            fontSize: '18px',
            fontStyle: '800',
            color: HEX.CREAM,
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(50);
    }

    createActors() {
        const jersey = SaveManager.getEquipped('Jerseys');
        const shoes = SaveManager.getEquipped('Shoes');
        this.player = this.add.image(245, 460, 'player_idle').setDisplaySize(118, 148).setDepth(12);
        this.player.setTint(JERSEY_TINTS[jersey] || JERSEY_TINTS.default);
        this.shoeSwatch = this.add.rectangle(245, 528, 58, 12, SHOE_TINTS[shoes] || SHOE_TINTS.default).setDepth(13);
        this.defender = this.add.image(552, this.defenderBaseY, 'defender_idle').setDisplaySize(118, 148).setDepth(12);
        this.shadowPlayer = this.add.ellipse(245, 536, 120, 24, 0x000000, 0.24).setDepth(5);
        this.shadowDefender = this.add.ellipse(552, 536, 120, 24, 0x000000, 0.24).setDepth(5);
    }

    createPowerMeter() {
        this.meterContainer = this.add.container(145, 365).setDepth(35).setVisible(false);
        const meter = this.add.graphics();
        meter.fillStyle(0x000000, 0.6);
        meter.fillRoundedRect(-28, -118, 56, 236, 28);
        meter.fillStyle(COLORS.BLUE, 1);
        meter.fillRoundedRect(-20, -104, 40, 208, 20);
        meter.fillStyle(COLORS.ORANGE, 0.65);
        meter.fillRoundedRect(-20, -104, 40, 96, 20);
        const sweetHeight = 208 * this.tier.sweetSpotSize;
        this.sweetBand = this.add.rectangle(0, 0, 48, sweetHeight, COLORS.GOLD, 0.85).setStrokeStyle(3, COLORS.WHITE);
        this.meterIndicator = this.add.rectangle(0, 100, 66, 10, COLORS.WHITE, 1);
        this.meterContainer.add([meter, this.sweetBand, this.meterIndicator]);
    }

    createShotZone() {
        this.shootZone = this.add.zone(512, 384, 1024, 768);
        this.shootZone.on('pointerdown', () => this.releaseShot());
        this.shootZone.disableInteractive();
    }

    createParticles() {
        this.confetti = this.add.particles(0, 0, 'confetti_particle', {
            speed: { min: 100, max: 300 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            lifespan: 800,
            gravityY: 200,
            quantity: 50,
            emitting: false,
            tint: [COLORS.GOLD, COLORS.ORANGE, COLORS.BLUE, COLORS.WHITE]
        }).setDepth(80);
    }

    createKeyboard() {
        this.input.keyboard.on('keydown-ONE', () => this.selectAnswer(0));
        this.input.keyboard.on('keydown-TWO', () => this.selectAnswer(1));
        this.input.keyboard.on('keydown-THREE', () => this.selectAnswer(2));
        this.input.keyboard.on('keydown-FOUR', () => this.selectAnswer(3));
        this.input.keyboard.on('keydown-SPACE', () => this.releaseShot());
    }

    createBlurHandling() {
        this.handleBlur = () => {
            if (this.currentPhase === 'shooting' && !this.ballInFlight) {
                this.cancelShot();
                this.startShootingPhase();
            }
        };
        this.game.events.on('blur', this.handleBlur);
        this.events.once('shutdown', () => {
            this.game.events.off('blur', this.handleBlur);
        });
    }

    startDefenderHop() {
        if (this.defenderTween) {
            this.defenderTween.stop();
        }
        this.defenderTween = this.tweens.add({
            targets: this.defender,
            y: this.defenderBaseY - this.defenderHopPixels,
            duration: this.tier.defenderHopSpeed / 2,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    startPossession() {
        this.cleanupPossessionObjects();

        if (this.gameState.possession > TOTAL_POSSESSIONS) {
            this.endGame();
            return;
        }

        this.currentPhase = 'answer';
        this.shotResolved = false;
        this.defenderChecked = false;
        this.ballInFlight = false;
        this.player.setTexture('player_idle');
        this.player.setTint(JERSEY_TINTS[SaveManager.getEquipped('Jerseys')] || JERSEY_TINTS.default);
        this.defender.setTexture('defender_idle');
        this.possessionText.setText(`Half ${this.gameState.currentHalf}   Possession ${this.gameState.possession}/${TOTAL_POSSESSIONS}`);

        this.problem = MathProblemGenerator.generate(this.tierKey);
        this.problemText.setText(this.problem.text);
        this.createAnswerButtons();
        this.startShotClock();
    }

    createAnswerButtons() {
        this.answerButtons = [];
        this.problem.answers.forEach((answer, index) => {
            const x = 262 + (index % 2) * 500;
            const y = 642 + Math.floor(index / 2) * 70;
            const button = SwishUI.button(this, x, y, 220, 56, `${index + 1}.  ${answer}`, {
                fill: COLORS.WHITE,
                stroke: COLORS.BLUE,
                textColor: HEX.DARK,
                shadow: 0xC9C9C9,
                fontSize: 23
            }, () => this.selectAnswer(index));
            button.answer = answer;
            button.index = index;
            this.answerButtons.push(button);
            button.setAlpha(0).setY(y + 30);
            button.baseY = y;
            this.tweens.add({
                targets: button,
                alpha: 1,
                y,
                duration: 220,
                delay: index * 50,
                ease: 'Back.Out'
            });
        });
    }

    startShotClock() {
        this.clockRemaining = this.tier.shotClock;
        this.clockStart = this.time.now;
        this.clockDurationMs = this.tier.shotClock * 1000;
        if (this.clockEvent) {
            this.clockEvent.remove(false);
        }
        this.clockEvent = this.time.addEvent({
            delay: 100,
            loop: true,
            callback: () => this.updateShotClock()
        });
        this.updateShotClock();
    }

    updateShotClock() {
        if (this.currentPhase !== 'answer') {
            return;
        }
        const elapsed = this.time.now - this.clockStart;
        const remaining = Math.max(0, this.clockDurationMs - elapsed);
        this.clockRemaining = Math.ceil(remaining / 1000);
        this.clockText.setText(String(this.clockRemaining));
        this.drawClock(remaining / this.clockDurationMs);
        if (remaining <= 0) {
            this.handleTimeout();
        }
    }

    drawClock(percent) {
        this.clockGraphics.clear();
        this.clockGraphics.lineStyle(6, 0x000000, 0.6);
        this.clockGraphics.strokeCircle(952, 46, 28);
        this.clockGraphics.lineStyle(6, percent < 0.25 ? COLORS.RED : COLORS.GOLD, 1);
        this.clockGraphics.beginPath();
        this.clockGraphics.arc(952, 46, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * percent, false);
        this.clockGraphics.strokePath();
    }

    selectAnswer(index) {
        if (this.currentPhase !== 'answer' || !this.answerButtons[index]) {
            return;
        }
        this.currentPhase = 'checking';
        this.answerButtons.forEach((button) => button.disableInteractive());
        if (this.clockEvent) {
            this.clockEvent.remove(false);
        }

        const selected = this.answerButtons[index];
        const correct = selected.answer === this.problem.correctAnswer;
        if (correct) {
            this.stats.correctAnswers += 1;
            AudioManager.play(this, 'sfx_correct');
            selected.redraw(COLORS.GREEN);
            selected.label.setText('✓  ' + selected.answer);
            this.registry.set('gameStats', this.stats);
            this.time.delayedCall(450, () => this.startShootingPhase());
            return;
        }

        this.stats.wrongAnswers += 1;
        AudioManager.play(this, 'sfx_wrong');
        selected.redraw(COLORS.RED);
        selected.label.setText('✕  ' + selected.answer);
        this.turnover('Wrong answer!');
    }

    handleTimeout() {
        if (this.currentPhase !== 'answer') {
            return;
        }
        this.currentPhase = 'timeout';
        this.answerButtons.forEach((button) => button.disableInteractive());
        if (this.clockEvent) {
            this.clockEvent.remove(false);
        }
        this.stats.timeouts += 1;
        AudioManager.play(this, 'sfx_whistle');
        SwishUI.popText(this, 'Shot Clock!', 512, 320, HEX.RED, 42);
        this.turnover('Timeout!');
    }

    turnover(message) {
        this.gameState.opponentScore += OPPONENT_SCORE_PER_TURNOVER;
        this.updateScoreboard();
        this.flashScore(this.opponentScoreText);
        this.registry.set('gameStats', this.stats);
        this.registry.set('gameState', this.gameState);

        SwishUI.popText(this, message, 512, 318, HEX.RED, 38);
        this.tweens.add({
            targets: this.defender,
            x: 498,
            duration: 160,
            yoyo: true,
            ease: 'Quad.easeOut'
        });
        this.time.delayedCall(1350, () => this.advancePossession());
    }

    startShootingPhase() {
        if (this.currentPhase === 'result') {
            return;
        }
        this.currentPhase = 'shooting';
        this.answerButtons.forEach((button) => {
            this.tweens.add({
                targets: button,
                y: button.y + 80,
                alpha: 0,
                duration: 200,
                onComplete: () => button.destroy()
            });
        });
        this.answerButtons = [];
        this.meterContainer.setVisible(true);
        this.shootZone.setInteractive();
        this.startMeterTween();
        this.tweens.add({
            targets: this.cameras.main,
            zoom: 1.035,
            duration: 200,
            yoyo: true
        });
        SwishUI.popText(this, 'Tap to shoot!', 512, 610, HEX.CREAM, 30);
    }

    startMeterTween() {
        this.meterIndicator.y = 100;
        if (this.meterTween) {
            this.meterTween.stop();
        }
        this.meterTween = this.tweens.add({
            targets: this.meterIndicator,
            y: -100,
            duration: this.tier.meterSpeed / 2,
            yoyo: true,
            repeat: -1,
            ease: 'Quad.easeInOut'
        });
        this.tweens.add({
            targets: this.sweetBand,
            alpha: 0.45,
            duration: 420,
            yoyo: true,
            repeat: -1
        });
    }

    cancelShot() {
        if (this.meterTween) {
            this.meterTween.stop();
        }
        this.meterContainer.setVisible(false);
        this.shootZone.disableInteractive();
    }

    releaseShot() {
        if (this.currentPhase !== 'shooting' || this.ballInFlight) {
            return;
        }
        this.currentPhase = 'ball';
        this.ballInFlight = true;
        this.shootZone.disableInteractive();
        if (this.meterTween) {
            this.meterTween.stop();
        }

        const meterPosition = Phaser.Math.Clamp(1 - ((this.meterIndicator.y + 100) / 200), 0, 1);
        this.lastMeterPosition = meterPosition;
        const distance = Math.abs(meterPosition - 0.5);
        const sweetHalf = this.tier.sweetSpotSize / 2;
        this.lastPowerZone = distance <= sweetHalf ? 'sweet' : distance <= sweetHalf + 0.16 ? 'close' : 'bad';

        this.meterContainer.setVisible(false);
        this.player.setTexture('player_shoot');
        this.player.setTint(JERSEY_TINTS[SaveManager.getEquipped('Jerseys')] || JERSEY_TINTS.default);

        this.ball = this.physics.add.image(286, 382, 'basketball').setDisplaySize(34, 34).setCircle(24).setDepth(20);
        this.ball.body.setAllowGravity(true);
        this.ball.body.setVelocity(470, -550 + ((meterPosition - 0.5) * -300));
        this.ball.body.setBounce(0.55);
        this.stats.shotAttempts += 1;
        this.registry.set('gameStats', this.stats);

        this.ballHoopOverlap = this.physics.add.overlap(this.ball, this.hoopTrigger, () => {
            if (this.ball && this.ball.body.velocity.y > 0 && !this.shotResolved) {
                if (this.lastPowerZone === 'sweet') {
                    this.resolveShot('swish');
                } else if (this.lastPowerZone === 'close') {
                    this.resolveShot('bank');
                }
            }
        });
    }

    update() {
        if (!this.ballInFlight || !this.ball || this.shotResolved) {
            return;
        }

        if (!this.defenderChecked && this.ball.x >= 520 && this.ball.x <= 590) {
            this.defenderChecked = true;
            const defenderHigh = this.defender.y < this.defenderBaseY - (this.defenderHopPixels * 0.42);
            if (defenderHigh) {
                this.resolveShot('blocked');
                return;
            }
        }

        if (this.ball.x > 770 && this.ball.x < 842 && this.ball.y > 230 && this.ball.y < 315 && this.ball.body.velocity.y > 0) {
            if (this.lastPowerZone === 'sweet') {
                this.resolveShot('swish');
                return;
            }
            if (this.lastPowerZone === 'close') {
                this.resolveShot('bank');
                return;
            }
        }

        if (this.ball.y > 790 || this.ball.x > 1060 || this.ball.x < -60) {
            this.resolveShot('missed');
        }
    }

    resolveShot(result) {
        if (this.shotResolved) {
            return;
        }
        this.shotResolved = true;
        this.ballInFlight = false;
        this.currentPhase = 'result';

        if (result === 'blocked') {
            this.defender.setTexture('defender_block');
            AudioManager.play(this, 'sfx_block');
            this.stats.blockedCount += 1;
            SwishUI.popText(this, 'Blocked!', 558, 260, HEX.RED, 42);
            if (this.ball) {
                this.ball.body.setVelocity(-220, 260);
                this.ball.setAngularVelocity(480);
            }
            this.time.delayedCall(650, () => this.destroyBall());
            this.time.delayedCall(1050, () => this.advancePossession());
            return;
        }

        if (result === 'missed') {
            AudioManager.play(this, 'sfx_brick');
            this.stats.missedCount += 1;
            SwishUI.popText(this, 'Brick!', 770, 305, HEX.RED, 42);
            this.time.delayedCall(650, () => this.destroyBall());
            this.time.delayedCall(1050, () => this.advancePossession());
            return;
        }

        const isSwish = result === 'swish';
        AudioManager.play(this, isSwish ? 'sfx_swish' : 'sfx_bank');
        this.gameState.playerScore += PLAYER_SCORE_PER_BASKET;
        this.stats.basketsMade += 1;
        if (isSwish) {
            this.stats.swishCount += 1;
        } else {
            this.stats.bankCount += 1;
        }
        const coins = CoinManager.awardForShot(this.tierKey, result);
        this.stats.coinsEarned += coins;
        this.updateScoreboard();
        this.flashScore(this.playerScoreText);
        this.registry.set('gameStats', this.stats);
        this.registry.set('gameState', this.gameState);
        this.updateProjectedCoinCounter();

        if (isSwish) {
            this.confetti.emitParticleAt(800, 270, 50);
            this.cameras.main.shake(50, 0.003);
            this.slowMoBurst();
        } else {
            this.confetti.emitParticleAt(800, 270, 20);
        }
        this.animateNet();
        this.flyCoin(coins);
        SwishUI.popText(this, isSwish ? 'SWISH!' : 'Nice!', 760, 205, isSwish ? HEX.GOLD : HEX.BLUE, isSwish ? 54 : 42);
        this.time.delayedCall(350, () => this.destroyBall());
        this.time.delayedCall(1150, () => this.advancePossession());
    }

    slowMoBurst() {
        this.time.timeScale = 0.3;
        this.physics.world.timeScale = 3.33;
        this.time.delayedCall(400, () => {
            this.time.timeScale = 1;
            this.physics.world.timeScale = 1;
        });
    }

    animateNet() {
        this.tweens.add({
            targets: this.hoop,
            scaleY: this.hoop.scaleY * 1.08,
            duration: 90,
            yoyo: true,
            repeat: 2
        });
    }

    flyCoin(coins) {
        if (!coins) {
            return;
        }
        AudioManager.play(this, 'sfx_coin');
        const coin = this.add.image(800, 270, 'coin').setDisplaySize(30, 30).setDepth(90);
        this.tweens.add({
            targets: coin,
            x: 148,
            y: 42,
            scale: 0.55,
            duration: 600,
            ease: 'Quad.easeInOut',
            onComplete: () => {
                coin.destroy();
                this.coinCounter.pulse();
                this.updateProjectedCoinCounter();
            }
        });
    }

    updateProjectedCoinCounter() {
        if (this.coinCounter && this.coinCounter.valueText) {
            this.coinCounter.valueText.setText(String(SaveManager.getCoins() + (this.stats.coinsEarned || 0)));
        }
    }

    advancePossession() {
        this.destroyBall();
        this.gameState.possession += 1;
        if (this.gameState.possession === POSSESSIONS_PER_HALF + 1 && this.gameState.currentHalf === 1) {
            this.gameState.currentHalf = 2;
            this.registry.set('gameState', this.gameState);
            this.scene.start('HalftimeScene');
            return;
        }
        this.registry.set('gameState', this.gameState);
        this.startPossession();
    }

    endGame() {
        this.registry.set('gameState', this.gameState);
        this.registry.set('gameStats', this.stats);
        this.scene.start('ResultScene');
    }

    cleanupPossessionObjects() {
        if (this.clockEvent) {
            this.clockEvent.remove(false);
            this.clockEvent = null;
        }
        if (this.meterTween) {
            this.meterTween.stop();
            this.meterTween = null;
        }
        this.meterContainer.setVisible(false);
        this.shootZone.disableInteractive();
        this.answerButtons.forEach((button) => button.destroy());
        this.answerButtons = [];
        this.destroyBall();
        this.clockGraphics.clear();
        this.clockText.setText('');
        this.cameras.main.setZoom(1);
    }

    destroyBall() {
        if (this.ballHoopOverlap) {
            this.ballHoopOverlap.destroy();
            this.ballHoopOverlap = null;
        }
        if (this.ball) {
            this.ball.destroy();
            this.ball = null;
        }
    }

    updateScoreboard() {
        this.playerScoreText.setText(String(this.gameState.playerScore));
        this.opponentScoreText.setText(String(this.gameState.opponentScore));
    }

    flashScore(textObject) {
        this.tweens.add({
            targets: textObject,
            scale: 1.32,
            duration: 110,
            yoyo: true,
            ease: 'Back.Out'
        });
    }
}
