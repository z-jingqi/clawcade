import Phaser from 'phaser';

import { COLORS, TYPOGRAPHY } from '../theme/tokens';

export interface ActionButtonOptions {
  readonly width: number;
  readonly height: number;
  readonly label: string;
  readonly color?: number;
  readonly textColor?: string;
  readonly fontSize?: number;
  readonly onPress: () => void;
}

export class ActionButton extends Phaser.GameObjects.Container {
  private readonly surface: Phaser.GameObjects.Graphics;
  private readonly labelText: Phaser.GameObjects.Text;
  private enabled = true;

  public constructor(scene: Phaser.Scene, x: number, y: number, options: ActionButtonOptions) {
    super(scene, x, y);
    this.surface = scene.add.graphics();
    this.surface.fillStyle(options.color ?? COLORS.yellow, 1);
    this.surface.fillRoundedRect(
      -options.width / 2,
      -options.height / 2,
      options.width,
      options.height,
      Math.min(18, options.height / 2),
    );
    this.surface.fillStyle(0xffffff, 0.12);
    this.surface.fillRoundedRect(
      -options.width / 2 + 3,
      -options.height / 2 + 3,
      options.width - 6,
      options.height * 0.36,
      14,
    );

    this.labelText = scene.add
      .text(0, 0, options.label, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: `${options.fontSize ?? 18}px`,
        fontStyle: 'bold',
        color: options.textColor ?? '#14203a',
      })
      .setOrigin(0.5);

    this.add([this.surface, this.labelText]);
    this.setSize(options.width, options.height);
    this.setInteractive({ useHandCursor: true })
      .on('pointerover', () => this.enabled && this.scene.tweens.add({ targets: this, scale: 1.025, duration: 90 }))
      .on('pointerout', () => this.enabled && this.scene.tweens.add({ targets: this, scale: 1, duration: 110 }))
      .on('pointerdown', () => this.enabled && this.scene.tweens.add({ targets: this, scale: 0.96, duration: 55 }))
      .on('pointerup', () => {
        if (!this.enabled) {
          return;
        }
        this.scene.tweens.add({ targets: this, scale: 1, duration: 110, ease: 'Back.Out' });
        options.onPress();
      });
    scene.add.existing(this);
  }

  public setLabel(label: string): this {
    this.labelText.setText(label);
    return this;
  }

  public setEnabled(enabled: boolean): this {
    this.enabled = enabled;
    this.setAlpha(enabled ? 1 : 0.42);
    this.input!.enabled = enabled;
    return this;
  }
}
