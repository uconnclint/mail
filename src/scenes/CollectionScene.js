import { collectibles } from "../data/index.js";
import { UIButton } from "../ui/UIButton.js";

const CATEGORY_MAP = [
  { id: "all", label: "All" },
  { id: "sticker", label: "Stickers" },
  { id: "stamp", label: "Stamps" },
  { id: "vehicle", label: "Vehicles" },
  { id: "mail-item", label: "Mail" },
];

function cardIconKey(collectible) {
  if (collectible.category === "sticker") {
    return "sticker-icon";
  }

  if (collectible.category === "stamp") {
    return "badge-icon";
  }

  return collectible.category === "vehicle" ? "package-icon" : "mail-icon";
}

export class CollectionScene extends Phaser.Scene {
  constructor() {
    super("collection");
  }

  create() {
    this.saveManager = this.game.globals.saveManager;
    this.save = this.saveManager.getSnapshot();
    this.selectedCategory = "all";
    this.pageIndex = 0;
    this.collectionCards = [];
    const { width, height } = this.scale;

    this.add.image(width / 2, height / 2, "mailroom-bg").setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0xffeed6, 0.42);
    this.add.text(width / 2, 54, "Sticker Book", {
      fontFamily: "Trebuchet MS",
      fontSize: "44px",
      color: "#4a2d16",
      fontStyle: "bold",
    }).setOrigin(0.5);

    CATEGORY_MAP.forEach((category, index) => {
      new UIButton(this, 178 + index * 184, 116, 162, 52, {
        label: category.label,
        fontSize: 20,
        fillColor: category.id === "all" ? 0xfad89b : 0xfff7eb,
        onPress: () => {
          this.selectedCategory = category.id;
          this.pageIndex = 0;
          this.renderCollection();
        },
      });
    });

    this.progressText = this.add.text(110, 168, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#5f4327",
    });
    this.pageText = this.add.text(1110, 168, "", {
      fontFamily: "Trebuchet MS",
      fontSize: "22px",
      color: "#5f4327",
    }).setOrigin(1, 0);

    this.prevButton = new UIButton(this, 184, 660, 170, 56, {
      label: "Previous",
      onPress: () => {
        this.pageIndex = Math.max(0, this.pageIndex - 1);
        this.renderCollection();
      },
    });
    this.nextButton = new UIButton(this, 1098, 660, 170, 56, {
      label: "Next",
      onPress: () => {
        this.pageIndex += 1;
        this.renderCollection();
      },
    });
    new UIButton(this, 640, 660, 210, 56, {
      label: "Back To Menu",
      onPress: () => this.scene.start("menu"),
    });

    this.renderCollection();
  }

  getFilteredCollectibles() {
    if (this.selectedCategory === "all") {
      return collectibles;
    }

    return collectibles.filter((collectible) => collectible.category === this.selectedCategory);
  }

  renderCollection() {
    const filtered = this.getFilteredCollectibles();
    const owned = new Set(this.save.progress.ownedCollectibleIds);
    const pageSize = 8;
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    this.pageIndex = Phaser.Math.Clamp(this.pageIndex, 0, pageCount - 1);
    const pageItems = filtered.slice(this.pageIndex * pageSize, this.pageIndex * pageSize + pageSize);

    this.collectionCards.forEach((entry) => entry.destroy());
    this.collectionCards = [];

    pageItems.forEach((collectible, index) => {
      const column = index % 4;
      const row = Math.floor(index / 4);
      const x = 214 + column * 284;
      const y = 286 + row * 220;
      const unlocked = owned.has(collectible.id);

      const panel = this.add.rectangle(x, y, 240, 190, unlocked ? 0xfff7eb : 0xefe5d9, 0.96).setStrokeStyle(4, 0x7e4e2b);
      const icon = this.add.image(x, y - 58, cardIconKey(collectible))
        .setDisplaySize(44, 44)
        .setTint(unlocked ? 0xf08d5a : 0xb2a08f);
      const title = this.add.text(x, y - 18, unlocked ? collectible.name : "Mystery Spot", {
        fontFamily: "Trebuchet MS",
        fontSize: "19px",
        color: "#4a2d16",
        fontStyle: "bold",
        wordWrap: { width: 196 },
        align: "center",
      }).setOrigin(0.5, 0);
      const detail = this.add.text(x, y + 34, unlocked ? collectible.description : collectible.unlockHint, {
        fontFamily: "Trebuchet MS",
        fontSize: "15px",
        color: unlocked ? "#6d5036" : "#7b5b43",
        wordWrap: { width: 194 },
        align: "center",
      }).setOrigin(0.5, 0);

      this.collectionCards.push(panel, icon, title, detail);
    });

    const ownedInCategory = filtered.filter((collectible) => owned.has(collectible.id)).length;
    this.progressText.setText(`${CATEGORY_MAP.find((category) => category.id === this.selectedCategory).label}: ${ownedInCategory}/${filtered.length}`);
    this.pageText.setText(`Page ${this.pageIndex + 1}/${pageCount}`);
    this.prevButton.setDisabled(this.pageIndex === 0);
    this.nextButton.setDisabled(this.pageIndex >= pageCount - 1);
  }
}
