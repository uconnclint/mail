import Phaser from "phaser";

export class UIButton extends Phaser.GameObjects.Container {
  constructor(scene, x, y, width, height, options) {
    super(scene, x, y);
    this.scene = scene;
    this.buttonWidth = width;
    this.buttonHeight = height;
    this.onPress = options.onPress || (() => {});
    this.enabled = true;
    this.options = options;
    this.hasIcon = Boolean(options.iconKey);

    this.shadow = scene.add.rectangle(4, 8, width, height, 0xa9622f, 0.35)
      .setOrigin(0.5)
      .setStrokeStyle(0, 0x000000, 0);
    this.background = scene.add.rectangle(0, 0, width, height, options.fillColor || 0xf8e2b2)
      .setOrigin(0.5)
      .setStrokeStyle(4, options.strokeColor || 0x7b4a2a);

    this.label = scene.add.text(this.hasIcon ? 18 : 0, 0, options.label || "", {
      fontFamily: "Trebuchet MS",
      fontSize: `${options.fontSize || 26}px`,
      color: options.textColor || "#4a2d16",
      fontStyle: "bold",
      align: "center",
      lineSpacing: 3,
      wordWrap: { width: this.hasIcon ? width - 98 : width - 56 },
    }).setOrigin(0.5);

    this.icon = null;

    if (this.hasIcon) {
      this.icon = scene.add.image(-width / 2 + 34, 0, options.iconKey)
        .setDisplaySize(24, 24)
        .setTint(options.iconTint || 0x4a2d16)
        .setOrigin(0.5);
    }

    this.hitArea = scene.add.zone(0, 0, width, height)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.hitArea
      .on("pointerover", () => {
        if (this.enabled) {
          this.background.setFillStyle(options.hoverColor || 0xffefc9);
          this.setScale(1.02);
        }
      })
      .on("pointerout", () => {
        this.background.setFillStyle(options.fillColor || 0xf8e2b2);
        this.setScale(1);
      })
      .on("pointerdown", () => {
        if (!this.enabled) {
          return;
        }

        this.scene.game.globals.audioManager.playCue("click");
        this.background.y = 4;
        this.label.y = 4;

        if (this.icon) {
          this.icon.y = 4;
        }
      })
      .on("pointerup", () => {
        this.resetVisualState();

        if (this.enabled) {
          this.onPress();
        }
      });

    this.add([this.shadow, this.background, this.hitArea, this.label]);

    if (this.icon) {
      this.add(this.icon);
    }

    this.bringToTop(this.label);

    if (this.icon) {
      this.bringToTop(this.icon);
    }

    scene.add.existing(this);
  }

  resetVisualState() {
    const options = this.options;
    this.background.setFillStyle(options.fillColor || 0xf8e2b2);
    this.background.y = 0;
    this.label.y = 0;

    if (this.icon) {
      this.icon.y = 0;
    }

    this.setScale(1);
  }

  setLabel(label) {
    this.label.setText(label);
  }

  setDisabled(disabled) {
    this.enabled = !disabled;
    this.alpha = disabled ? 0.5 : 1;
    this.hitArea.disableInteractive();

    if (!disabled) {
      this.hitArea.setInteractive({ useHandCursor: true });
    }
  }
}
