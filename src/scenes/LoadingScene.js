import Phaser from "phaser";

export class LoadingScene extends Phaser.Scene {
  constructor() {
    super("loading");
  }

  preload() {
    const { width, height } = this.scale;

    this.add.rectangle(width / 2, height / 2, width, height, 0xf8ead7);
    this.add.text(width / 2, height / 2 - 90, "Mystery Mailroom", {
      fontFamily: "Trebuchet MS",
      fontSize: "52px",
      color: "#4a2d16",
      fontStyle: "bold",
    }).setOrigin(0.5);

    const progressFrame = this.add.rectangle(width / 2, height / 2 + 12, 480, 34, 0xfff7ec)
      .setStrokeStyle(4, 0x7b4a2a);
    const progressBar = this.add.rectangle(width / 2 - 236, height / 2 + 12, 0, 22, 0xf2b654)
      .setOrigin(0, 0.5);
    const loadingText = this.add.text(width / 2, height / 2 + 70, "Sorting today's monster mail...", {
      fontFamily: "Trebuchet MS",
      fontSize: "24px",
      color: "#6b4f38",
    }).setOrigin(0.5);

    this.load.on("progress", (value) => {
      progressBar.width = 472 * value;
      loadingText.setText(value < 0.5 ? "Stamping envelopes..." : "Rolling the mail cart...");
    });

    this.load.image("logo", "assets/images/logos/mystery-mailroom-logo.svg");
    this.load.image("town-bg", "assets/images/backgrounds/monster-town-hills.svg");
    this.load.image("mailroom-bg", "assets/images/backgrounds/mailroom-shelf.svg");
    this.load.image("paper-fiber", "assets/images/textures/paper-fiber.svg");
    this.load.image("panel-shadow", "assets/images/textures/panel-shadow.svg");
    this.load.image("panel-frame", "assets/images/ui/panel-frame.svg");
    this.load.image("mail-icon", "assets/images/icons/mail.svg");
    this.load.image("badge-icon", "assets/images/icons/badge.svg");
    this.load.image("sticker-icon", "assets/images/icons/sticker.svg");
    this.load.image("speaker-icon", "assets/images/icons/speaker.svg");
    this.load.image("package-icon", "assets/images/icons/package.svg");
  }

  create() {
    this.createGeneratedTextures();
    this.scene.start("title");
  }

  createGeneratedTextures() {
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });
    const replaceTexture = (key, drawFn, width = 64, height = 64) => {
      if (this.textures.exists(key)) {
        this.textures.remove(key);
      }

      graphics.clear();
      drawFn(graphics);
      graphics.generateTexture(key, width, height);
    };

    replaceTexture("mail-icon", (g) => {
      g.fillStyle(0xfff8ef, 1);
      g.lineStyle(4, 0x7e4e2b, 1);
      g.fillRoundedRect(8, 14, 48, 34, 7);
      g.strokeRoundedRect(8, 14, 48, 34, 7);
      g.beginPath();
      g.moveTo(12, 20);
      g.lineTo(32, 34);
      g.lineTo(52, 20);
      g.strokePath();
      g.fillStyle(0xf08d5a, 1);
      g.fillCircle(16, 20, 4);
    });

    replaceTexture("package-icon", (g) => {
      g.fillStyle(0xf2c181, 1);
      g.lineStyle(4, 0x7e4e2b, 1);
      g.fillRoundedRect(10, 18, 44, 34, 6);
      g.strokeRoundedRect(10, 18, 44, 34, 6);
      g.beginPath();
      g.moveTo(10, 30);
      g.lineTo(32, 18);
      g.lineTo(54, 30);
      g.strokePath();
      g.beginPath();
      g.moveTo(32, 18);
      g.lineTo(32, 52);
      g.strokePath();
      g.beginPath();
      g.moveTo(20, 26);
      g.lineTo(44, 26);
      g.strokePath();
    });

    replaceTexture("badge-icon", (g) => {
      g.fillStyle(0xf7d55f, 1);
      g.lineStyle(4, 0x7e4e2b, 1);
      g.fillCircle(32, 26, 18);
      g.strokeCircle(32, 26, 18);
      g.fillStyle(0xfff7eb, 1);
      g.fillCircle(32, 28, 8);
      g.fillStyle(0xd9755b, 1);
      g.fillTriangle(22, 42, 28, 58, 34, 42);
      g.fillTriangle(30, 42, 36, 58, 42, 42);
    });

    replaceTexture("sticker-icon", (g) => {
      g.fillStyle(0xff7fb0, 1);
      g.lineStyle(4, 0x7e4e2b, 1);
      g.fillCircle(32, 32, 18);
      g.strokeCircle(32, 32, 18);
      g.fillTriangle(32, 6, 22, 24, 42, 24);
      g.fillTriangle(32, 58, 22, 40, 42, 40);
      g.fillTriangle(6, 32, 24, 22, 24, 42);
      g.fillTriangle(58, 32, 40, 22, 40, 42);
      g.fillStyle(0xfff7eb, 1);
      g.fillCircle(32, 32, 8);
    });

    replaceTexture("speaker-icon", (g) => {
      g.fillStyle(0x8b6bd9, 1);
      g.lineStyle(4, 0x7e4e2b, 1);
      g.fillRect(12, 24, 12, 16);
      g.strokeRect(12, 24, 12, 16);
      g.fillTriangle(24, 22, 40, 14, 40, 50);
      g.lineStyle(4, 0x7e4e2b, 1);
      g.strokeCircle(44, 32, 8);
      g.strokeCircle(44, 32, 16);
    });

    graphics.destroy();
  }
}
