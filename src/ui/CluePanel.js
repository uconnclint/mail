import Phaser from "phaser";
import { UIButton } from "./UIButton.js";

export class CluePanel extends Phaser.GameObjects.Container {
  constructor(scene, x, y, width, height, callbacks) {
    super(scene, x, y);
    this.panelWidth = width;
    this.panelHeight = height;

    this.shadow = scene.add.rectangle(8, 10, width - 4, height - 4, 0xa9622f, 0.18)
      .setOrigin(0.5)
      .setStrokeStyle(0, 0x000000, 0);
    this.background = scene.add.rectangle(0, 0, width - 6, height - 6, 0xfff8ed, 0.98)
      .setStrokeStyle(5, 0x7e4e2b)
      .setOrigin(0.5);
    this.texture = scene.add.tileSprite(0, 0, width - 24, height - 24, "paper-fiber")
      .setAlpha(0.32);
    this.headerBand = scene.add.rectangle(0, -height / 2 + 32, width - 26, 48, 0xf7d9a3)
      .setOrigin(0.5)
      .setStrokeStyle(0, 0x000000, 0);

    this.title = scene.add.text(-width / 2 + 32, -height / 2 + 28, "Mail Clues", {
      fontFamily: "Trebuchet MS",
      fontSize: "30px",
      fontStyle: "bold",
      color: "#4a2d16",
    });

    this.labelText = scene.add.text(-width / 2 + 32, -height / 2 + 78, "Select a delivery card to inspect it.", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#633f21",
      wordWrap: { width: width - 64 },
    });

    this.conditionText = scene.add.text(-width / 2 + 32, -height / 2 + 138, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#7e5e43",
      wordWrap: { width: width - 64 },
    });

    this.clueText = scene.add.text(-width / 2 + 32, -height / 2 + 178, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "20px",
      color: "#4a2d16",
      lineSpacing: 10,
      wordWrap: { width: width - 70 },
    });

    this.feedbackText = scene.add.text(-width / 2 + 32, height / 2 - 182, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#8c4c31",
      wordWrap: { width: width - 64 },
    });

    this.hintText = scene.add.text(-width / 2 + 32, height / 2 - 134, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#5c4a8d",
      wordWrap: { width: width - 64 },
    }).setVisible(false);

    this.readButton = new UIButton(scene, -width / 2 + 120, height / 2 - 54, 188, 56, {
      label: "Read to Me",
      iconKey: "speaker-icon",
      fontSize: 20,
      onPress: callbacks.onRead,
    });
    this.hintButton = new UIButton(scene, width / 2 - 120, height / 2 - 54, 188, 56, {
      label: "Mailroom Nudge",
      iconKey: "mail-icon",
      fontSize: 20,
      fillColor: 0xe4d2ff,
      hoverColor: 0xefe1ff,
      strokeColor: 0x6f54a7,
      onPress: callbacks.onHint,
    });

    this.add([
      this.shadow,
      this.background,
      this.texture,
      this.headerBand,
      this.title,
      this.labelText,
      this.conditionText,
      this.clueText,
      this.feedbackText,
      this.hintText,
      this.readButton,
      this.hintButton,
    ]);

    scene.add.existing(this);
  }

  setDelivery(delivery, roundConditionText) {
    if (!delivery) {
      this.labelText.setText("Select a delivery card to inspect it.");
      this.conditionText.setText(roundConditionText || "");
      this.clueText.setText("Tap a package on the left, then drag it to the correct mailbox or town slot.");
      this.hintText.setVisible(false);
      this.hintText.setText("");
      return;
    }

    this.labelText.setText(`${delivery.item.name}\n${delivery.label}`);
    this.conditionText.setText(roundConditionText);
    this.clueText.setText(delivery.clues.map((clue, index) => `${index + 1}. ${clue}`).join("\n"));
    this.hintText.setVisible(Boolean(delivery.hintUsed));
    this.hintText.setText(delivery.hintUsed ? `Hint: ${delivery.hint}` : "");
  }

  setFeedback(text, color = "#8c4c31") {
    this.feedbackText.setColor(color);
    this.feedbackText.setText(text || "");
  }

  showHint(text) {
    this.hintText.setVisible(true);
    this.hintText.setText(`Hint: ${text}`);
  }

  setHintDisabled(disabled) {
    this.hintButton.setDisabled(disabled);
  }
}
