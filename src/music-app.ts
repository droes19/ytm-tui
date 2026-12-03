import {
  BoxRenderable,
  CliRenderer,
  ConsolePosition,
  createCliRenderer,
} from "@opentui/core";
import { SearchView } from "./views/search-view";
import { SearchResultView } from "./views/search-results-view";
import { QueueView } from "./views/queue-view";
import { NowPlayingView } from "./views/now-playing-view";
import { StatusBarView } from "./views/status-bar-view";
import { PlaybackQueue } from "./player/playback-queue";
import { AudioPlayer } from "./player/audio-player";

export class MusicApp {
  private renderer: CliRenderer | null = null;
  private mainPanel: BoxRenderable | null = null;
  private searchView: SearchView | null = null;
  private resultsView: SearchResultView | null = null;
  private queueView: QueueView | null = null;
  private nowPlayingView: NowPlayingView | null = null;
  private statusBarView: StatusBarView | null = null;
  private queue: PlaybackQueue | null = null;
  private audioPlayer: AudioPlayer = new AudioPlayer();

  async start() {
    this.renderer = await createCliRenderer({
      exitOnCtrlC: true,
      backgroundColor: "#181825",
      consoleOptions: {
        position: ConsolePosition.RIGHT,
        sizePercent: 30,
      },
      onDestroy: () => this.audioPlayer.destroy(),
    });

    this.queue = new PlaybackQueue();
    this.searchView = new SearchView();
    this.resultsView = new SearchResultView();
    this.queueView = new QueueView();
    this.nowPlayingView = new NowPlayingView();
    this.statusBarView = new StatusBarView();

    this.searchView.create(this.renderer);
    this.resultsView.create(this.renderer, this.queue);
    this.queueView.create(this.renderer, this.queue);
    this.nowPlayingView.create(this.renderer);
    this.statusBarView.create(this.renderer);

    this.mainPanel = new BoxRenderable(this.renderer, {
      width: "100%",
      height: "70%",
      flexDirection: "row",
    });

    this.registerEvents();
    this.setupLayout();
    this.handleKeypress();
    // this.renderer.console.show();
  }
  private registerEvents() {
    if (this.resultsView && this.statusBarView)
      this.searchView?.bindEvents(this.resultsView, this.statusBarView);

    this.audioPlayer.setFinishedListener(async () => await this.next());
  }
  private setupLayout() {
    if (!this.renderer) return;
    const searchPanel = this.searchView?.getPanel();
    if (searchPanel) this.renderer.root.add(searchPanel);

    const resultPanel = this.resultsView?.getPanel();
    if (this.mainPanel && resultPanel) this.mainPanel.add(resultPanel);
    const queuePanel = this.queueView?.getPanel();
    if (this.mainPanel && queuePanel) this.mainPanel.add(queuePanel);
    if (this.mainPanel) this.renderer.root.add(this.mainPanel);

    const nowPlayingPanel = this.nowPlayingView?.getPanel();
    if (nowPlayingPanel) this.renderer.root.add(nowPlayingPanel);

    const statusBarText = this.statusBarView?.getText();
    if (statusBarText) this.renderer.root.add(statusBarText);
  }
  private handleKeypress() {
    const renderer = this.renderer;
    if (!renderer) return;
    renderer.keyInput.on("keypress", async (key) => {
      let msg = null;
      if (key.name === "q") {
        renderer.destroy();
        return;
      }
      if (key.name === "+") {
        this.audioPlayer.volumeUp();
      }

      if (key.name === "-") {
        this.audioPlayer.volumeDown();
      }
      if (key.name === "p") {
        await this.previous();
      }
      if (key.name === "n") {
        await this.next();
      }

      if (
        this.searchView &&
        this.resultsView &&
        this.queueView &&
        this.nowPlayingView
      ) {
        msg = this.searchView.handleKeypress(key, this.resultsView);
        if (msg) {
          if (msg === "return") return;
          this.statusBarView?.setStatus(msg);
          return;
        }
        msg = await this.resultsView.handleKeypress(
          key,
          this.queueView,
          this.nowPlayingView,
          this.audioPlayer,
        );
        if (msg) {
          if (msg === "return") return;
          this.statusBarView?.setStatus(msg);
          return;
        }
        msg = await this.queueView.handleKeypress(
          key,
          this.resultsView,
          this.nowPlayingView,
          this.audioPlayer,
        );
        if (msg) {
          if (msg === "return") return;
          this.statusBarView?.setStatus(msg);
          return;
        }
      }
    });
  }
  async next() {
    try {
      const nextTrack = this.queue?.next();
      if (!nextTrack) return;
      await this.audioPlayer.play(nextTrack);

      this.nowPlayingView?.showTrack(nextTrack);
    } catch (err) {
      console.error(err);
    }
  }
  async previous() {
    try {
      const prevTrack = this.queue?.previous();
      if (!prevTrack) return;
      await this.audioPlayer.play(prevTrack);

      this.nowPlayingView?.showTrack(prevTrack);
    } catch (err) {
      console.error(err);
    }
  }
}
