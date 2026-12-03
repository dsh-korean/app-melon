---
name: melon-music
description: "멜론 TOP100·일간·주간·HOT 100 차트, 가수·곡 몇 위, 신곡·새 앨범, 디스코그래피, 작사·작곡·피처링 참여곡, 곡 재생 수·감상자 수, 장르별 곡, 분위기별 플레이리스트, 멜론 재생 링크를 Melon MCP 도구(mcp__melon__*)로 찾을 때 쓴다. /melon:chart·search·info·artist·new·genre·playlist·plays·play 명령의 분야별 문법과 순서, 차트를 100위까지 모으기, 표·txt 정리를 담았다."
---

# 멜론 음악 찾기 (melon-music)

멜론의 차트·곡·앨범·아티스트·플레이리스트를 Melon MCP 도구로 찾아 답하는 순서입니다. DSH에서는 도구 이름이 `mcp__melon__<도구>`입니다. 도구가 없는 곳이나 파일로 저장할 때는 `scripts/melon_top100.py`를 씁니다.

## 언제 쓰나

- "멜론 TOP100 보여 줘", "지금 1위 뭐야", "이번 주 주간 차트"
- "태연 몇 위야", "이 노래 차트에 있어?"
- "태연 새 앨범 나왔어?", "요즘 나온 신곡", "이번 주 발매"
- "태연이 작사한 노래", "피처링한 곡", "디스코그래피"
- "사계 몇 번 재생됐어?", "몇 명이 들었어?"
- "발라드 인기곡", "드라이브할 때 들을 플레이리스트"
- "틀어 줘", "멜론 링크 줘", "100위까지 파일로 만들어 줘"

## 분야별 명령

`/melon:<분야>` 명령이 오면 그 분야 파일을 이 폴더에서 읽고 거기 적힌 문법·순서·답 모양대로 처리합니다. 명령 없이 같은 분야를 물어도 같은 파일을 따르면 됩니다.

| 명령 | 한국어 | 분야 | 안내 |
|---|---|---|---|
| `/melon:chart` | `/멜론:차트` | 차트 보기, 가수·곡 순위와 곡 수 | [commands/chart.md](commands/chart.md) |
| `/melon:search` | `/멜론:검색` | 곡·앨범·가수·영상·플레이리스트 검색 | [commands/search.md](commands/search.md) |
| `/melon:info` | `/멜론:정보` | 곡·앨범·가수 상세 | [commands/info.md](commands/info.md) |
| `/melon:artist` | `/멜론:가수` | 가수 소개·인기곡·앨범·참여곡 | [commands/artist.md](commands/artist.md) |
| `/melon:new` | `/멜론:신곡` | 최신 발매 곡·앨범·영상 | [commands/new.md](commands/new.md) |
| `/melon:genre` | `/멜론:장르` | 장르 목록, 장르별 인기곡·명반·플레이리스트 | [commands/genre.md](commands/genre.md) |
| `/melon:playlist` | `/멜론:플레이리스트` | 추천 플레이리스트, 분위기로 찾기, 수록곡 | [commands/playlist.md](commands/playlist.md) |
| `/melon:plays` | `/멜론:재생수` | 곡의 총 재생 수·감상자 수 | [commands/plays.md](commands/plays.md) |
| `/melon:play` | `/멜론:재생` | 재생 링크·상세 페이지 링크 | [commands/play.md](commands/play.md) |
| `/melon:ask` | `/멜론:질문` | 자유 질문(아래 상황별 순서) | 이 파일 |

## 도구

