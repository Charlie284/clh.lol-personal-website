import type { FocusEvent } from "react";

/**
 * Tabbing out of a popover closes it; its own trigger keeps toggling normally.
 * Clicking plain text focuses a focusable ancestor, which is not leaving.
 */
export function hidePopoverOnFocusLeave(event: FocusEvent<HTMLElement>) {
  const popover = event.currentTarget;
  const next = event.relatedTarget;
  if (!(next instanceof HTMLElement) || popover.contains(next) || next.contains(popover)) return;
  if (next.getAttribute("popovertarget") === popover.id) return;
  popover.hidePopover?.();
}
