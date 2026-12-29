# Melon

Look up Melon charts, songs, albums, artists, and playlists directly inside a DeepSeek Harness conversation. Connects to Kakao Entertainment's Melon MCP server (beta) with no API key or Melon login required.

Not an official Melon or DeepSeek plugin.

## How to use

1. Turn **Melon** on in the DSH Plugins screen.
2. Ask in plain language during chat. Words like "what rank", "new release", or "playlist" automatically invoke the right Melon lookup tools.
3. To target Melon explicitly, type `/melon` (or `/멜론`) and press Space or Tab to open `/melon:` with subcommands (`chart`, `search`, `info`, `artist`, `new`, `genre`, `playlist`, `plays`, `play`, `ask`). Press Tab on a subcommand with fixed first words (such as `/melon:chart:`) to choose `top100`, `daily`, `weekly`, `hot100`, `like`, `search`, or `dj`. Sending `/melon` alone shows ranks 1–10 of the Realtime TOP100 chart.
4. Each non-empty lookup keeps a consistent table format and saves `.md` (table with links), `.csv` (Excel/Numbers-friendly), and `.txt` (plain text without URLs) files under `멜론/` in your working folder.

## Commands

- `/melon:chart [chart] [range|artist|song]` — Realtime (`top100`), `daily`, `weekly`, `hot100`, or Hot Track charts, plus `year 2015` and `decade 1990`.
- `/melon:search [type] <query>` — Search songs, albums, artists, videos, or playlists.
- `/melon:info [type] <name>` — Release date, genre, duration, lyricist/composer/arranger credits, tracklists, or artist bio.
- `/melon:artist <artist> [view]` — Profile, top songs, albums, or songs where the artist wrote lyrics, composed, or featured.
- `/melon:new [type] [region] [count]` — Newly released songs, albums, or videos (Korean or international, 1–300).
- `/melon:genre [genre] [view]` — 30 Melon genres, popular songs (up to 50), songs, masterpieces, or playlists.
- `/melon:playlist [today|theme|words] [index]` — Melon curated playlists and tracks.
- `/melon:plays <song> [artist]` — Total cumulative streams and listener count.
- `/melon:play [type] <name>` — Direct Melon playback URL and page link.
- `/melon:ask <question>` — Answer a free-form question using Melon tools.

## Included skill

Enabling the plugin provides the **melon-music** skill automatically (`SKILL.md`, `commands/*.md`, and `scripts/melon_top100.py`).

## Limitations

- **Quantity & size**: Chart calls return 30 songs per page; a full TOP100 takes four pages. Search and list calls accept `limit` up to 100 per page. Verified up to 200 song IDs for `get_melon_details` and `play_on_melon` ([endpoints](endpoints.md)).
- **Rate limits**: No published rate limit, but about 100 calls in a few seconds are briefly blocked. The chart script makes 4 calls at a time, then waits and retries when blocked. Building several 100-song charts in a row can take about a minute each and may leave a few play counts empty.
- **Login & permissions**: Read-only lookups require no key or login. Personal account features (likes, my playlists, recent/most-played, personal play counts, DJ Malrang recommendations) require Melon OAuth for approved apps only and are not supported.
- **Data freshness**: Realtime TOP100 updates hourly; daily/weekly charts update per Melon's schedule. Citations include chart name and lookup time.
- **Unsupported features**: Album charts, daily or weekly charts for past dates (yearly and decade charts work), lyrics, direct audio streaming inside DSH (links open Melon), and account-linked features.
- **Service status**: Melon MCP server is in beta; tool names or schemas may change without notice.
- **Cost**: Free to use. Full-track playback in Melon may require a Melon subscription.
- **Privacy & storage**: Only query terms and Melon IDs are sent to Melon's MCP server. Saved result files (`.md`, `.csv`, `.txt`) stay under `멜론/` inside your workspace folder unless disabled. The plugin stores no separate config folder.
- **Region & language**: Melon is a Korean music service focused on domestic charts and catalog; international artists often match better by English name. Plugin menus and descriptions support Korean, English, Chinese, Japanese, Spanish, French, German, Russian, and Portuguese.
- **Network**: Requires internet access to reach `https://mcp.melon.com/mcp`.

## Connection details

- Server: `https://mcp.melon.com/mcp` (Streamable HTTP)
- Transport: Built-in `@deepseek-ai/dsh-mcp-client`
- Required keys: None

## Turn off or remove

- Turn off **Melon** in DSH Plugins to disable `/melon` and Melon tools immediately.
- Click **Remove** to uninstall; saved files in your workspace's `멜론/` folder remain untouched.