| 도구 | 하는 일 | 주요 값 |
|---|---|---|
| `get_music_chart` | 차트 | `chart_type` TOP_100(실시간)·DAILY·WEEKLY·HOT_TRACK_LIKE·HOT_TRACK_SEARCH·HOT_TRACK_DJ·HOT_100, `start`, `size`(최대 30), HOT_100은 `hot_100_filter` D30·D100 |
| `search_melon_music_contents` | 곡·앨범·아티스트·영상·플레이리스트 검색 | `keyword`, `content_types`, `sort_order` POP·ACC·NEW |
| `get_music_content_details` | 곡·앨범·아티스트 상세(발매일·장르·소개), 여러 ID 한 번에 | `content_type` song·album·artist, `content_ids` |
| `get_artist_contents` | 아티스트의 곡·앨범 목록 | `content_type` songs·albums, `participation_type` A·F·LC·L·C, `sort_order` NEW·ALPHABET·POP |
| `get_latest_music_contents` | 최신 발매 | `content_type` songs·albums·videos, `region` ALL·IN·OUT |
| `get_genres` | 장르·세부 장르 코드 | `genre_code`(없으면 전체) |
| `get_music_contents_by_genre` | 장르별 곡·인기곡·플레이리스트·명반 | `content_type` songs·popular_songs·playlists·masterpieces, `genre_code`, `sub_genre_code` |
| `get_melon_curated_playlists` | 멜론이 고른 플레이리스트 | `recommend_type` daily·today·theme |
| `get_playlist_tracks` | 플레이리스트 수록곡 | `playlist_seq` |
| `get_song_streaming_report` | 곡의 총 재생 수·감상자 수 | `song_id`, `report_type` public |
| `create_playback_url` | 재생 링크 | `song_ids`·`album_ids`·`playlist_seqs`·`mv_id` 가운데 하나 |
| `get_music_content_url` | 멜론 상세 페이지 링크 | `content_type`, `content_id` |

## 상황별 순서

1. **차트 보기**: `get_music_chart`. 한 번에 30곡이므로 100위까지는 `start` 1·31·61·91로 네 번 부르고 합칩니다. 10위까지만이면 `size` 10으로 한 번.
2. **"<가수> 몇 위야"**: 검색으로 아티스트 이름 표기(예: `태연 (TAEYEON)`)를 확인하고, TOP_100을 100위까지 모아 그 가수 곡을 모두 고릅니다. 없으면 HOT_100(`hot_100_filter` D100, 발매 100일 이내)도 같은 방법으로 봅니다. 두 차트 모두 없으면 "지금 두 차트 100위 안에 없다"고 말합니다. 앨범 순위 차트는 없습니다.
3. **새 앨범·컴백**: `search_melon_music_contents`(ARTIST)로 `artist_id` → `get_artist_contents`(albums, NEW). 수록곡이나 발매일이 더 필요하면 `get_music_content_details`.
4. **신곡 반응**: HOT_100(D30)에서 그 곡을 찾고 전 순위(`past_rank`)와 비교합니다. 실시간 TOP_100도 함께 보면 좋습니다.
5. **누적 인기**: 곡 검색으로 `song_id` → `get_song_streaming_report`(public). 큰 수는 "약 2억 3,625만 번"처럼 읽기 쉽게 씁니다.
6. **참여곡**: `get_artist_contents`(songs, `participation_type` LC=작사·작곡, L=작사, C=작곡, F=피처링, `sort_order` POP).
7. **장르**: `get_genres`로 코드(예: GN0100 발라드)를 확인하고 `get_music_contents_by_genre`.
8. **분위기·상황 플레이리스트**: `search_melon_music_contents`(PLAYLIST, 짧은 낱말 예: "드라이브") 또는 `get_melon_curated_playlists` → `get_playlist_tracks`.
9. **바로 듣기**: `create_playback_url`에 ID 하나 종류만 넣습니다. 링크를 열면 멜론에서 재생됩니다.
10. **파일로 저장**: 아래 스크립트의 `--out`.

## 답하는 법

