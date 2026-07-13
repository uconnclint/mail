import { UIButton } from "../ui/UIButton.js";

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super("settings");
  }

  create() {
    this.saveManager = this.game.globals.saveManager;
    this.audioManager = this.game.globals.audioManager;
    this.readAloudManager = this.game.globals.readAloudManager;
    this.settings = this.saveManager.getSettings();
    const { width, height } = this.scale;

    this.add.image(width / 2, height / 2, "mailroom-bg").setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0xffedd8, 0.42);

    this.add.text(width / 2, 66, "Settings", {
      fontFamily: "Trebuchet MS",
      fontSize: "44px",
      color: "#4a2d16",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.add.rectangle(width / 2, 322, 680, 392, 0xfff7eb, 0.95).setStrokeStyle(5, 0x7e4e2b);
    this.add.text(340, 164, "Accessibility And Classroom Setup", {
      fontFamily: "Trebuchet MS",
      fontSize: "32px",
      color: "#4a2d16",
      fontStyle: "bold",
    });
    this.add.text(340, 212, "Mystery Mailroom saves progress locally on this browser. The full game works with sound on or off.", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#5f4327",
      wordWrap: { width: 600 },
    });

    this.soundButton = new UIButton(this, 640, 304, 340, 64, {
      label: "",
      iconKey: "speaker-icon",
      onPress: () => {
        const next = !this.saveManager.getSettings().soundOn;
        this.audioManager.setEnabled(next);
        this.refreshLabels();
      },
    });

    this.readButton = new UIButton(this, 640, 392, 340, 64, {
      label: "",
      iconKey: "mail-icon",
      onPress: () => {
        const next = !this.saveManager.getSettings().readAloudOn;
        this.readAloudManager.setEnabled(next);
        this.refreshLabels();
      },
    });

    this.rateButton = new UIButton(this, 640, 480, 340, 64, {
      label: "",
      iconKey: "speaker-icon",
      onPress: () => {
        const current = this.saveManager.getSettings().speechRate;
        const next = current >= 1.1 ? 0.9 : Number((current + 0.1).toFixed(1));
        this.readAloudManager.setRate(next);
        this.refreshLabels();
      },
    });

    new UIButton(this, 640, 568, 340, 64, {
      label: "Read Sample",
      iconKey: "speaker-icon",
      onPress: () => {
        const success = this.readAloudManager.speak(
          "Mystery Mailroom is ready. Read the clues, trust the strongest evidence, and sort the mail.",
        );

        if (!success) {
          this.showMessage("Read-to-Me is unavailable in this browser right now.");
        }
      },
    });

    this.messageText = this.add.text(width / 2, 620, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#4a2d16",
      backgroundColor: "#fff3cd",
      padding: { left: 10, right: 10, top: 6, bottom: 6 },
    }).setOrigin(0.5).setVisible(false);

    new UIButton(this, width / 2, height - 48, 230, 58, {
      label: "Back To Menu",
      onPress: () => this.scene.start("menu"),
    });

    this.refreshLabels();
  }

  refreshLabels() {
    const settings = this.saveManager.getSettings();
    this.soundButton.setLabel(`Sound Effects: ${settings.soundOn ? "On" : "Off"}`);
    this.readButton.setLabel(`Read To Me: ${settings.readAloudOn ? "On" : "Off"}`);
    this.rateButton.setLabel(`Reading Speed: ${settings.speechRate.toFixed(1)}x`);
  }

  showMessage(message) {
    this.messageText.setText(message).setVisible(true).setAlpha(1);
    this.tweens.killTweensOf(this.messageText);
    this.tweens.add({
      targets: this.messageText,
      delay: 2200,
      alpha: 0,
      duration: 600,
      onComplete: () => this.messageText.setVisible(false),
    });
  }
}
