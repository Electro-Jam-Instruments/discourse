import { i18n } from "discourse-i18n";

/**
 * Shared utilities for keyboard navigation patterns.
 *
 * These functions support the roving tabindex pattern and keyboard
 * navigation for toolbar and grid components. They are designed to
 * be pure functions (except updateRovingTabindex) with no side effects.
 *
 * @module keyboard-navigation-utils
 */

/**
 * Get next index in a collection with optional wrapping.
 *
 * Returns the next valid index in the collection. When wrapping is enabled
 * and the current position is at the end, returns index 0. When wrapping
 * is disabled, returns the last valid index.
 *
 * @param {Element[]} elements - Collection of elements
 * @param {number} currentIndex - Current focused index
 * @param {boolean} [wrap=true] - Whether to wrap around to the beginning
 * @returns {number} Next valid index
 */
export function getNextIndex(elements, currentIndex, wrap = true) {
  if (!elements || elements.length === 0) {
    return -1;
  }

  const nextIndex = currentIndex + 1;
  if (nextIndex >= elements.length) {
    return wrap ? 0 : elements.length - 1;
  }
  return nextIndex;
}

/**
 * Get previous index in a collection with optional wrapping.
 *
 * Returns the previous valid index in the collection. When wrapping is
 * enabled and the current position is at the beginning, returns the last
 * index. When wrapping is disabled, returns 0.
 *
 * @param {Element[]} elements - Collection of elements
 * @param {number} currentIndex - Current focused index
 * @param {boolean} [wrap=true] - Whether to wrap around to the end
 * @returns {number} Previous valid index
 */
export function getPreviousIndex(elements, currentIndex, wrap = true) {
  if (!elements || elements.length === 0) {
    return -1;
  }

  const prevIndex = currentIndex - 1;
  if (prevIndex < 0) {
    return wrap ? elements.length - 1 : 0;
  }
  return prevIndex;
}

/**
 * Check if an element should be included in keyboard navigation.
 *
 * An element is considered navigable if it:
 * - Exists and is not null/undefined
 * - Is not disabled
 * - Is visible (has layout via offsetParent)
 * - Does not have the "hidden" class
 * - Does not have aria-hidden="true"
 *
 * @param {Element} element - Element to check
 * @returns {boolean} True if element is navigable
 */
export function isNavigable(element) {
  return (
    element &&
    !element.disabled &&
    element.offsetParent !== null &&
    !element.classList.contains("hidden") &&
    !element.hasAttribute("aria-hidden")
  );
}

/**
 * Update tabindex values for roving tabindex pattern.
 *
 * Sets tabindex="0" on the active element and tabindex="-1" on all
 * other elements. This allows only the active element to receive
 * focus via Tab key while keeping other elements focusable via
 * programmatic focus() calls.
 *
 * Note: This function modifies DOM attributes and is the only
 * function in this module with side effects.
 *
 * @param {Element[]} elements - Collection of focusable elements
 * @param {number} activeIndex - Index of currently active element
 */
export function updateRovingTabindex(elements, activeIndex) {
  if (!elements || elements.length === 0) {
    return;
  }

  elements.forEach((el, index) => {
    el.setAttribute("tabindex", index === activeIndex ? "0" : "-1");
  });
}

/**
 * Find index of currently focused element in a collection.
 *
 * Searches the collection for the element that matches
 * document.activeElement and returns its index.
 *
 * @param {Element[]} elements - Collection to search
 * @returns {number} Index of focused element, or -1 if not found
 */
export function getFocusedIndex(elements) {
  if (!elements || elements.length === 0) {
    return -1;
  }

  const focused = document.activeElement;
  return elements.indexOf(focused);
}

