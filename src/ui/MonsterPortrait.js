import Phaser from "phaser";

const PALETTE = [0x7fd6d3, 0xf08d5a, 0xf6d45c, 0xa887f5, 0x89d26f, 0xf47ba3, 0x59b7ff];

function hashId(input) {
  return [...input].reduce((total, char) => total + char.charCodeAt(0), 0);
}

export class MonsterPortrait extends Phaser.GameObjects.Container {
  constructor(scene, x, y, size, monster) {
    super(scene, x, y);

    const hash = hashId(monster.id || monster.name);
    const color = PALETTE[hash % PALETTE.length];
    const accent = PALETTE[(hash + 3) % PALETTE.length];
    const body = scene.add.graphics();

    body.fillStyle(0x000000, 0.18);
    body.fillEllipse(4, size * 0.1, size * 0.9, size * 0.82);

    body.fillStyle(color, 1);
    body.fillEllipse(0, 0, size * 0.9, size * 0.82);
    body.fillStyle(accent, 0.55);
    body.fillEllipse(0, size * 0.08, size * 0.52, size * 0.34);
    body.fillStyle(0xffffff, 1);
    body.fillCircle(-size * 0.16, -size * 0.1, size * 0.11);
    body.fillCircle(size * 0.16, -size * 0.1, size * 0.11);
    body.fillStyle(0x1a1010, 1);
    body.fillCircle(-size * 0.16, -size * 0.08, size * 0.04);
    body.fillCircle(size * 0.16, -size * 0.08, size * 0.04);

    if (hash % 3 === 0) {
      body.fillStyle(accent, 1);
      body.fillTriangle(-size * 0.28, -size * 0.24, -size * 0.1, -size * 0.42, -size * 0.02, -size * 0.16);
      body.fillTriangle(size * 0.28, -size * 0.24, size * 0.1, -size * 0.42, size * 0.02, -size * 0.16);
    } else if (hash % 3 === 1) {
      body.fillStyle(accent, 1);
      body.fillEllipse(-size * 0.32, -size * 0.08, size * 0.18, size * 0.28);
      body.fillEllipse(size * 0.32, -size * 0.08, size * 0.18, size * 0.28);
    }

    const smile = scene.add.graphics();
    smile.lineStyle(4, 0x523126, 1);
    smile.beginPath();
    smile.arc(0, size * 0.08, size * 0.16, Phaser.Math.DegToRad(15), Phaser.Math.DegToRad(165), false);
    smile.strokePath();
    const initials = scene.add.text(0, size * 0.28, monster.name.split(" ").map((part) => part[0]).join(""), {
      fontFamily: "Trebuchet MS",
      fontSize: `${Math.round(size * 0.22)}px`,
      color: "#fffdf7",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.add([body, smile, initials]);
    scene.add.existing(this);
  }
}
