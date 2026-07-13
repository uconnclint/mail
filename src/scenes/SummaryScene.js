import { badges, collectibles, neighborhoods } from "../data/index.js";
import { UIButton } from "../ui/UIButton.js";

function rewardIconKey(reward) {
  if (reward.category === "sticker") {
    return "sticker-icon";
  }

  if (reward.category === "badge") {
    return "badge-icon";
  }

  return "mail-icon";
}

export class SummaryScene extends Phaser.Scene {
  constructor() {
    super("summary");
  }

  init(data) {
    this.shift = data.shift;
    this.summary = data.summary;
    this.rewards = data.rewards;
  }

  create() {
    const { width, height } = this.scale;
    this.add.image(width / 2, height / 2, "town-bg").setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0xfff0d8, 0.44);

    if (this.rewards.newBadges.length > 0) {
      this.game.globals.audioManager.playCue("badge");
    }

    this.add.text(width / 2, 62, "Shift Summary", {
      fontFamily: "Trebuchet MS",
      fontSize: "44px",
      color: "#4a2d16",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.add.rectangle(300, 238, 470, 300, 0xfff7eb, 0.94).setStrokeStyle(5, 0x7e4e2b);
    this.add.text(96, 116, "Today’s Results", {
      fontFamily: "Trebuchet MS",
      fontSize: "32px",
      color: "#4a2d16",
      fontStyle: "bold",
    });

    const accuracy = this.summary.totalDeliveries > 0
      ? Math.round((this.summary.correct / this.summary.totalDeliveries) * 100)
      : 0;
    const results = [
      `Deliveries sorted: ${this.summary.correct}/${this.summary.totalDeliveries}`,
      `Accuracy: ${accuracy}%`,
      `Best streak: ${this.summary.maxStreak}`,
      `Hints used: ${this.summary.hintsUsed}`,
      `Read to Me taps: ${this.summary.readAloudUses}`,
      this.summary.perfectShift ? "Perfect shift! Every parcel landed cleanly." : "Mistakes were okay today. The town still got its mail.",
    ].join("\n");

    this.add.text(96, 164, results, {
      fontFamily: "Trebuchet MS",
      fontSize: "24px",
      color: "#5f4327",
      wordWrap: { width: 400 },
      lineSpacing: 14,
    });

    const visitedNames = neighborhoods
      .filter((neighborhood) => this.summary.neighborhoodIds.includes(neighborhood.id))
      .map((neighborhood) => neighborhood.name)
      .join("  •  ");

    this.add.text(96, 416, `Routes visited: ${visitedNames}`, {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#7b5b43",
      wordWrap: { width: 400 },
    });
    this.add.text(96, 452, this.rewards.saveLabel, {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#7b5b43",
      wordWrap: { width: 400 },
    });

    this.add.rectangle(880, 238, 620, 300, 0xfff7eb, 0.94).setStrokeStyle(5, 0x7e4e2b);
    this.add.text(620, 116, "New Rewards", {
      fontFamily: "Trebuchet MS",
      fontSize: "32px",
      color: "#4a2d16",
      fontStyle: "bold",
    });

    const rewardEntries = [
      ...this.rewards.newCollectibles.map((collectible) => ({ ...collectible, category: collectible.category })),
      ...this.rewards.newBadges.map((badge) => ({ ...badge, category: "badge" })),
    ];

    if (rewardEntries.length === 0) {
      this.add.text(620, 212, "No brand-new rewards this time, but your progress still saved locally and your next shift can unlock more.", {
        fontFamily: "Trebuchet MS",
        fontSize: "24px",
        color: "#5f4327",
        wordWrap: { width: 520 },
      });
    } else {
      rewardEntries.slice(0, 4).forEach((reward, index) => {
        const row = Math.floor(index / 2);
        const column = index % 2;
        const cardX = 760 + column * 250;
        const cardY = 214 + row * 110;

        this.add.rectangle(cardX, cardY, 228, 96, 0xfffcf5, 0.96).setStrokeStyle(4, 0x7e4e2b);
        this.add.image(cardX - 84, cardY - 18, rewardIconKey(reward))
          .setDisplaySize(34, 34)
          .setTint(reward.category === "badge" ? 0xf4a93e : reward.category === "sticker" ? 0xde6fa1 : 0x5f9dd9);
        this.add.text(cardX - 58, cardY - 32, reward.name, {
          fontFamily: "Trebuchet MS",
          fontSize: "17px",
          color: "#4a2d16",
          fontStyle: "bold",
          wordWrap: { width: 146 },
        });
        this.add.text(cardX - 58, cardY + 6, reward.description || reward.unlockHint || "New reward!", {
          fontFamily: "Trebuchet MS",
          fontSize: "13px",
          color: "#6d5036",
          wordWrap: { width: 146 },
        });
      });
    }

    this.add.rectangle(880, 512, 620, 188, 0xfff7eb, 0.94).setStrokeStyle(5, 0x7e4e2b);
    this.add.text(620, 434, "What Opened Up", {
      fontFamily: "Trebuchet MS",
      fontSize: "32px",
      color: "#4a2d16",
      fontStyle: "bold",
    });

    const unlockedText = this.rewards.unlockedNeighborhood
      ? `${this.rewards.unlockedNeighborhood.name} is now on the route board.\n${this.rewards.unlockedNeighborhood.tone}`
      : "All current neighborhoods are already unlocked. Time to chase more badges and fill the sticker book.";

    this.add.text(620, 486, unlockedText, {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#5f4327",
      wordWrap: { width: 530 },
      lineSpacing: 12,
    });

    new UIButton(this, 214, 620, 230, 62, {
      label: "Another Shift",
      iconKey: "package-icon",
      fillColor: 0xfad89b,
      hoverColor: 0xffe6b8,
      onPress: () => this.scene.start("game"),
    });
    new UIButton(this, 470, 620, 210, 62, {
      label: "Main Menu",
      onPress: () => this.scene.start("menu"),
    });
    new UIButton(this, 912, 620, 220, 62, {
      label: "Sticker Book",
      iconKey: "sticker-icon",
      onPress: () => this.scene.start("collection"),
    });
    new UIButton(this, 1160, 620, 200, 62, {
      label: "Badge Board",
      iconKey: "badge-icon",
      onPress: () => this.scene.start("badges"),
    });
  }
}
