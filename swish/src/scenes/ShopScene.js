class ShopScene extends Phaser.Scene {
    constructor() {
        super('ShopScene');
    }

    create() {
        AudioManager.ensureMuteState(this);
        this.add.image(512, 384, 'bg_locker');
        this.add.rectangle(512, 384, 1024, 768, 0x000000, 0.22);
        AudioManager.makeMuteButton(this, 44, 42);
        this.coinCounter = SwishUI.addCoinCounter(this, 910, 42);
        this.activeCategory = this.activeCategory || 'Jerseys';
        this.cards = [];

        this.add.text(512, 64, 'Locker Room', {
            fontFamily: FONT_DISPLAY,
            fontSize: '44px',
            color: HEX.GOLD,
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.createTabs();
        this.createPreview();
        this.renderGrid();

        SwishUI.button(this, 105, 708, 150, 52, 'BACK', {
            fill: COLORS.WHITE,
            stroke: COLORS.BLUE,
            textColor: HEX.BLUE,
            shadow: 0xC9C9C9,
            fontSize: 20
        }, () => this.goBack());
    }

    createTabs() {
        const names = Object.keys(SHOP_CATEGORIES);
        names.forEach((name, index) => {
            SwishUI.button(this, 250 + index * 160, 130, 138, 48, name, {
                fill: this.activeCategory === name ? COLORS.GOLD : COLORS.BLUE,
                stroke: COLORS.WHITE,
                textColor: this.activeCategory === name ? HEX.DARK : HEX.WHITE,
                shadow: this.activeCategory === name ? 0xA87600 : 0x0A2360,
                fontSize: 18
            }, () => {
                this.activeCategory = name;
                this.scene.restart();
            });
        });
    }

    createPreview() {
        const panel = this.add.container(805, 395);
        const bg = this.add.graphics();
        bg.fillStyle(0xFFFFFF, 0.92);
        bg.fillRoundedRect(-120, -210, 240, 420, 8);
        bg.lineStyle(3, COLORS.BLUE, 1);
        bg.strokeRoundedRect(-120, -210, 240, 420, 8);
        panel.add(bg);
        panel.add(this.add.text(0, -170, 'Preview', {
            fontFamily: FONT_DISPLAY,
            fontSize: '24px',
            color: HEX.BLUE
        }).setOrigin(0.5));

        const jersey = SaveManager.getEquipped('Jerseys');
        const shoes = SaveManager.getEquipped('Shoes');
        const player = this.add.image(0, 10, 'player_idle').setScale(0.72);
        player.setTint(JERSEY_TINTS[jersey] || JERSEY_TINTS.default);
        panel.add(player);
        const shoeSwatch = this.add.rectangle(0, 123, 82, 18, SHOE_TINTS[shoes] || SHOE_TINTS.default).setStrokeStyle(2, COLORS.DARK);
        panel.add(shoeSwatch);

        const court = SaveManager.getEquipped('Courts');
        panel.add(this.add.text(0, 176, `${this.findItemName('Courts', court)} court`, {
            fontFamily: FONT_BODY,
            fontSize: '17px',
            fontStyle: '800',
            color: HEX.DARK,
            align: 'center',
            wordWrap: { width: 190 }
        }).setOrigin(0.5));
    }

    findItemName(category, id) {
        const item = SHOP_CATEGORIES[category].items.find((candidate) => candidate.id === id);
        return item ? item.name : 'Hardwood';
    }

    renderGrid() {
        this.cards.forEach((card) => card.destroy());
        this.cards = [];
        const items = SHOP_CATEGORIES[this.activeCategory].items;
        items.forEach((item, index) => {
            const col = index % 3;
            const row = Math.floor(index / 3);
            const card = this.createItemCard(item, 165 + col * 165, 260 + row * 195);
            this.cards.push(card);
        });
    }

    createItemCard(item, x, y) {
        const category = this.activeCategory;
        const owned = SaveManager.getOwned(category).includes(item.id);
        const equipped = SaveManager.getEquipped(category) === item.id;
        const card = this.add.container(x, y);
        const bg = this.add.graphics();
        const border = equipped ? COLORS.GOLD : COLORS.BLUE;

        bg.fillStyle(0xFFFFFF, 0.95);
        bg.fillRoundedRect(-68, -76, 136, 152, 8);
        bg.lineStyle(equipped ? 5 : 3, border, 1);
        bg.strokeRoundedRect(-68, -76, 136, 152, 8);
        card.add(bg);

        const preview = this.createPreviewObject(category, item);
        preview.setPosition(0, -28);
        card.add(preview);

        card.add(this.add.text(0, 35, item.name, {
            fontFamily: FONT_BODY,
            fontSize: '16px',
            fontStyle: '800',
            color: HEX.DARK,
            align: 'center',
            wordWrap: { width: 118 }
        }).setOrigin(0.5));

        const badgeText = equipped ? 'Equipped' : owned ? 'Owned' : `${item.price}`;
        const badgeColor = equipped ? COLORS.GOLD : owned ? COLORS.BLUE : COLORS.ORANGE;
        const badge = this.add.graphics();
        badge.fillStyle(badgeColor, 1);
        badge.fillRoundedRect(-48, 53, 96, 28, 8);
        card.add(badge);

        if (!owned) {
            card.add(this.add.image(-24, 67, 'coin').setDisplaySize(20, 20));
            card.add(this.add.text(-8, 67, badgeText, {
                fontFamily: FONT_BODY,
                fontSize: '16px',
                fontStyle: '800',
                color: HEX.WHITE
            }).setOrigin(0, 0.5));
        } else {
            card.add(this.add.text(0, 67, badgeText, {
                fontFamily: FONT_BODY,
                fontSize: '15px',
                fontStyle: '800',
                color: equipped ? HEX.DARK : HEX.WHITE
            }).setOrigin(0.5));
        }

        card.setSize(136, 152);
        card.setInteractive({ useHandCursor: true });
        card.on('pointerdown', () => this.handleItemTap(item, card));
        return card;
    }

    createPreviewObject(category, item) {
        if (category === 'Courts') {
            return this.add.image(0, 0, item.assetKey).setDisplaySize(104, 62);
        }
        return this.add.image(0, 0, item.assetKey).setDisplaySize(category === 'Jerseys' ? 62 : 82, category === 'Jerseys' ? 78 : 52);
    }

    handleItemTap(item, card) {
        const category = this.activeCategory;
        const owned = SaveManager.getOwned(category).includes(item.id);
        if (owned) {
            SaveManager.setEquipped(category, item.id);
            AudioManager.play(this, 'sfx_equip');
            this.scene.restart();
            return;
        }

        if (SaveManager.spendCoins(item.price)) {
            SaveManager.addOwned(category, item.id);
            SaveManager.setEquipped(category, item.id);
            AudioManager.play(this, 'sfx_purchase');
            this.coinCounter.pulse();
            SwishUI.popText(this, 'Unlocked!', card.x, card.y - 92, HEX.GOLD, 26);
            this.time.delayedCall(450, () => this.scene.restart());
            return;
        }

        AudioManager.play(this, 'sfx_deny');
        this.tweens.add({
            targets: card,
            x: card.x + 8,
            duration: 50,
            yoyo: true,
            repeat: 4
        });
        this.tweens.add({
            targets: this.coinCounter,
            scale: 1.1,
            duration: 80,
            yoyo: true
        });
    }

    goBack() {
        const previous = this.registry.get('previousScene') || 'TitleScene';
        if (previous === 'HalftimeScene') {
            const gameState = this.registry.get('gameState') || {};
            gameState.currentHalf = 2;
            this.registry.set('gameState', gameState);
            this.registry.set('currentHalf', 2);
            this.scene.start('GameScene');
            return;
        }
        this.scene.start(previous);
    }
}
