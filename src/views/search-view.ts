import {
  BoxRenderable,
  InputRenderable,
  InputRenderableEvents,
  KeyEvent,
  createCliRenderer,
} from "@opentui/core";
import type { SearchResultView } from "./search-results-view";
import type { StatusBarView } from "./status-bar-view";
import { YoutubeSearchService } from "../services/youtube-search-service";

export class SearchView {
  private panel: BoxRenderable | null = null;
  getPanel() {
    return this.panel;
  }
  private input: InputRenderable | null = null;
  private youtubeSearchService: YoutubeSearchService =
    new YoutubeSearchService();

  create(renderer: Awaited<ReturnType<typeof createCliRenderer>>) {
    this.panel = new BoxRenderable(renderer, {
      width: "100%",
      height: 3,
      title: " YTM · SEARCH ( / to focus ) ",
      titleAlignment: "left",
      borderStyle: "rounded",
      borderColor: "#A9A9A9",
      focusable: true,
      focusedBorderColor: "#00FFFF",
    });

    this.input = new InputRenderable(renderer, {
      id: "search-input",
      width: "100%",
      marginX: 2,
      placeholder: "Search YouTube Music / YouTube… (press Enter)",
    });

    this.panel.add(this.input);
    this.input.focus();
  }
  private searching = false;
  bindEvents(searchResultView: SearchResultView, statusBarView: StatusBarView) {
    if (!this.input) return;
    this.input.on(InputRenderableEvents.ENTER, async (query) => {
      if (this.searching) return;
      this.searching = true;
      try {
        const tracks = await this.youtubeSearchService.search(query);
        searchResultView.showResults(tracks);
        statusBarView.setStatus(`Found ${tracks.length} results`);
      } catch (err) {
        statusBarView.setStatus(
          err instanceof Error ? err.message : "Search failed",
        );
      } finally {
        this.searching = false;
      }
    });
  }
  handleKeypress(key: KeyEvent, searchResultView: SearchResultView) {
    if (!this.input?.focused && key.name !== "/") return null;
    if (!this.input?.focused && key.name === "/") key.preventDefault?.();
    if (key.name === "/") {
      this.input?.focus();
      return "return";
    }
    if (key.name === "tab") {
      searchResultView.getSelect()?.focus();
      return "return";
    }
    return null;
  }
}
