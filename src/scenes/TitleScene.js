import { UIButton } from "../ui/UIButton.js";

export class TitleScene extends Phaser.Scene {
  constructor() {
    super("title");
  }

  create() {
    const { width, height } = this.scale;

    this.add.image(width / 2, height / 2, "town-bg").setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0xfff0d8, 0.34);
    this.add.rectangle(width / 2 + 10, 188, 566, 178, 0x9c673c, 0.18).setStrokeStyle(0, 0x000000, 0);
    this.add.rectangle(width / 2, 180, 566, 178, 0xfff7eb, 0.95).setStrokeStyle(6, 0x7e4e2b);
    this.add.rectangle(width / 2, 122, 520, 44, 0xf7d9a3, 1);
    this.add.text(width / 2, 150, "MYSTERY", {
      fontFamily: "Trebuchet MS",
      fontSize: "38px",
      color: "#7e4e2b",
      fontStyle: "bold",
      letterSpacing: 6,
    }).setOrigin(0.5);
    this.add.text(width / 2, 206, "MAILROOM", {
      fontFamily: "Trebuchet MS",
      fontSize: "64px",
      color: "#3d6948",
      fontStyle: "bold",
      letterSpacing: 3,
    }).setOrigin(0.5);
    this.add.text(width / 2, 248, "cozy clues • odd mail • monster deliveries", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#8b5e3c",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.add.text(width / 2, 348, "A cozy monster-town delivery puzzle shift", {
      fontFamily: "Trebuchet MS",
      fontSize: "32px",
      color: "#4a2d16",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.add.text(width / 2, 406, "Read clues, trust the best evidence, and sort every silly package where it belongs.", {
      fontFamily: "Trebuchet MS",
      fontSize: "24px",
      color: "#5f4327",
      wordWrap: { width: 780 },
      align: "center",
    }).setOrigin(0.5);

    new UIButton(this, width / 2, 540, 290, 72, {
      label: "Open The Mailroom",
      iconKey: "mail-icon",
      fillColor: 0xfad89b,
      hoverColor: 0xffe6b8,
      onPress: () => {
        this.scene.start("menu");
      },
    });

    this.add.text(width / 2, 626, "Works with touch, mouse, sound on, or sound off.", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#6c533a",
    }).setOrigin(0.5);
  }
}
