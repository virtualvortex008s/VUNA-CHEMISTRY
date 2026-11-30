import { describe, it, expect, afterEach } from 'vitest';
import { computeAnchoredPopoverPosition } from '../src/lib/popover-position';

describe('computeAnchoredPopoverPosition', () => {
  const originalWindow = (globalThis as any).window;
  const originalDocument = (globalThis as any).document;

  afterEach(() => {
    (globalThis as any).window = originalWindow;
    (globalThis as any).document = originalDocument;
  });

  function mockViewport(width: number, height: number) {
    (globalThis as any).window = {
      innerWidth: width,
      innerHeight: height,
    };
    (globalThis as any).document = {
      documentElement: {
        clientWidth: width,
      },
    };
  }

  function mockTrigger(rect: {
    top: number;
    bottom: number;
    left: number;
    right: number;
    width: number;
    height: number;
  }): HTMLElement {
    return {
      getBoundingClientRect: () => rect,
    } as unknown as HTMLElement;
  }

  it('aligns bottom placement directly beneath the trigger with matching left and width', () => {
    mockViewport(1280, 800);
    const trigger = mockTrigger({
      top: 200,
      bottom: 248,
      left: 412.5,
      right: 644.5,
      width: 232,
      height: 48,
    });

    const pos = computeAnchoredPopoverPosition(trigger, {
      sideOffset: 6,
      collisionPadding: 12,
      preferredHeight: 220,
      maxHeightRatio: 0.52,
    });

    expect(pos.placement).toBe('bottom');
    expect(pos.top).toBe(254);
    expect(pos.bottom).toBeUndefined();
    expect(pos.left).toBe(412.5);
    expect(pos.width).toBe(232);
  });

  it('flips above the trigger using bottom coordinate when space below is tight', () => {
    mockViewport(1024, 700);
    const trigger = mockTrigger({
      top: 560,
      bottom: 608,
      left: 120,
      right: 420,
      width: 300,
      height: 48,
    });

    const pos = computeAnchoredPopoverPosition(trigger, {
      sideOffset: 6,
      collisionPadding: 12,
      preferredHeight: 220,
    });

    expect(pos.placement).toBe('top');
    expect(pos.top).toBeUndefined();
    expect(pos.bottom).toBe(700 - 560 + 6);
    expect(pos.left).toBe(120);
    expect(pos.width).toBe(300);
  });

  it('clamps width and horizontal position safely on narrow mobile viewports (375px)', () => {
    mockViewport(375, 667);
    const trigger = mockTrigger({
      top: 180,
      bottom: 228,
      left: 24,
      right: 351,
      width: 327,
      height: 48,
    });

    const pos = computeAnchoredPopoverPosition(trigger, {
      sideOffset: 6,
      collisionPadding: 12,
      preferredHeight: 220,
    });

    expect(pos.placement).toBe('bottom');
    expect(pos.left).toBe(24);
    expect(pos.width).toBe(327);
    expect(pos.left + pos.width).toBeLessThanOrEqual(375 - 12);
  });
});
