import type { Track } from "../types/track";

type SearchResponse = {
  entries?: Track[];
};

export class YoutubeSearchService {
  async search(query: string, limit = 15): Promise<Track[]> {
    const term = `ytsearch${limit}:${query}`;

    const child = Bun.spawn([
      "yt-dlp",
      "--dump-single-json",
      "--flat-playlist",
      "--no-warnings",
      term,
    ]);

    // Read stdout as text
    const stdout = await new Response(child.stdout).text();
    const stderr = await new Response(child.stderr).text();

    const exitCode = await child.exited;

    if (exitCode !== 0) {
      throw new Error(stderr || `yt-dlp exited with code ${exitCode}`);
    }

    try {
      const data = JSON.parse(stdout) as SearchResponse;
      return data.entries ?? [];
    } catch (err) {
      throw err;
    }
  }
}
