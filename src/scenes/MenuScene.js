import { badges, collectibles, neighborhoods } from "../data/index.js";
import { UIButton } from "../ui/UIButton.js";

export class MenuScene extends Phaser.Scene {
  constructor() {
    super("menu");
  }

  create() {
    this.saveManager = this.game.globals.saveManager;
    this.readAloudManager = this.game.globals.readAloudManager;
    const save = this.saveManager.getSnapshot();
    const { width, height } = this.scale;

    this.add.image(width / 2, height / 2, "mailroom-bg").setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0xffedd1, 0.54);
    this.add.rectangle(268, 104, 330, 118, 0xfff7eb, 0.95).setStrokeStyle(6, 0x7e4e2b);
    this.add.text(268, 82, "Mystery Mailroom", {
      fontFamily: "Trebuchet MS",
      fontSize: "34px",
      color: "#3d6948",
      fontStyle: "bold",
    }).setOrigin(0.5);
    this.add.text(268, 118, "Clock in and sort the silliest route in town.", {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#6b4f38",
      align: "center",
      wordWrap: { width: 280 },
    }).setOrigin(0.5);

    const buttonY = 238;
    const buttonGap = 88;

    new UIButton(this, 250, buttonY, 320, 68, {
      label: "Daily Shift",
      iconKey: "package-icon",
      fillColor: 0xfad89b,
      hoverColor: 0xffe6b8,
      onPress: () => this.scene.start("game"),
    });
    new UIButton(this, 250, buttonY + buttonGap, 320, 68, {
      label: "Sticker Book",
      iconKey: "sticker-icon",
      onPress: () => this.scene.start("collection"),
    });
    new UIButton(this, 250, buttonY + buttonGap * 2, 320, 68, {
      label: "Badge Board",
      iconKey: "badge-icon",
      onPress: () => this.scene.start("badges"),
    });
    new UIButton(this, 250, buttonY + buttonGap * 3, 320, 68, {
      label: "Settings",
      iconKey: "speaker-icon",
      onPress: () => this.scene.start("settings"),
    });

    this.add.rectangle(845, 252, 700, 304, 0xfffbf5, 1).setStrokeStyle(5, 0x7e4e2b);
    this.add.text(560, 136, "How To Play", {
      fontFamily: "Trebuchet MS",
      fontSize: "32px",
      color: "#4a2d16",
      fontStyle: "bold",
    });
    const instructions = [
      "1. Tap a mail card to inspect it.",
      "2. Read or listen to the clues.",
      "3. Drag the item to the correct monster or town slot.",
      "4. Use the Mailroom Nudge only if you want an extra clue.",
      "5. Build streaks, earn badges, and collect stickers.",
    ].join("\n");
    this.add.text(560, 188, instructions, {
      fontFamily: "Trebuchet MS",
      fontSize: "21px",
      color: "#5f4327",
      wordWrap: { width: 590 },
      lineSpacing: 10,
    });

    new UIButton(this, 840, 424, 250, 56, {
      label: "Read Instructions",
      iconKey: "speaker-icon",
      fontSize: 22,
      onPress: () => {
        const success = this.readAloudManager.speak(instructions.replace(/\n/g, ". "));

        if (!success) {
          this.showTinyNote("Read-to-Me is unavailable in this browser right now.");
        }
      },
    });

    this.add.rectangle(845, 584, 700, 210, 0xfffbf5, 1).setStrokeStyle(5, 0x7e4e2b);
    this.add.text(560, 500, "Mailroom Progress", {
      fontFamily: "Trebuchet MS",
      fontSize: "32px",
      color: "#4a2d16",
      fontStyle: "bold",
    });

    const unlockedNeighborhoodNames = neighborhoods
      .filter((neighborhood) => save.progress.unlockedNeighborhoodIds.includes(neighborhood.id))
      .map((neighborhood) => neighborhood.name);

    const ownedCollectibles = save.progress.ownedCollectibleIds.length;
    const unlockedBadges = save.progress.unlockedBadgeIds.length;
    const latestSummary = save.progress.lastSummary
      ? "Your last shift was saved right here on this device."
      : "No mail has gone out yet. Start a shift to unlock your first sticker.";

    this.add.text(560, 542, `Neighborhoods open: ${unlockedNeighborhoodNames.length}/${neighborhoods.length}`, {
      fontFamily: "Trebuchet MS",
      fontSize: "23px",
      color: "#5f4327",
    });
    this.add.text(560, 576, `Badges earned: ${unlockedBadges}/${badges.length}`, {
      fontFamily: "Trebuchet MS",
      fontSize: "23px",
      color: "#5f4327",
    });
    this.add.text(560, 610, `Collection found: ${ownedCollectibles}/${collectibles.length}`, {
      fontFamily: "Trebuchet MS",
      fontSize: "23px",
      color: "#5f4327",
    });
    this.add.text(560, 642, unlockedNeighborhoodNames.join("  •  "), {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#7b5b43",
      wordWrap: { width: 620 },
    });
    this.add.text(560, 668, latestSummary, {
      fontFamily: "Trebuchet MS",
      fontSize: "16px",
      color: "#7b5b43",
      wordWrap: { width: 620 },
    });

    this.noteText = this.add.text(width / 2, height - 28, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#4a2d16",
      backgroundColor: "#fff3cd",
      padding: { left: 10, right: 10, top: 6, bottom: 6 },
    }).setOrigin(0.5).setVisible(false);
  }

  showTinyNote(message) {
    this.noteText.setText(message).setVisible(true);
    this.tweens.killTweensOf(this.noteText);
    this.noteText.alpha = 1;
    this.tweens.add({
      targets: this.noteText,
      delay: 2200,
      alpha: 0,
      duration: 600,
      onComplete: () => {
        this.noteText.setVisible(false);
      },
    });
  }
}
