class TransitionScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TransitionScene' });
    }

    init(data) {
        this.nextFlavor = data.nextFlavor || "peach";
    }

    create() {

        // 🔊 LEVEL COMPLETE SOUND
        this.sound.play("levelup", { volume: 0.6 });

        const centerX = 960 / 2;
        const centerY = 540 / 2;

        this.add.image(centerX, centerY, "bg").setDisplaySize(960, 540);
        this.add.rectangle(centerX, centerY, 960, 540, 0x000000, 0.7);
        
        const spotlight = this.add.circle(centerX, centerY, 180, 0xfffca3, 0.2)
            .setScale(0)
            .setBlendMode(Phaser.BlendModes.ADD);
        
        const innerGlow = this.add.circle(centerX, centerY, 100, 0xffffff, 0.3)
            .setScale(0)
            .setBlendMode(Phaser.BlendModes.ADD);
        
        const charPreview = this.add.image(centerX, centerY, this.nextFlavor).setScale(0);
        
        this.add.text(centerX, 80, `LEVEL COMPLETE!`, {
            fontFamily: '"Arial Black"',
            fontSize: '42px',
            fill: '#00ff00',
            stroke: '#000',
            strokeThickness: 10
        }).setOrigin(0.5);

        this.tweens.add({
            targets: [spotlight, innerGlow, charPreview],
            scale: (target) => (target === charPreview ? 0.25 : 1.2),
            duration: 800,
            ease: 'Back.out',
            onComplete: () => {
                this.tweens.add({
                    targets: [spotlight, innerGlow],
                    alpha: 0.1,
                    duration: 1500,
                    yoyo: true,
                    repeat: -1
                });

                this.tweens.add({
                    targets: charPreview,
                    y: centerY - 15,
                    duration: 1000,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                });
            }
        });

        this.createLongButton(centerX, 450, "PLAY NEXT LEVEL", () => {
            this.scene.start('GameScene'); 
        });
    }

    createLongButton(x, y, label, callback) {
        const width = 340;
        const container = this.add.container(x, y);
        const g = this.add.graphics();
        
        g.fillStyle(0x000000, 0.2);
        g.fillRoundedRect(-(width/2), -32, width, 75, 35);

        g.fillStyle(0xff477e, 1);
        g.fillRoundedRect(-(width/2), -37, width, 75, 35);

        g.lineStyle(4, 0xffffff, 1);
        g.strokeRoundedRect(-(width/2), -37, width, 75, 35);

        g.fillStyle(0xffffff, 0.3);
        g.fillEllipse(0, -20, width * 0.7, 30);
        
        const txt = this.add.text(0, 0, label, {
            fontFamily: '"Arial Black"',
            fontSize: '26px',
            fill: '#fff'
        }).setOrigin(0.5);

        container.add([g, txt]);
        
        container.setSize(width, 75).setInteractive({ useHandCursor: true })
            .on('pointerdown', () => {
                this.sound.play("snap", { volume: 0.4 }); // 🔊 button click
                container.setScale(0.9);
                callback();
            })
            .on('pointerup', () => container.setScale(1.05))
            .on('pointerover', () => container.setScale(1.05))
            .on('pointerout', () => container.setScale(1.0));
    }
}



class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    create() {

        // 🔊 GAME OVER SOUND
    this.sound.stopAll();   // optional but safer
    this.sound.play("gameover", { volume: 0.7 });

        const centerX = 960 / 2;
        const centerY = 540 / 2;

        this.add.image(centerX, centerY, "bg").setDisplaySize(960, 540);
        this.add.rectangle(centerX, centerY, 960, 540, 0x000000, 0.75);

        this.add.text(centerX, 140, "GAME OVER", {
            fontFamily: '"Arial Black"',
            fontSize: '48px',
            fill: '#ff3b3b',
            stroke: '#000',
            strokeThickness: 10
        }).setOrigin(0.5);

        this.add.text(centerX, 220, `TOTAL STARS: ${totalStars}`, {
            fontFamily: '"Arial Black"',
            fontSize: '32px',
            fill: '#ffffff',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.createButton(centerX, 350, "PLAY AGAIN", () => {
           // restart the level you lost on
        currentLevel = lostLevel;
        cansPerLevel = lostCansPerLevel;

        // IMPORTANT: keep the same can set for retry
        // (so the level is truly the same)
        this.scene.start('GameScene');

        });
    }

    createButton(x, y, label, callback) {
    const width = 340;
    const container = this.add.container(x, y);
    const g = this.add.graphics();

    // Shadow
    g.fillStyle(0x000000, 0.25);
    g.fillRoundedRect(-(width/2) + 5, -32, width, 75, 35);

    // Main button
    g.fillStyle(0xff477e, 1);
    g.fillRoundedRect(-(width/2), -37, width, 75, 35);

    // Border
    g.lineStyle(4, 0xffffff, 1);
    g.strokeRoundedRect(-(width/2), -37, width, 75, 35);

    // Gloss highlight
    g.fillStyle(0xffffff, 0.3);
    g.fillEllipse(0, -20, width * 0.7, 30);

    const txt = this.add.text(0, 0, label, {
        fontFamily: '"Arial Black"',
        fontSize: '26px',
        fill: '#fff'
    }).setOrigin(0.5);

    container.add([g, txt]);

    container.setSize(width, 75).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
            this.sound.play("snap", { volume: 0.4 });
            container.setScale(0.9);
            callback();
        })
        .on('pointerup', () => container.setScale(1.05))
        .on('pointerover', () => container.setScale(1.05))
        .on('pointerout', () => container.setScale(1.0));
}
}