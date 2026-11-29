import { registerDestructor } from "@ember/destroyable";
import type Owner from "@ember/owner";
import Modifier, { type ArgsFor } from "ember-modifier";
import { bind } from "discourse/lib/decorators";

/**
 * The part of the `CloseWatcher` API this uses. It is not in the DOM types yet.
 *
 * @see https://developer.mozilla.org/docs/Web/API/CloseWatcher
 */
interface CloseWatcher {
  onclose: (() => void) | null;
  destroy(): void;
}

declare global {
  interface Window {
    CloseWatcher?: new () => CloseWatcher;
  }
}

interface FloatKitCloseOnEscapeSignature {
  Element: HTMLElement;
  Args: {
    Positional: [
      /** Called when Escape is pressed. */
      close: () => void,
    ];
  };
}

/**
 * Closes a float when the user asks to close it.
 *
 * Where the browser has `CloseWatcher`, the float registers with it and the
 * browser decides who a close request belongs to: the innermost thing that is
 * open. A submenu then closes without taking the menu it came from with it,
 * and a back gesture counts as a close request as well as the Escape key.
 *
 * Without it, every open float listens for Escape on the document, so one
 * press closes all of them. That is the behaviour those browsers have today.
 */
export default class FloatKitCloseOnEscape extends Modifier<FloatKitCloseOnEscapeSignature> {
  declare closeFn: () => void;
  declare element: HTMLElement;

  #watcher: CloseWatcher | null = null;

  constructor(owner: Owner, args: ArgsFor<FloatKitCloseOnEscapeSignature>) {
    super(owner, args);
    registerDestructor(this, (instance) => instance.cleanup());
  }

  modify(
    element: HTMLElement,
    [closeFn]: FloatKitCloseOnEscapeSignature["Args"]["Positional"]
  ) {
    this.closeFn = closeFn;
    this.element = element;

    if (this.#watcher) {
      return;
    }

    if (window.CloseWatcher) {
      this.#watcher = new window.CloseWatcher();
      this.#watcher.onclose = () => this.closeFn();
      return;
    }

    document.addEventListener("keydown", this.check, { capture: true });
  }

  @bind
  check(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      this.closeFn();
    }
  }

  cleanup() {
    this.#watcher?.destroy();
    this.#watcher = null;
    document.removeEventListener("keydown", this.check, { capture: true });
  }
}