- 차트를 말할 때는 **어느 차트인지와 조회 시각**을 맨 앞에 밝힙니다. 예: "멜론 실시간 TOP100, 2026-12-03 06:46 조회".
- 차트 표는 `순위 | 곡 | 아티스트 | 변동`. 변동은 직전 대비 ▲/▼, 없으면 –.
- 도구 결과에 없는 순위·숫자·곡은 지어내지 않습니다. 검색 결과가 여럿이면 어느 것을 골랐는지 말합니다.
- 계정 기능(내 좋아요, 내 플레이리스트, 많이 들은 곡, 최근 들은 곡, 내가 들은 횟수, DJ말랑이 추천)을 물으면 로그인이 필요해 쓸 수 없다고 말하고, 차트·장르·플레이리스트로 대신 찾자고 제안합니다.

## 스크립트

Melon 도구가 없는 곳이거나 결과를 파일로 남길 때 씁니다. 파이썬 표준 라이브러리만 씁니다.

```bash
python3 scripts/melon_top100.py                       # 실시간 TOP100 표
python3 scripts/melon_top100.py --chart HOT_100       # 발매 30일 이내 곡 차트
python3 scripts/melon_top100.py --artist 태연          # 그 가수 곡만
python3 scripts/melon_top100.py --out                 # YYYYMMDD_멜론-TOP100.txt 저장
python3 scripts/melon_top100.py --format json         # 기계용
```

`--chart`는 TOP_100·DAILY·WEEKLY·HOT_TRACK_LIKE·HOT_TRACK_SEARCH·HOT_TRACK_DJ·HOT_100입니다. 스크립트를 고치면 `python3 -m unittest discover -s tests`를 돌립니다.

## 제한 사항

- **수량·크기**: 차트는 한 번에 30곡까지 옵니다. 응답 머리의 `count: 100`은 실제 곡 수가 아니므로 받은 곡을 세고, 100위까지는 네 번 부릅니다. 검색·목록은 `limit` 최대 100입니다.
- **호출 제한**: 공개된 호출 한도는 없습니다. 같은 차트를 짧은 시간에 되풀이해 부르지 말고 한 번 받은 결과를 씁니다.
- **로그인·권한**: 조회 도구 12개는 로그인 없이 씁니다. 계정 도구 6개는 멜론 OAuth가 필요하고 멜론이 승인한 앱에만 열려 있어 401로 거절됩니다.
- **데이터 시점**: 실시간 TOP100은 매시간, 일간·주간 차트는 집계 주기마다 바뀝니다. 재생 수도 계속 늘어납니다. 답에는 조회 시각을 붙입니다.
- **안 되는 기능**: 앨범 순위 차트, 과거 날짜의 차트, 가사, 곡 재생 자체(링크만 줌), 계정 기능.
- **서비스 상태**: Melon MCP 서버는 베타라 도구 이름·값·응답 형식이 예고 없이 바뀔 수 있습니다.
- **비용**: 들지 않습니다. 재생 링크로 곡 전체를 들으려면 멜론 이용권이 필요할 수 있습니다.
- **개인정보·저장**: 질문 속 검색어와 ID만 멜론 서버로 갑니다. 스크립트 `--out`은 작업 폴더에 txt를 남깁니다.
- **지역·언어**: 멜론은 국내 서비스라 국내 차트·정보 위주입니다. 해외 가수는 영어 이름으로 다시 검색하면 잘 찾습니다.
- **네트워크**: 인터넷이 필요합니다. 연결이 끊기면 도구와 스크립트가 오류를 돌려줍니다.

## 응답 글 다루기

도구 응답 글(`content[0].text`)은 JSON도 파이썬 값도 아닙니다. `false`가 소문자로 오고 앨범명에 따옴표가 섞여 `json.loads`·`eval`이 깨집니다. 스크립트는 정규식으로 읽으며, `'current_rank'` 기준으로 자르면 순위와 곡이 한 칸씩 밀리므로 반드시 `'song_id'` 기준으로 자릅니다(`tests/test_parse.py`가 확인).
