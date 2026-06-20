/**
 * SODA SORT - HTML5 Phaser 3
 * FINAL CLEAN WORKING VERSION
 */

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }
    preload() { preload.call(this); }
    create() { create.call(this); }
}

let currentLevel = 1;
let cansPerLevel = 3;
let totalStars = 0;

let lastLevelFlavors = null; // keeps same cans when restarting same level

const FLAVOR_POOL = [
  "peach", "tomatoe", "lemon",
  "1_can", "2_can", "3_can", "4_can", "5_can", "6_can",
  "7_can", "8_can", "9_can", "10_can"
];

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#000000",
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [GameScene, TransitionScene, GameOverScene]
};

const game = new Phaser.Game(config);

/* =======================
   PRELOAD
======================= */

function preload() {

  this.load.image("bg", "background/play_bg.png");
  this.load.image("star", "background/star.png");

  FLAVOR_POOL.forEach(flavor =>
    this.load.image(flavor, `assets/${flavor}.png`)
  );

  // SOUNDS
  this.load.audio("snap", "sounds/can-tap.wav");
  this.load.audio("wrong2", "sounds/wrong2.wav");
  this.load.audio("perfect", "sounds/quick-win.wav");
  this.load.audio("levelup", "sounds/new-character-reveal.wav");
  this.load.audio("gameover", "sounds/game-over-213.wav");
  this.load.audio("starcollect", "sounds/gold-star-prize.wav");

}

/* =======================
   TIME CALC
======================= */

function calculateLevelTime(canCount) {
  const baseTime = 15;
  const perCanTime = 5;
  return baseTime + (canCount * perCanTime);
}

/* =======================
   CREATE
======================= */

function create() {

  this.input.removeAllListeners();
  this.cans = [];
  this.timeLeft = calculateLevelTime(cansPerLevel);
  this.isLevelComplete = false;

  const centerX = GAME_WIDTH / 2;
  const centerY = 220;

  this.add.image(centerX, GAME_HEIGHT / 2, "bg")
    .setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

  const hudStyle = {
    fontFamily: '"Arial Black", sans-serif',
    fontSize: '24px',
    fill: '#fff',
    stroke: '#000',
    strokeThickness: 5
  };

  this.add.text(30, 25, `ROUND ${currentLevel}`, hudStyle);

  this.timerText = this.add.text(
    GAME_WIDTH - 30, 25,
    `⏱ ${this.timeLeft}`, hudStyle
  ).setOrigin(1, 0);

  this.starIcon = this.add.image(centerX - 60, 40, "star")
    .setScale(0.05);

  this.starCounterText = this.add.text(
    centerX - 35, 25,
    `STARS: ${totalStars}`, hudStyle
  ).setOrigin(0, 0);

  let roundFlavors;

if (lastLevelFlavors) {
  // retrying same level -> keep same cans
  roundFlavors = [...lastLevelFlavors];
} else {
  // new level -> generate and remember
  roundFlavors = Phaser.Utils.Array
    .Shuffle([...FLAVOR_POOL])
    .slice(0, cansPerLevel);

  lastLevelFlavors = [...roundFlavors];
}


  this.levelTarget = Array.from({ length: cansPerLevel }, (_, i) => i);

  const gap = cansPerLevel > 4 ? 115 : 150;
  const totalWidth = (cansPerLevel - 1) * gap;
  const startX = centerX - (totalWidth / 2);

  let spawnIds = [...this.levelTarget]
    .sort(() => Math.random() - 0.5);

  /* =======================
     SPAWN WITH POP EFFECT
  ======================= */

  spawnIds.forEach((id, i) => {

  const finalScale = cansPerLevel > 4 ? 0.20 : 0.25;

    const can = this.add.image(
      startX + (i * gap),
      centerY,
      roundFlavors[id]
    )
      .setInteractive({ draggable: true, useHandCursor: true })
      .setScale(0)
      .setDepth(10);

    can.id = id;
    this.cans.push(can);

    this.tweens.add({
      targets: can,
      scale: finalScale,
      duration: 400,
      delay: i * 120,
      ease: 'Back.out'
    });
  });

  /* =======================
     DRAG
  ======================= */

  this.input.on("drag", (p, obj, dx) => {
    if (this.isLevelComplete) return;
    obj.setDepth(15);
    obj.x = Phaser.Math.Clamp(dx, startX - 20, startX + totalWidth + 20);
  });

  this.input.on("dragend", (p, obj) => {

    this.sound.play("snap", { volume: 0.4 });

    obj.setDepth(10);

    this.cans.sort((a, b) => a.x - b.x);

    this.cans.forEach((can, i) => {
      this.tweens.add({
        targets: can,
        x: startX + (i * gap),
        duration: 250,
        ease: 'Back.out'
      });
    });
  });

  /* =======================
     CHECK BUTTON
  ======================= */

  this.checkBtn = createGlossyButton(
    this,
    centerX,
    GAME_HEIGHT - 75,
    "CHECK",
    () => checkResult(this)
  );

  this.resultText = this.add.text(
    centerX,
    GAME_HEIGHT - 148,
    "",
    {
      fontFamily: '"Arial Black", sans-serif',
      fontSize: "32px",
      stroke: "#000",
      strokeThickness: 8
    }
  ).setOrigin(0.5).setAlpha(0);

  /* =======================
     TIMER
  ======================= */

  this.timerEvent = this.time.addEvent({
    delay: 1000,
    callback: () => {

      if (this.isLevelComplete) {
        this.timerEvent.remove(false);
        return;
      }

      this.timeLeft--;
      this.timerText.setText(`⏱ ${this.timeLeft}`);

      if (this.timeLeft <= 0) {

  // ✅ remember where player failed
  lostLevel = currentLevel;
  lostCansPerLevel = cansPerLevel;

  this.isLevelComplete = true;
  this.timerEvent.remove(false);

  this.scene.start('GameOverScene');
}

    },
    loop: true
  });
}