/**
 * Calculate new index after jumping by offset (for PageUp/PageDown).
 *
 * Returns a new index that is offset from the current index, clamped
 * to the valid range [0, maxIndex]. Useful for implementing PageUp
 * and PageDown navigation that jumps multiple items.
 *
 * @param {number} currentIndex - Current index
 * @param {number} offset - Amount to jump (positive or negative)
 * @param {number} maxIndex - Maximum valid index
 * @returns {number} New index clamped to valid range
 */
export function getOffsetIndex(currentIndex, offset, maxIndex) {
  if (maxIndex < 0) {
    return -1;
  }

  return Math.max(0, Math.min(maxIndex, currentIndex + offset));
}

const SHORTCUT_ROW_SELECTOR =
  ".topic-list-item, .latest-topic-list-item, .topic-post";

/**
 * Marks a row as the one Discourse's keyboard shortcuts act on.
 *
 * The j/k shortcuts, and the ones that follow them (o, l, s and the rest),
 * work on the row carrying the "selected" class. Arrow key navigation moves
 * focus without touching that class, so the shortcuts would act on a different
 * row from the one the user is reading. Calling this whenever a row receives
 * focus keeps the two the same. Rows of any other kind are ignored.
 *
 * @param {Element|null} row - The row that received focus
 */
export function syncShortcutSelection(row) {
  if (!row?.matches?.(SHORTCUT_ROW_SELECTOR)) {
    return;
  }

  const scope =
    row.closest(".topic-list, .latest-topic-list-container, .post-stream") ||
    document;
  scope.querySelectorAll(
    ".topic-list-item.selected, .latest-topic-list-item.selected, .topic-post.selected"
  ).forEach((other) => {
    if (other !== row) {
      other.classList.remove("selected");
    }
  });
  row.classList.add("selected");
}

/**
 * Says when something happened the way the page shows it, in words.
 *
 * A topic row shows its activity as a short form: "5m", "3h", "3d" for recent
 * activity and a date such as "Feb 28" once it is older. Read out as written,
 * those are "5 m", "3 d" and "Feb 28 apostrophe 25". The row's spoken label is
 * meant to match what is on the screen, so this follows the same rules for when
 * to show a relative time or a date and says each one in full: "3 days ago",
 * "February 28", "April 2025".
 *
 * The page's own tooltip is not used for this. For a topic with replies it holds
 * both the created and the latest date, so reading it gave "last activity
 * Created: ...", which is wrong for the last activity and says more than the
 * screen does.
 *
 * The thresholds mirror `relativeAgeTiny` in `discourse/lib/formatter`. Keep
 * them in step with it.
 *
 * @param {Date|null|undefined} date - When it happened
 * @param {object} [options]
 * @param {number} [options.relativeDateDuration] - The `relative_date_duration`
 *   site setting: how many days show as relative before a date is shown
 * @returns {string} The time in words, or an empty string without a date
 */
export function spokenAge(date, { relativeDateDuration } = {}) {
  if (!date) {
    return "";
  }

  const minutes = Math.max(1, Math.round(Math.abs(new Date() - date) / 60000));
  const ago = (unit, count) => i18n(`dates.medium_with_ago.${unit}`, { count });
  // The page's own date pattern, with the month written out in full.
  const spoken = (key) =>
    moment(date).format(i18n(key).replace(/M{3}(?!M)/, "MMMM"));
  const sameYear = date.getFullYear() === new Date().getFullYear();
  const dateText = () =>
    sameYear ? spoken("dates.tiny.date_month") : spoken("dates.tiny.date_year");

  if (minutes <= 44) {
    return ago("x_minutes", minutes);
  }
  if (minutes <= 89) {
    return ago("x_hours", 1);
  }
  if (minutes <= 1409) {
    return ago("x_hours", Math.round(minutes / 60));
  }
  if (relativeDateDuration === 0 && minutes <= 525599) {
    return dateText();
  }
  if (minutes <= 2519) {
    return ago("x_days", 1);
  }
  if (minutes <= (relativeDateDuration || 14) * 1440) {
    return ago("x_days", Math.round(minutes / 1440));
  }
  return dateText();
}
