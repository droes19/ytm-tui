import { TextRenderable, createCliRenderer } from "@opentui/core";

export class StatusBarView {
  private text: TextRenderable | null = null;
  getText() {
    return this.text;
  }

  create(renderer: Awaited<ReturnType<typeof createCliRenderer>>) {
    this.text = new TextRenderable(renderer, {
      content: "Type a search and press Enter. Tab changes panels.",
      fg: "#808080",
    });
  }

  setStatus(content: string) {
    if (!this.text) return;
    this.text.content = content;
  }
}
