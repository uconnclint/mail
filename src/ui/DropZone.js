import Phaser from "phaser";
import { MonsterPortrait } from "./MonsterPortrait.js";

export class DropZone extends Phaser.GameObjects.Container {
  constructor(scene, x, y, width, height, target) {
    super(scene, x, y);
    this.target = target;
    this.zoneWidth = width;
    this.zoneHeight = height;

    this.shadow = scene.add.rectangle(8, 10, width, height, 0x9f6840, 0.26)
      .setOrigin(0.5)
      .setStrokeStyle(0, 0x000000, 0);
    this.panel = scene.add.rectangle(0, 0, width, height, 0xfff7eb)
      .setOrigin(0.5)
      .setStrokeStyle(5, 0x7e4e2b);
    this.header = scene.add.rectangle(0, -height / 2 + 26, width - 18, 42, 0xf7d9a3)
      .setOrigin(0.5)
      .setStrokeStyle(0, 0x000000, 0);

    this.title = scene.add.text(0, -height / 2 + 24, target.name, {
      fontFamily: "Trebuchet MS",
      fontSize: "19px",
      fontStyle: "bold",
      color: "#4a2d16",
      align: "center",
      wordWrap: { width: width - 28 },
    }).setOrigin(0.5);

    this.subtitle = scene.add.text(0, height / 2 - 30, target.subtitle, {
      fontFamily: "Trebuchet MS",
      fontSize: "15px",
      color: "#6b4f38",
      align: "center",
      wordWrap: { width: width - 28 },
    }).setOrigin(0.5);

    this.highlight = scene.add.rectangle(0, 0, width + 12, height + 12, 0xffdc82, 0.18)
      .setOrigin(0.5)
      .setVisible(false)
      .setStrokeStyle(6, 0xffc83d);

    if (target.kind === "monster") {
      const monsterData = {
        id: target.monsterId,
        name: target.name,
      };
      this.portrait = new MonsterPortrait(scene, 0, 8, Math.min(width, height) * 0.38, monsterData);
      this.add(this.portrait);
    } else {
      const iconKey = target.locationId === "glow-locker" ? "badge-icon" : "package-icon";
      this.icon = scene.add.image(0, 0, iconKey)
        .setDisplaySize(60, 60)
        .setTint(target.locationId === "glow-locker" ? 0xf4a93e : 0x6796d0);
      this.add(this.icon);
    }

    this.hitArea = scene.add.zone(0, 0, width, height).setOrigin(0.5);

    this.add([this.shadow, this.highlight, this.panel, this.header, this.title, this.subtitle, this.hitArea]);

    if (this.portrait) {
      this.bringToTop(this.portrait);
    }

    if (this.icon) {
      this.bringToTop(this.icon);
    }

    this.bringToTop(this.title);
    this.bringToTop(this.subtitle);
    scene.add.existing(this);
  }

  containsPoint(x, y) {
    const bounds = this.getBounds();
    return bounds.contains(x, y);
  }

  setHighlighted(highlighted) {
    this.highlight.setVisible(highlighted);
    this.panel.setFillStyle(highlighted ? 0xfffcf3 : 0xfff7eb);
  }

  flashResult(success) {
    this.scene.tweens.add({
      targets: this.panel,
      duration: 120,
      yoyo: true,
      repeat: 1,
      fillAlpha: 1,
      onStart: () => {
        this.panel.setFillStyle(success ? 0xcff1d1 : 0xffdad1);
      },
      onComplete: () => {
        this.panel.setFillStyle(0xfff7eb);
      },
    });
  }

  getCenter() {
    return new Phaser.Math.Vector2(this.x, this.y);
  }
}
