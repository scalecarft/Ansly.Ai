import { easings, type EasingName } from './math';

interface ActiveTween {
  start: number;
  duration: number;
  easing: (t: number) => number;
  onUpdate: (eased: number, raw: number) => void;
  resolve: () => void;
}

export class TweenEngine {
  private tweens = new Set<ActiveTween>();
  private rafId: number | null = null;
  private timers = new Set<number>();

  tween(
    duration: number,
    onUpdate: (eased: number, raw: number) => void,
    easingName: EasingName = 'out3',
  ): Promise<void> {
    if (duration <= 0) {
      onUpdate(1, 1);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const item: ActiveTween = {
        start: performance.now(),
        duration,
        easing: easings[easingName],
        onUpdate,
        resolve,
      };
      this.tweens.add(item);
      this.ensureLoop();
    });
  }

  wait(ms: number): Promise<void> {
    if (ms <= 0) return Promise.resolve();
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        resolve();
      }, ms);
      this.timers.add(id);
    });
  }

  cancelAll(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    for (const item of this.tweens) {
      item.resolve();
    }
    this.tweens.clear();
    for (const id of this.timers) {
      clearTimeout(id);
    }
    this.timers.clear();
  }

  private ensureLoop(): void {
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private tick = (now: number): void => {
    this.rafId = null;
    const finished: ActiveTween[] = [];
    for (const item of this.tweens) {
      const raw = Math.min(1, Math.max(0, (now - item.start) / item.duration));
      const eased = item.easing(raw);
      item.onUpdate(eased, raw);
      if (raw >= 1) {
        finished.push(item);
      }
    }
    for (const item of finished) {
      this.tweens.delete(item);
      item.resolve();
    }
    if (this.tweens.size > 0) {
      this.ensureLoop();
    }
  };
}
