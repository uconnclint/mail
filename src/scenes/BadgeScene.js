import { badges } from "../data/index.js";
import { UIButton } from "../ui/UIButton.js";

export class BadgeScene extends Phaser.Scene {
  constructor() {
    super("badges");
  }

  create() {
    this.saveManager = this.game.globals.saveManager;
    const { width, height } = this.scale;

    this.add.image(width / 2, height / 2, "town-bg").setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0xfff0d8, 0.42);
    this.add.text(width / 2, 54, "Badge Board", {
      fontFamily: "Trebuchet MS",
      fontSize: "44px",
      color: "#4a2d16",
      fontStyle: "bold",
    }).setOrigin(0.5);

    badges.forEach((badge, index) => {
      const column = index % 3;
      const row = Math.floor(index / 3);
      const x = 230 + column * 410;
      const y = 170 + row * 124;
      const status = this.saveManager.getBadgeStatus(badge);
      const fill = status.unlocked ? 0xfff7eb : 0xf0e7db;
      const tint = status.unlocked ? 0xf4a93e : 0xb59d80;

      this.add.rectangle(x, y, 340, 108, fill, 0.96).setStrokeStyle(4, 0x7e4e2b);
      this.add.image(x - 132, y - 18, "badge-icon").setDisplaySize(42, 42).setTint(tint);
      this.add.text(x - 96, y - 36, badge.name, {
        fontFamily: "Trebuchet MS",
        fontSize: "20px",
        color: "#4a2d16",
        fontStyle: "bold",
        wordWrap: { width: 214 },
      });
      this.add.text(x - 96, y - 6, badge.description, {
        fontFamily: "Trebuchet MS",
        fontSize: "14px",
        color: "#6d5036",
        wordWrap: { width: 214 },
      });
      this.add.text(x - 96, y + 38, status.progress, {
        fontFamily: "Trebuchet MS",
        fontSize: "14px",
        color: status.unlocked ? "#2b6a45" : "#7b5b43",
        fontStyle: "bold",
      });
    });

    new UIButton(this, width / 2, height - 52, 220, 60, {
      label: "Back To Menu",
      onPress: () => this.scene.start("menu"),
    });
  }
}
