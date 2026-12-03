import {
  BoxRenderable,
  TextRenderable,
  createCliRenderer,
} from "@opentui/core";
import type { Track } from "../types/track";

export class NowPlayingView {
  private panel: BoxRenderable | null = null;
  getPanel() {
    return this.panel;
  }
  private text: TextRenderable | null = null;
  create(renderer: Awaited<ReturnType<typeof createCliRenderer>>) {
    this.panel = new BoxRenderable(renderer, {
      width: "100%",
      height: 4,
      title: " PLAYER ",
      titleAlignment: "left",
      borderStyle: "rounded",
      borderColor: "#A9A9A9",
    });

    this.text = new TextRenderable(renderer, {
      content: "Nothing playing",
      marginX: 1,
    });

    this.panel.add(this.text);
  }
  showTrack(track: Track) {
    this.showMessage(
      `${track.title} - ${track.uploader ?? track.channel ?? "Unknown artist"}`,
    );
  }
  showMessage(message: string) {
    if (!this.text) return;
    this.text.content = message;
  }
}
