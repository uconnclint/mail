import Phaser from "phaser";
import { gameConfig } from "./config/gameConfig.js";
import "./styles/main.css";
import { SaveManager } from "./systems/SaveManager.js";
import { AudioManager } from "./systems/AudioManager.js";
import { ReadAloudManager } from "./systems/ReadAloudManager.js";
import { CaseGenerator } from "./systems/CaseGenerator.js";

const saveManager = new SaveManager();
// AudioManager/ReadAloudManager no longer take saveManager — their
// enabled-flag/rate settings are backed by CE.settings directly now
// (see engine-bridge.js + each class's own file), not by SaveManager.
const audioManager = new AudioManager();
const readAloudManager = new ReadAloudManager();
const caseGenerator = new CaseGenerator();

const game = new Phaser.Game(gameConfig);

game.globals = {
  saveManager,
  audioManager,
  readAloudManager,
  caseGenerator,
};

window.addEventListener("pointerdown", () => {
  audioManager.unlock();
}, { once: true });

window.addEventListener("beforeunload", () => {
  readAloudManager.stop();
});
