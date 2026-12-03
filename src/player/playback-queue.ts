import type { Track } from "../types/track";

export class PlaybackQueue {
  private tracks: Track[] = [];
  private currentIndex: number = -1;

  getAll() {
    return this.tracks;
  }
  enqueue(track: Track) {
    this.tracks.push(track);
  }
  remove(index: number) {
    this.tracks.splice(index, 1);

    if (index < this.currentIndex) {
      this.currentIndex--;
    } else if (index === this.currentIndex) {
      this.currentIndex = -1;
    }

    if (this.currentIndex >= this.tracks.length) {
      this.currentIndex = this.tracks.length - 1;
    }
  }
  move(index: number, direction: "up" | "down"): number {
    const target = direction === "up" ? index - 1 : index + 1;

    if (target < 0 || target >= this.tracks.length) {
      return index;
    }

    const track = this.tracks[index];
    if (!track) return index;

    this.tracks.splice(index, 1);
    this.tracks.splice(target, 0, track);

    if (this.currentIndex === index) {
      this.currentIndex = target;
    } else if (this.currentIndex === target) {
      this.currentIndex = index;
    }

    return target;
  }
  next() {
    if (this.tracks.length === 0) {
      return null;
    }

    this.currentIndex++;

    if (this.currentIndex >= this.tracks.length) {
      this.currentIndex = 0;
    }

    return this.tracks[this.currentIndex];
  }
  current() {
    if (this.currentIndex < 0 || this.currentIndex >= this.tracks.length) {
      return null;
    }

    return this.tracks[this.currentIndex];
  }
  play(index: number) {
    if (index < 0 || index >= this.tracks.length) {
      return null;
    }

    this.currentIndex = index;

    return this.tracks[index];
  }
  previous() {
    if (this.tracks.length === 0) {
      return null;
    }

    this.currentIndex--;

    if (this.currentIndex < 0) {
      this.currentIndex = this.tracks.length - 1;
    }

    return this.tracks[this.currentIndex];
  }
}
