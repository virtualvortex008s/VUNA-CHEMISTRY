export type PopoverPlacement = 'bottom' | 'top';

export interface AnchoredPopoverPosition {
  placement: PopoverPlacement;
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

export interface ComputePopoverPositionOptions {
  sideOffset?: number;
  collisionPadding?: number;
  preferredHeight?: number;
  maxHeightRatio?: number;
}

/**
 * Computes fixed viewport coordinates anchored directly to the trigger element's
 * bounding box so portaled menus align pixel-for-pixel from frame 1.
 */
export function computeAnchoredPopoverPosition(
  triggerEl: HTMLElement,
  options: ComputePopoverPositionOptions = {}
): AnchoredPopoverPosition {
  const {
    sideOffset = 6,
    collisionPadding = 12,
    preferredHeight = 220,
    maxHeightRatio,
  } = options;

  const rect = triggerEl.getBoundingClientRect();
  const viewportW = document.documentElement.clientWidth || window.innerWidth;
  const viewportH = window.innerHeight;

  const width = Math.max(0, Math.min(rect.width, viewportW - collisionPadding * 2));
  const left = Math.max(
    collisionPadding,
    Math.min(rect.left, viewportW - width - collisionPadding)
  );

  const spaceBelow = Math.max(0, viewportH - rect.bottom - collisionPadding - sideOffset);
  const spaceAbove = Math.max(0, rect.top - collisionPadding - sideOffset);

  const placement: PopoverPlacement =
    spaceBelow >= preferredHeight || spaceBelow >= spaceAbove ? 'bottom' : 'top';

  const availableSpace = Math.max(120, placement === 'bottom' ? spaceBelow : spaceAbove);
  const maxHeight = maxHeightRatio
    ? Math.min(availableSpace, Math.max(preferredHeight, Math.floor(viewportH * maxHeightRatio)))
    : availableSpace;

  if (placement === 'bottom') {
    return {
      placement,
      top: rect.bottom + sideOffset,
      left,
      width,
      maxHeight,
    };
  }

  return {
    placement,
    bottom: viewportH - rect.top + sideOffset,
    left,
    width,
    maxHeight,
  };
}
