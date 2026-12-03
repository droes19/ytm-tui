# OpenTUI Music Player

A terminal-based YouTube Music player built with Bun, OpenTUI, FFmpeg, and yt-dlp.

## Features

- Search YouTube directly from the terminal
- Stream audio without downloading files
- Queue tracks for continuous playback
- Automatic playback of the next queued track
- Previous and next track controls
- Reorder queue items
- Volume controls
- Now Playing panel
- Cached stream URL lookups for faster replay
- Keyboard-driven interface

## Requirements

### Runtime

- Bun 1.x
- FFmpeg
- yt-dlp

Verify installation:

```bash
bun --version
ffmpeg -version
yt-dlp --version
```

## Installation

```bash
bun install
```

## Run

```bash
bun run src/index.ts
```

## Controls

| Key | Action |
|-----|--------|
| / | Focus search box |
| Enter | Search or play selected item |
| Tab | Switch focus between panels |
| a | Add selected result to queue |
| d | Remove selected queue item |
| Shift+J | Move queue item down |
| Shift+K | Move queue item up |
| n | Next track |
| p | Previous track |
| + | Volume up |
| - | Volume down |
| q | Quit |

## Architecture

```text
MusicApp
├── SearchView
├── SearchResultView
├── QueueView
├── NowPlayingView
├── StatusBarView
├── PlaybackQueue
├── AudioPlayer
├── YoutubeSearchService
└── YoutubeMediaService
```

### Playback Flow

```text
Search
  ↓
yt-dlp search
  ↓
Results
  ↓
Play / Add to Queue
  ↓
PlaybackQueue
  ↓
AudioPlayer
  ↓
yt-dlp -g
  ↓
ffmpeg
  ↓
OpenTUI Audio
```

## Project Structure

```text
src/
├── player/
│   ├── audio-player.ts
│   └── playback-queue.ts
├── services/
│   ├── youtube-search-service.ts
│   └── youtube-media-service.ts
├── views/
│   ├── search-view.ts
│   ├── search-results-view.ts
│   ├── queue-view.ts
│   ├── now-playing-view.ts
│   └── status-bar-view.ts
├── types/
│   └── track.ts
└── music-app.ts
```

## Current Capabilities

- Queue navigation
- Queue reordering
- Cached audio URL resolution
- Auto-next playback
- Error handling for search and playback
- Circular next/previous navigation

## Planned Features

- Pause / Resume
- Shuffle mode
- Repeat track
- Repeat queue
- Playlist import
- Persistent queue storage
- Playback progress display
- Media key integration
- Album and channel browsing

## License

MIT
