import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../config/gameConfig.js";
import { UIButton } from "../ui/UIButton.js";
import { CluePanel } from "../ui/CluePanel.js";
import { DropZone } from "../ui/DropZone.js";

const BOARD_POSITIONS = [
  { x: 780, y: 220 },
  { x: 1080, y: 220 },
  { x: 780, y: 448 },
  { x: 1080, y: 448 },
  { x: 930, y: 334 },
];

export class GameScene extends Phaser.Scene {
  constructor() {
    super("game");
  }

  create() {
    this.saveManager = this.game.globals.saveManager;
    this.audioManager = this.game.globals.audioManager;
    this.readAloudManager = this.game.globals.readAloudManager;
    this.caseGenerator = this.game.globals.caseGenerator;

    const saveSnapshot = this.saveManager.getSnapshot();
    this.shift = this.caseGenerator.generateShift(saveSnapshot);
    this.saveManager.startShift();

    this.state = {
      roundIndex: 0,
      selectedDeliveryId: null,
      currentStreak: 0,
      maxStreak: 0,
      correct: 0,
      incorrect: 0,
      hintsUsed: 0,
      readAloudUses: 0,
      hardCasesSolved: 0,
      mistakeHappened: false,
      recoveryStreak: 0,
      recoveredAfterMistake: false,
      weatherCaseSolved: false,
      archetypeCounts: {
        direct_match: 0,
        elimination: 0,
        contradiction: 0,
        cause_effect: 0,
        sequence: 0,
        multi_clue: 0,
      },
      perfectArchetypes: {},
      neighborhoodIds: new Set(),
    };

    this.deliveryCards = [];
    this.dropZones = [];

    this.createBackground();
    this.createHud();
    this.loadRound(0);
  }

