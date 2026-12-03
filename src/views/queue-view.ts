import {
  BoxRenderable,
  KeyEvent,
  SelectRenderable,
  createCliRenderer,
} from "@opentui/core";
import type { Track } from "../types/track";
import type { SearchResultView } from "./search-results-view";
import type { NowPlayingView } from "./now-playing-view";
import type { PlaybackQueue } from "../player/playback-queue";
import type { AudioPlayer } from "../player/audio-player";

export class QueueView {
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
      width: "36%",
      height: "100%",
      title: " QUEUE · Enter: play · d: remove ",
      titleAlignment: "left",
      borderStyle: "rounded",
      borderColor: "#A9A9A9",
      focusable: true,
      focusedBorderColor: "#00FFFF",
    });

    this.select = new SelectRenderable(renderer, {
      id: "queue",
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
  async handleKeypress(
    key: KeyEvent,
    resultView: SearchResultView,
    nowPlayingView: NowPlayingView,
    audioPlayer: AudioPlayer,
  ) {
    if (!this.select?.focused) return;
    if (key.name === "tab") {
      resultView.getSelect()?.focus();
      return "return";
    }

    // if key need track return immediately when null/undefined
    const track = this.select?.getSelectedOption()?.value;
    if (!track) return;
    if (key.name === "d") {
      this.queue?.remove(this.select.getSelectedIndex());
      if (this.queue) this.setTracks(this.queue?.getAll());
      return "Removed from queue";
    }
    if (key.name === "return") {
      try {
        this.queue?.play(this.select.getSelectedIndex());

        await audioPlayer.play(track);

        nowPlayingView.showTrack(track);

        return `Playing ${track.title}`;
      } catch (err) {
        return err instanceof Error ? err.message : "Playback failed";
      }
    }
    if (key.shift) {
      if (key.name == "j") {
        const index = this.queue?.move(this.select.getSelectedIndex(), "down");
        if (index != null) {
          this.select.setSelectedIndex(index);
        }
        if (this.queue) this.setTracks(this.queue?.getAll());
      }
      if (key.name == "k") {
        const index = this.queue?.move(this.select.getSelectedIndex(), "up");
        if (index != null) {
          this.select.setSelectedIndex(index);
        }
        if (this.queue) this.setTracks(this.queue?.getAll());
      }
    }
    return null;
  }
}
