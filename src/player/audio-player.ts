import { Audio, type AudioStream } from "@opentui/core";

import type { Track } from "../types/track";
import { YoutubeMediaService } from "../services/youtube-media-service";

export class AudioPlayer {
  private readonly audio: Audio;

  private ffmpeg: Bun.Subprocess | null = null;
  private stream: AudioStream | null = null;

  private volume = 1;
  private stoppedByUser = false;

  private onFinished?: () => void;

  private readonly youtubeMediaService: YoutubeMediaService;
  private cache = new Map<string, string>();

  constructor() {
    this.audio = Audio.create({
      autoStart: false,
    });

    if (!this.audio.start()) {
      throw new Error("No playback device is available");
    }

    this.audio.on("error", (error) => {
      // console.error("[audio]", error);
    });

    this.youtubeMediaService = new YoutubeMediaService();
  }

  setFinishedListener(callback: () => void) {
    this.onFinished = callback;
  }

  isPlaying() {
    return this.stream != null;
  }

  getVolume() {
    return this.volume;
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(volume, 4));
    this.stream?.setVolume(this.volume);
  }

  volumeUp(step = 0.1) {
    this.setVolume(this.volume + step);
  }

  volumeDown(step = 0.1) {
    this.setVolume(this.volume - step);
  }

  async play(track: Track) {
    const youtubeUrl =
      track.webpage_url ??
      (track.id ? `https://www.youtube.com/watch?v=${track.id}` : undefined);

    if (!youtubeUrl) {
      throw new Error("Track has no URL");
    }

    const cacheKey = track.id ?? youtubeUrl;
    let audioUrl = this.cache.get(cacheKey);

    if (!audioUrl) {
      audioUrl = await this.youtubeMediaService.getAudioUrl(youtubeUrl);
      this.cache.set(cacheKey, audioUrl);
    }

    this.stop();

    this.stoppedByUser = false;

    this.ffmpeg = Bun.spawn(
      [
        "ffmpeg",

        "-reconnect",
        "1",
        "-reconnect_streamed",
        "1",
        "-reconnect_delay_max",
        "5",

        "-i",
        audioUrl,

        "-vn",

        "-f",
        "f32le",

        "-ac",
        "2",
        "-ar",
        "44100",

        "pipe:1",
      ],
      { stdout: "pipe", stderr: "pipe" },
    );

    (async () => {
      if (!this.ffmpeg?.stderr) return;
      const stderr = this.ffmpeg.stderr;

      if (!(stderr instanceof ReadableStream)) {
        throw new Error("ffmpeg stderr is not piped");
      }

      const reader = stderr.getReader();
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          const text = decoder.decode(value, { stream: true }).trim();

          if (text) {
            // console.error("[ffmpeg]", text);
          }
        }
      } catch (error) {
        // console.error("[ffmpeg]", error);
      }
    })();

    const stdout = this.ffmpeg.stdout;

    if (!(stdout instanceof ReadableStream)) {
      throw new Error("ffmpeg stdout is not piped");
    }

    this.stream = await this.audio.playStream(stdout, {
      format: "pcm",
      sampleFormat: "f32le",
      sampleRate: 44100,
      channels: 2,

      buffer: {
        capacityMs: 1000,
        startupMs: 100,
        resumeMs: 100,
      },
    });

    this.stream.setVolume(this.volume);

    this.stream.on("error", (error, context) => {
      // console.error("[stream]", context.action, error);
    });

    this.stream.on("ended", () => {
      this.cleanup();

      if (!this.stoppedByUser) {
        this.onFinished?.();
      }
    });

    this.stream.on("disposed", () => {
      this.cleanup();
    });

    await this.stream.closed;
  }

  stop() {
    this.stoppedByUser = true;
    this.cleanup();
  }

  destroy() {
    this.stop();
    this.audio.dispose();
  }

  private cleanup() {
    const stream = this.stream;
    const ffmpeg = this.ffmpeg;

    this.stream = null;
    this.ffmpeg = null;

    try {
      stream?.dispose();
    } catch {}

    try {
      ffmpeg?.kill();
    } catch {}
  }
}