/* =======================
   CHECK RESULT
======================= */

function checkResult(scene) {

  if (scene.isLevelComplete) return;

  let correct = 0;

  scene.cans.forEach((can, i) => {
    if (can.id === scene.levelTarget[i]) correct++;
  });

  if (correct === cansPerLevel) {

    scene.sound.play("perfect", { volume: 0.6 });

    scene.isLevelComplete = true;

    // ⭐ ADD THIS BACK
    const reward = currentLevel * 5;
    animateStarCollection(scene, reward);

    scene.resultText
      .setAlpha(1)
      .setScale(0.5)
      .setText(`PERFECT!`)
      .setFill("#00ff00");

    scene.cameras.main.shake(200, 0.01);

   scene.time.delayedCall(1500, () => {

  currentLevel++;
  cansPerLevel = Math.min(currentLevel + 2, 8);

  lastLevelFlavors = null; // ✅ allow next level to generate new cans

  const nextChar =
    FLAVOR_POOL[Math.floor(Math.random() * FLAVOR_POOL.length)];

  scene.scene.start('TransitionScene', { nextFlavor: nextChar });
});


  } else {

    scene.sound.play("wrong2", { volume: 0.6 });

    scene.resultText
      .setAlpha(1)
      .setScale(0.5)
      .setText(`MATCHED: ${correct} / ${cansPerLevel}`)
      .setFill("#ff4757");
  }

  scene.tweens.add({
    targets: scene.resultText,
    scale: 1,
    duration: 400,
    ease: 'Back.out'
  });
}

/* =======================
   BUTTON (UNCHANGED)
======================= */

function createGlossyButton(scene, x, y, label, callback) {
  const container = scene.add.container(x, y);
  const width = label.length > 10 ? 320 : 240;
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.2); g.fillRoundedRect(-(width/2) + 5, -32, width, 75, 35);
  g.fillStyle(0xff477e, 1); g.fillRoundedRect(-(width/2), -37, width, 75, 35);
  g.lineStyle(4, 0xffffff, 1); g.strokeRoundedRect(-(width/2), -37, width, 75, 35);
  g.fillStyle(0xffffff, 0.3); g.fillEllipse(0, -20, width * 0.7, 30);
  const txt = scene.add.text(0, 0, label, { fontFamily: '"Arial Black", sans-serif', fontSize: '26px', fill: '#fff' }).setOrigin(0.5);
  container.add([g, txt]);
  container.setSize(width, 75).setInteractive({ useHandCursor: true })
    .on('pointerdown', () => { container.setScale(0.9); callback(); })
    .on('pointerup', () => container.setScale(1.05))
    .on('pointerover', () => container.setScale(1.05))
    .on('pointerout', () => container.setScale(1.0));
  return container;
}
function animateStarCollection(scene, amount) {
  for (let i = 0; i < amount; i++) {
    scene.time.delayedCall(i * 100, () => {
      const star = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, "star").setScale(0.08).setDepth(100);
      const burstX = (Math.random() - 0.5) * 200;
      const burstY = (Math.random() - 0.5) * 200;

      scene.tweens.add({
        targets: star,
        x: star.x + burstX,
        y: star.y + burstY,
        angle: 360,
        duration: 400,
        ease: 'Cubic.out',
        onComplete: () => {
          scene.tweens.add({
            targets: star,
            x: scene.starIcon.x,
            y: scene.starIcon.y,
            scale: 0.04, 
            duration: 700,
            ease: 'Back.in',
            onComplete: () => {
              scene.sound.play("starcollect", { volume: 0.5 });
              star.destroy();
              totalStars++;
              scene.starCounterText.setText(`STARS: ${totalStars}`);
             // if(scene.sound.get("collect")) scene.sound.play("collect", { volume: 0.3 });
              scene.tweens.add({ targets: scene.starCounterText, scale: 1.1, duration: 50, yoyo: true });
            }
          });
        }
      });
    });
  }
}
