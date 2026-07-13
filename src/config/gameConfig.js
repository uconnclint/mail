import Phaser from "phaser";
import { LoadingScene } from "../scenes/LoadingScene.js";
import { TitleScene } from "../scenes/TitleScene.js";
import { MenuScene } from "../scenes/MenuScene.js";
import { GameScene } from "../scenes/GameScene.js";
import { SummaryScene } from "../scenes/SummaryScene.js";
import { BadgeScene } from "../scenes/BadgeScene.js";
import { CollectionScene } from "../scenes/CollectionScene.js";
import { SettingsScene } from "../scenes/SettingsScene.js";

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const gameConfig = {
  type: Phaser.AUTO,
  parent: "game-root",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#f7ead8",
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: false,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    min: {
      width: 960,
      height: 540,
    },
    max: {
      width: 1600,
      height: 900,
    },
  },
  input: {
    activePointers: 3,
  },
  scene: [
    LoadingScene,
    TitleScene,
    MenuScene,
    GameScene,
    SummaryScene,
    BadgeScene,
    CollectionScene,
    SettingsScene,
  ],
};
