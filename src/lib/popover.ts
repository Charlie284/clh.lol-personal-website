import type { FocusEvent } from "react";

/** Tabbing out of a popover closes it; its own trigger keeps toggling normally. */
export function hidePopoverOnFocusLeave(event: FocusEvent<HTMLElement>) {
  const popover = event.currentTarget;
  const next = event.relatedTarget;
  if (!(next instanceof HTMLElement) || popover.contains(next)) return;
  if (next.getAttribute("popovertarget") === popover.id) return;
  popover.hidePopover?.();
}
