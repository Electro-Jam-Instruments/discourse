import Component from "@glimmer/component";
import { next } from "@ember/runloop";
import { service } from "@ember/service";
import { modifier } from "ember-modifier";
import SearchResultEntry from "discourse/components/search-result-entry";

export default class SearchResultEntries extends Component {
  @service keyboardShortcuts;
  @service site;

  // Results arrive after the page opens, so the page cannot start on them.
  // When nothing has focus yet, start on the first result, as j would.
  startOnFirstResult = modifier(() => {
    if (!this.site.desktopView) {
      return;
    }

    next(() => {
      if (document.activeElement === document.body) {
        this.keyboardShortcuts.selectDown();
      }
    });
  });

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
