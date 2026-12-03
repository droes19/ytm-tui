import { spawn } from "node:child_process";

export class YoutubeMediaService {
  async getAudioUrl(youtubeUrl: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const child = spawn("yt-dlp", ["-f", "ba", "-g", youtubeUrl]);

      let output = "";
      let error = "";

      child.stdout.on("data", (data) => {
        output += data.toString();
      });

      child.stderr.on("data", (data) => {
        error += data.toString();
      });

      child.on("close", (code) => {
        if (code !== 0) {
          reject(new Error(error));
          return;
        }

        resolve(output.trim());
      });
    });
  }
}