  createBackground() {
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, "mailroom-bg").setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xffefdd, 0.38);
    this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, "paper-fiber").setAlpha(0.12);
  }

  createHud() {
    this.add.rectangle(GAME_WIDTH / 2, 52, GAME_WIDTH - 42, 84, 0xfff5e6, 0.96).setStrokeStyle(5, 0x7e4e2b);
    this.add.text(40, 28, "Daily Shift", {
      fontFamily: "Trebuchet MS",
      fontSize: "30px",
      color: "#4a2d16",
      fontStyle: "bold",
    });
    this.routeText = this.add.text(40, 64, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#6d5036",
    });
    this.conditionChip = this.add.rectangle(640, 52, 420, 56, 0xf8dfab).setStrokeStyle(4, 0x7e4e2b);
    this.conditionText = this.add.text(640, 52, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#4a2d16",
      fontStyle: "bold",
      wordWrap: { width: 380 },
      align: "center",
    }).setOrigin(0.5);
    this.streakText = this.add.text(1010, 30, "Streak: 0", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#4a2d16",
      fontStyle: "bold",
    });
    this.saveText = this.add.text(1010, 62, this.saveManager.getLastSavedLabel(), {
      fontFamily: "Trebuchet MS",
      fontSize: "16px",
      color: "#6b4f38",
    });

    new UIButton(this, 1172, 52, 180, 56, {
      label: "Main Menu",
      fontSize: 22,
      onPress: () => {
        this.readAloudManager.stop();
        this.scene.start("menu");
      },
    });

    this.cluePanel = new CluePanel(this, 246, 286, 420, 408, {
      onRead: () => this.readSelectedDelivery(),
      onHint: () => this.useHint(),
    });

    this.add.rectangle(640, 632, 1180, 148, 0xfff7eb, 0.94).setStrokeStyle(5, 0x7e4e2b);
    this.add.text(92, 560, "Today's Tray", {
      fontFamily: "Trebuchet MS",
      fontSize: "28px",
      color: "#4a2d16",
      fontStyle: "bold",
    });
    this.add.text(92, 594, "Tap a card to inspect it, or drag it to the correct spot.", {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#6b4f38",
    });

    this.roundMessageText = this.add.text(930, 590, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "20px",
      color: "#6b4f38",
      wordWrap: { width: 500 },
      align: "center",
    }).setOrigin(0.5);
  }

  loadRound(roundIndex) {
    this.state.roundIndex = roundIndex;
    this.currentRound = this.shift.rounds[roundIndex];
    this.state.neighborhoodIds.add(this.currentRound.neighborhoodId);
    this.clearRoundObjects();

    this.routeText.setText(`Round ${roundIndex + 1} of ${this.shift.rounds.length} • ${this.currentRound.neighborhoodName}`);
    this.conditionText.setText(this.currentRound.conditionText);
    this.roundMessageText.setText(this.currentRound.themeText);

    this.createDropZones();
    this.createDeliveryCards();
    this.selectNextUndeliveredCard();
  }

  clearRoundObjects() {
    this.deliveryCards.forEach((card) => card.destroy());
    this.dropZones.forEach((dropZone) => dropZone.destroy());
    this.deliveryCards = [];
    this.dropZones = [];
    this.cluePanel.setFeedback("");
  }

  createDropZones() {
    const positions = BOARD_POSITIONS.slice(0, this.currentRound.boardTargets.length);

    this.currentRound.boardTargets.forEach((target, index) => {
      const position = positions[index] || positions[positions.length - 1];
      const dropZone = new DropZone(this, position.x, position.y, 248, 190, target);
      this.dropZones.push(dropZone);
    });
  }

  createDeliveryCards() {
    const count = this.currentRound.deliveries.length;
    const startX = count === 1 ? 640 : 170;
    const endX = count === 1 ? 640 : 1110;

    this.currentRound.deliveries.forEach((delivery, index) => {
      const x = count === 1 ? 640 : Phaser.Math.Linear(startX, endX, index / (count - 1));
      const card = this.buildDeliveryCard(x, 632, 208, 110, delivery);
      this.deliveryCards.push(card);
    });
  }

  buildDeliveryCard(x, y, width, height, delivery) {
    const card = this.add.container(x, y);
    const shadow = this.add.rectangle(4, 8, width, height, 0x9c673c, 0.25).setOrigin(0.5);
    const selection = this.add.rectangle(0, 0, width + 12, height + 12, 0xffdb7c, 0.25)
      .setOrigin(0.5)
      .setStrokeStyle(4, 0xffc63d)
      .setVisible(false);
    const panel = this.add.rectangle(0, 0, width, height, 0xfffcf7).setOrigin(0.5).setStrokeStyle(4, 0x7e4e2b);
    const iconKey = delivery.kind === "letter" ? "mail-icon" : "package-icon";
    const iconTint = delivery.kind === "letter" ? 0x5f9dd9 : 0xd98b4f;
    const icon = this.add.image(-width / 2 + 34, -24, iconKey).setDisplaySize(34, 34).setTint(iconTint);
    const title = this.add.text(-width / 2 + 62, -height / 2 + 14, delivery.item.name, {
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      color: "#4a2d16",
      fontStyle: "bold",
      lineSpacing: 2,
      wordWrap: { width: width - 74 },
      maxLines: 2,
    });
    const label = this.add.text(-width / 2 + 16, 18, delivery.label, {
      fontFamily: "Trebuchet MS",
      fontSize: "14px",
      color: "#6d5036",
      wordWrap: { width: width - 28 },
      maxLines: 2,
    });
    const dragHandle = this.add.zone(0, 0, width, height).setOrigin(0.5);
    dragHandle.setInteractive({ useHandCursor: true });

    card.add([shadow, selection, panel, icon, title, label, dragHandle]);
    this.input.setDraggable(dragHandle);

    card.delivery = delivery;
    card.selection = selection;
    card.homeX = x;
    card.homeY = y;
    card.panel = panel;
    card.shadow = shadow;
    card.icon = icon;
    card.dragHandle = dragHandle;

    dragHandle.on("pointerdown", () => {
      if (!delivery.delivered) {
        this.selectDelivery(delivery.id);
      }
    });

    dragHandle.on("dragstart", (pointer) => {
      if (delivery.delivered) {
        return;
      }

      this.audioManager.playCue("pickup");
      this.selectDelivery(delivery.id);
      card.dragOffsetX = pointer.x - card.x;
      card.dragOffsetY = pointer.y - card.y;
      card.setDepth(10);
      card.shadow.alpha = 0.38;
      this.dropZones.forEach((dropZone) => dropZone.setHighlighted(true));
    });

    dragHandle.on("drag", (pointer) => {
      if (delivery.delivered) {
        return;
      }

      card.x = pointer.x - (card.dragOffsetX || 0);
      card.y = pointer.y - (card.dragOffsetY || 0);
      this.updateDropZoneHighlights(pointer.x, pointer.y);
    });

    dragHandle.on("dragend", (pointer) => {
      if (delivery.delivered) {
        return;
      }

      card.dragOffsetX = 0;
      card.dragOffsetY = 0;

      const dropZone = this.dropZones.find((zone) => zone.containsPoint(pointer.x, pointer.y));
      this.dropZones.forEach((zone) => zone.setHighlighted(false));
      card.setDepth(0);
      card.shadow.alpha = 0.25;

      if (!dropZone) {
        this.audioManager.playCue("drop");
        this.returnCardHome(card);
        return;
      }

      this.handleDrop(card, dropZone);
    });

    return card;
  }

  updateDropZoneHighlights(x, y) {
    this.dropZones.forEach((zone) => {
      zone.setHighlighted(zone.containsPoint(x, y));
    });
  }

  selectDelivery(deliveryId) {
    this.state.selectedDeliveryId = deliveryId;
    const selectedCard = this.deliveryCards.find((card) => card.delivery.id === deliveryId);

    this.deliveryCards.forEach((card) => {
      card.selection.setVisible(card.delivery.id === deliveryId && !card.delivery.delivered);
      card.panel.setFillStyle(card.delivery.id === deliveryId ? 0xfff8e9 : 0xfffcf7);
    });

    this.cluePanel.setDelivery(selectedCard?.delivery, this.currentRound.conditionText);
    this.cluePanel.setHintDisabled(!selectedCard || selectedCard.delivery.hintUsed || selectedCard.delivery.delivered);
  }

  selectNextUndeliveredCard() {
    const nextCard = this.deliveryCards.find((card) => !card.delivery.delivered);
    this.selectDelivery(nextCard?.delivery.id || null);
  }

  getSelectedDelivery() {
    return this.deliveryCards.find((card) => card.delivery.id === this.state.selectedDeliveryId)?.delivery || null;
  }

  useHint() {
    const delivery = this.getSelectedDelivery();

    if (!delivery || delivery.hintUsed || delivery.delivered) {
      return;
    }

    delivery.hintUsed = true;
    this.state.hintsUsed += 1;
    this.cluePanel.showHint(delivery.hint);
    this.cluePanel.setHintDisabled(true);
    this.cluePanel.setFeedback("The mailroom nudge gave you one extra clue.", "#5c4a8d");
  }

  readSelectedDelivery() {
    const delivery = this.getSelectedDelivery();

    if (!delivery) {
      return;
    }

    const text = [
      `${delivery.item.name}.`,
      delivery.label,
      this.currentRound.conditionText,
      ...delivery.clues,
      delivery.hintUsed ? `Hint: ${delivery.hint}` : "",
    ].filter(Boolean).join(" ");

    const spoke = this.readAloudManager.speak(text);
    this.state.readAloudUses += spoke ? 1 : 0;

    if (!spoke) {
      this.cluePanel.setFeedback("Read-to-Me is unavailable here, but the clue card still has everything you need.");
    }
  }

  handleDrop(card, dropZone) {
    const delivery = card.delivery;

    if (delivery.prerequisiteDeliveryId && !this.isDeliveryComplete(delivery.prerequisiteDeliveryId)) {
      delivery.attempts += 1;
      this.state.incorrect += 1;
      this.state.currentStreak = 0;
      this.state.mistakeHappened = true;
      this.state.recoveryStreak = 0;
      this.audioManager.playCue("incorrect");
      dropZone.flashResult(false);
      this.cluePanel.setFeedback(delivery.prerequisiteText || "This one has to go after another delivery first.", "#a33b2f");
      this.returnCardHome(card);
      this.updateHud();
      return;
    }

    if (dropZone.target.id === delivery.correctDestinationId) {
      this.resolveCorrectDrop(card, dropZone);
    } else {
      delivery.attempts += 1;
      this.state.incorrect += 1;
      this.state.currentStreak = 0;
      this.state.mistakeHappened = true;
      this.state.recoveryStreak = 0;
      this.audioManager.playCue("incorrect");
      dropZone.flashResult(false);
      this.cluePanel.setFeedback("That stop does not fit all the clues yet. Try another mailbox or slot.", "#a33b2f");

      if (delivery.attempts >= 2 && !delivery.hintUsed) {
        this.cluePanel.setFeedback("That stop does not fit all the clues yet. The Mailroom Nudge can help if you want it.", "#a33b2f");
      }

      this.returnCardHome(card, true);
      this.updateHud();
    }
  }

  resolveCorrectDrop(card, dropZone) {
    const delivery = card.delivery;
    delivery.delivered = true;
    this.state.correct += 1;
    this.state.currentStreak += 1;
    this.state.maxStreak = Math.max(this.state.maxStreak, this.state.currentStreak);
    this.state.archetypeCounts[delivery.archetype] += 1;

    if (delivery.attempts === 0) {
      this.state.perfectArchetypes[delivery.archetype] = (this.state.perfectArchetypes[delivery.archetype] || 0) + 1;
    }

    if (delivery.difficulty >= 3) {
      this.state.hardCasesSolved += 1;
    }

    if (delivery.archetype === "cause_effect" && ["wet", "windy", "rainy", "stormwatch"].includes(this.currentRound.condition)) {
      this.state.weatherCaseSolved = true;
    }

    if (this.state.mistakeHappened) {
      this.state.recoveryStreak += 1;

      if (this.state.recoveryStreak >= 3) {
        this.state.recoveredAfterMistake = true;
      }
    }

    this.audioManager.playCue("correct");
    dropZone.flashResult(true);
    this.cluePanel.setFeedback(delivery.explanation, "#2b6a45");
    card.dragHandle.disableInteractive();

    this.tweens.add({
      targets: card,
      x: dropZone.x,
      y: dropZone.y,
      scale: 0.2,
      alpha: 0,
      duration: 280,
      ease: "Cubic.easeIn",
      onComplete: () => {
        card.setVisible(false);
      },
    });

    this.updateHud();

    if (this.currentRound.deliveries.every((entry) => entry.delivered)) {
      this.time.delayedCall(340, () => this.finishRound());
    } else {
      this.selectNextUndeliveredCard();
    }
  }

  returnCardHome(card, shake = false) {
    this.tweens.add({
      targets: card,
      x: card.homeX,
      y: card.homeY,
      duration: 240,
      ease: shake ? "Bounce.easeOut" : "Sine.easeOut",
    });
  }

  isDeliveryComplete(deliveryId) {
    return this.currentRound.deliveries.some((delivery) => delivery.id === deliveryId && delivery.delivered);
  }

  updateHud() {
    this.streakText.setText(`Streak: ${this.state.currentStreak}  •  Best: ${this.state.maxStreak}`);
  }

  finishRound() {
    const isLastRound = this.state.roundIndex >= this.shift.rounds.length - 1;
    const title = isLastRound ? "Shift Wrapped!" : "Route Cleared!";
    const body = isLastRound
      ? "Every route in this shift is sorted. Let's stamp the summary board."
      : `${this.currentRound.neighborhoodName} is all set. The next route cart is ready.`;

    this.showOverlay(title, body, isLastRound ? "See Summary" : "Next Route", () => {
      if (isLastRound) {
        this.finishShift();
      } else {
        this.loadRound(this.state.roundIndex + 1);
      }
    });
  }

  showOverlay(title, body, buttonLabel, onPress) {
    this.overlayBackdrop?.destroy();
    this.overlayCard?.destroy();

    this.overlayBackdrop = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x4f311b, 0.48)
      .setDepth(30);
    this.overlayCard = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(31);

    const panel = this.add.rectangle(0, 0, 540, 280, 0xfff7eb).setStrokeStyle(5, 0x7e4e2b);
    const header = this.add.text(0, -72, title, {
      fontFamily: "Trebuchet MS",
      fontSize: "38px",
      color: "#4a2d16",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 460 },
    }).setOrigin(0.5);
    const copy = this.add.text(0, -6, body, {
      fontFamily: "Trebuchet MS",
      fontSize: "24px",
      color: "#5f4327",
      align: "center",
      wordWrap: { width: 460 },
    }).setOrigin(0.5);
    const button = new UIButton(this, 0, 84, 240, 60, {
      label: buttonLabel,
      fillColor: 0xfad89b,
      hoverColor: 0xffe6b8,
      onPress: () => {
        this.overlayBackdrop.destroy();
        this.overlayCard.destroy();
        this.overlayBackdrop = null;
        this.overlayCard = null;
        onPress();
      },
    });

    this.overlayCard.add([panel, header, copy, button]);
  }

  finishShift() {
    this.readAloudManager.stop();

    const summary = {
      totalDeliveries: this.shift.totalDeliveries,
      correct: this.state.correct,
      incorrect: this.state.incorrect,
      maxStreak: this.state.maxStreak,
      hintsUsed: this.state.hintsUsed,
      readAloudUses: this.state.readAloudUses,
      perfectShift: this.state.incorrect === 0,
      hardCasesSolved: this.state.hardCasesSolved,
      archetypeCounts: this.state.archetypeCounts,
      perfectArchetypes: this.state.perfectArchetypes,
      weatherCaseSolved: this.state.weatherCaseSolved,
      recoveredAfterMistake: this.state.recoveredAfterMistake,
      neighborhoodIds: [...this.state.neighborhoodIds],
    };

    const rewards = this.saveManager.applyShiftResults(summary);
    this.scene.start("summary", {
      shift: this.shift,
      summary,
      rewards,
    });
  }
}
