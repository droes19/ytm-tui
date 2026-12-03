import {
  BoxRenderable,
  KeyEvent,
  SelectRenderable,
  createCliRenderer,
} from "@opentui/core";
import type { Track } from "../types/track";
import type { QueueView } from "./queue-view";
import type { NowPlayingView } from "./now-playing-view";
import type { PlaybackQueue } from "../player/playback-queue";
import type { AudioPlayer } from "../player/audio-player";

export class SearchResultView {
  private panel: BoxRenderable | null = null;
  getPanel() {
    return this.panel;
  }
  private select: SelectRenderable | null = null;
  getSelect() {
    return this.select;
  }
  private queue: PlaybackQueue | null = null;

  create(
    renderer: Awaited<ReturnType<typeof createCliRenderer>>,
    queue: PlaybackQueue,
  ) {
    this.panel = new BoxRenderable(renderer, {
      width: "64%",
      height: "100%",
      title: " RESULTS · Enter: play · a: queue ",
      titleAlignment: "left",
      borderStyle: "rounded",
      borderColor: "#A9A9A9",
      focusable: true,
      focusedBorderColor: "#00FFFF",
    });

    this.select = new SelectRenderable(renderer, {
      id: "results",
      width: "100%",
      height: "100%",
      options: [],
    });

    this.panel.add(this.select);
    this.queue = queue;
  }

  setTracks(tracks: Track[]) {
    if (!this.select) return [];
    this.select.options = tracks.map((track) => ({
      name: track.title ?? "Unknown title",
      description: track.uploader ?? track.channel ?? "Unknown artist",
      value: track,
    }));
  }

  showResults(tracks: Track[]) {
    this.setTracks(tracks);
    this.select?.focus();
  }

  async handleKeypress(
    key: KeyEvent,
    queueView: QueueView,
    nowPlayingView: NowPlayingView,
    audioPlayer: AudioPlayer,
  ) {
    if (!this.select?.focused) return;
    if (key.name === "tab") {
      queueView.getSelect()?.focus();
      return "return";
    }

    // if key need track return immediately when null/undefined
    const options = this.select?.getSelectedOption();
    if (!options) return;
    if (key.name === "a") {
      this.queue?.enqueue(options.value);
      if (this.queue) queueView.setTracks(this.queue.getAll());
      return "Added to queue";
    }
    if (key.name === "return") {
      try {
        await audioPlayer.play(options.value);
        nowPlayingView.showTrack(options.value);
        return `Playing ${options.value.title}`;
      } catch (err) {
        return err instanceof Error ? err.message : "Playback failed";
      }
    }
    return null;
  }
}
