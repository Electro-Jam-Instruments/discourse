import Component from "@glimmer/component";
import { next } from "@ember/runloop";
import { service } from "@ember/service";
import { modifier } from "ember-modifier";
import SearchResultEntry from "discourse/components/search-result-entry";

export default class SearchResultEntries extends Component {
  @service historyStore;
  @service keyboardShortcuts;
  @service site;

  // Results arrive after the page opens, so the page cannot start on them.
  // When nothing has focus yet, start on the first result, as j would.
  // Coming back, start on the result that was opened instead, when it is
  // known, since the results were not there yet to be returned to.
  startOnFirstResult = modifier((element) => {
    if (!this.site.desktopView) {
      return;
    }

    next(() => {
      if (document.activeElement !== document.body) {
        return;
      }

      const opened = this.#openedResult(element);
      if (opened) {
        opened.focus();
      } else {
        this.keyboardShortcuts.selectDown();
      }
    });
  });

  #openedResult(element) {
    if (!this.historyStore.isPoppedState) {
      return null;
    }

    const href = this.historyStore.get("lastHref");
    return href
      ? [...element.querySelectorAll("a[href]")].find(
          (link) => link.getAttribute("href") === href
        )
      : null;
  }

  <template>
    <div class="fps-result-entries" role="list" {{this.startOnFirstResult}}>
      {{#each @posts as |post|}}
        <SearchResultEntry
          @bulkSelectEnabled={{@bulkSelectEnabled}}
          @highlightQuery={{@highlightQuery}}
          @isPMOnly={{@isPMOnly}}
          @post={{post}}
          @searchLogId={{@searchLogId}}
          @selected={{@selected}}
        />
      {{/each}}
    </div>
  </template>
}
