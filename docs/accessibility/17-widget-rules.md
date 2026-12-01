# Composite widget rules

The rules every menu, tree, grid and toolbar in this codebase follows. They
exist because the same four mistakes keep being made, each one found by testing
with a keyboard and a screen reader rather than by reading the code.

Written while fixing the sidebar. Every rule below is one we got wrong first.

## 1. A popup list of actions is a menu

A popup opened from a button, holding a list of things to do, is a menu. It is
not a dialog, and it is not a list of buttons.

- The list carries `role="menu"` and a name.
- Each entry carries `role="menuitem"`, and its `<li>` carries `role="none"`.
- A set of mutually exclusive choices uses `role="menuitemradio"` with
  `aria-checked`, so the chosen one is spoken as chosen.
- An entry that opens a submenu carries `aria-haspopup="menu"`.
- The float wrapper must not announce itself. Pass `contentRole: "none"` to
  `DMenu`, or the user hears a dialog wrapped around the menu.

In November 2026, 103 of the 107 `DDropdownMenu` call sites in Discourse
declared no role at all. A screen reader user heard a dialog containing plain
buttons: no menu, no count, no position, and the arrow keys did nothing.

## 2. Name a control after what it acts on

A name must mean something on its own, because a screen reader user hears it
with no surrounding context.

- Name a menu after the control that opened it.
- When that control has no text of its own, as with a "⋮" button, name both
  after the thing they act on: "Categories options", "General channel options",
  "Community links".
- Never ship a bare "More", "Options" or "More options". They say nothing.
- Watch for names that collide with ordinary words. A channel called General
  gives "General options", which reads as "the general options". Adding the type
  fixes it: "General channel options".

## 3. The keyboard contract

A composite widget is **one** Tab stop. Tab enters it, Tab leaves it, and the
arrow keys move inside it.

Inside a menu or a tree:

- Up and Down move one item. They do not wrap at the ends.
- Home and End go to the first and last item.
- Disabled entries are still reachable, so the user learns they exist. A
  disabled `<button>` cannot take focus, so focus goes to the entry that holds
  it, marked `aria-disabled="true"`.

In a tree, additionally:

- Right on a closed section expands it, and focus stays on the header.
- Right on an open section goes to the header's own button if it has one, and
  otherwise **does nothing**. It must not fall into the section.
- Left on an open section collapses it, and focus stays on the header.
- Left on an item goes to its section header.
- Left on a closed nested section goes to its parent header.

## 4. Focus goes back where it came from

When a popup closes, focus returns to whatever opened it, not to something
nearby.

- Opened from a "⋮" button: focus returns to that button.
- Opened with the context menu key on an item: focus returns to that item.
- Opening a menu from the keyboard moves focus **into** the menu, onto its first
  entry. If it does not, the arrow keys fall through and move the page behind
  the open popup.
- Right or Enter on an entry that opens a submenu moves focus into it. Left
  closes the submenu and returns to that entry.
- Escape closes only the innermost menu, which float-kit does since upstream
  #46957. A submenu must not close the menu above it whenever it closes, or
  Escape closes both. Close the menu above only after a choice is made.

## 5. Verify by measuring, not by looking

A missing role or a missing ring does not fail loudly. The page still looks
right, so a screenshot proves nothing.

- Read the roles back out of the live DOM, on a real build, not from the source.
- Read the computed outline on a keyboard-focused element. `outline-style: auto`
  means our rule is not applying; it is the browser default.
- Check the ring is not clipped. Compare its outer edge against every ancestor
  that has `overflow` other than `visible`. Where it is clipped, draw the ring
  inside with `outline-offset: -2px`.
- Test every item, not the first one. The bug where Right fell into a section
  only appeared on headers that had no "⋮" button.
- Test as a normal user, not only as `system` or an admin. A poster-name rule
  looked correct because the `system` account has no full name, and it was
  broken for everyone who has one.

## 6. When a test disagrees with the code, read both

A failing check is not a stale expectation until it has been read against the
code and against what was agreed. The "Right on an open header" bug sat in a
test marked FAIL for days because it was assumed to be out of date.
