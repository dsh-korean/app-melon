---
name: melon-music
description: "멜론 TOP100·일간·주간·HOT 100 차트, 가수·곡 몇 위, 신곡·새 앨범, 디스코그래피, 작사·작곡·피처링 참여곡, 곡 재생 수·감상자 수, 장르별 곡, 분위기별 플레이리스트, 멜론 재생 링크를 Melon MCP 도구(mcp__melon__*)로 찾을 때 쓴다. /melon:chart·search·info·artist·new·genre·playlist·plays·play 명령의 분야별 문법과 순서, 차트를 100위까지 모으기, 표·txt 정리를 담았다."
user-invocable: false
---

# 멜론 음악 찾기 (melon-music)

멜론의 차트·곡·앨범·아티스트·플레이리스트를 Melon MCP 도구로 찾아 답하는 순서입니다. DSH에서는 도구 이름이 `mcp__melon__<도구>`입니다. 차트는 셸을 쓸 수 있으면 `scripts/melon_top100.py`로 만들고(표·요약·링크·세 파일을 한 번에), 다른 분야는 도구로 직접 답합니다.

## 언제 쓰나

- "멜론 TOP100 보여 줘", "지금 1위 뭐야", "이번 주 주간 차트"
- "태연 몇 위야", "이 노래 차트에 있어?"
- "태연 새 앨범 나왔어?", "요즘 나온 신곡", "이번 주 발매"
- "태연이 작사한 노래", "피처링한 곡", "디스코그래피"
- "사계 몇 번 재생됐어?", "몇 명이 들었어?"
- "발라드 인기곡", "드라이브할 때 들을 플레이리스트"
- "틀어 줘", "멜론 링크 줘", "100위까지 파일로 만들어 줘"

## 분야별 명령

`/melon:<분야>` 명령이 오면 그 분야 파일을 이 폴더에서 읽고 거기 적힌 문법·순서·답 틀대로 처리합니다. 명령 없이 같은 분야를 물어도 같은 파일을 따르면 됩니다.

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

로그인 없이 쓰는 도구는 네 개입니다.

| 도구 | 하는 일 | 주요 값 |
|---|---|---|
| `search_melon` | 곡·앨범·가수·영상·플레이리스트 검색 | `keyword`(필수), `content_types` song·album·artist·video·playlist(빼면 통합 검색), `sort_order` popularity·accuracy·newest, `page`, `limit` |
| `list_melon_music` | 차트, 최신 발매, 장르, 추천 플레이리스트 | `list_type`(필수, 아래 표), `genre`, `sub_genre`, `year`, `region` all·domestic·foreign, `page`, `limit` |
| `get_melon_details` | 상세, 가수의 곡·앨범, 수록곡, 재생 수 | `detail_type`(필수, 아래 표), `ids`(필수), `participation`, `sort_order`, `page`, `limit` |
| `play_on_melon` | 재생 링크(`url`) | `song_ids`(200곡까지)·`album_ids`·`playlist_seqs`·`mv_id` 가운데 하나 |

`list_melon_music`의 `list_type`:

| 묶음 | 값 | 함께 넣을 것 |
|---|---|---|
| 차트 | `chart_top100`(실시간)·`chart_daily`·`chart_weekly`·`chart_hot100_30d`·`chart_hot100_100d`·`chart_hottrack_likes`·`chart_hottrack_search`·`chart_hottrack_dj` | 없음 |
| 지난 차트 | `chart_year`(연간, 1964년부터)·`chart_decade`(연대) | `year` 필수. 연대는 `1990`처럼 |
| 최신 발매 | `new_songs`·`new_albums`·`new_videos` | 곡·앨범은 `region` |
| 추천 플레이리스트 | `curated_today`·`curated_theme` | 없음 |
| 장르 | `genre_popular_songs`·`genre_songs`·`genre_masterpieces`·`genre_playlists` | `genre` 필수(멜론 장르 이름). 세부 장르는 `genre_songs`에만 `sub_genre` |

`get_melon_details`의 `detail_type`:

| 값 | 받는 것 | `ids` |
|---|---|---|
| `song`·`album`·`artist` | 상세. 곡은 길이·작사·작곡·편곡, 앨범은 종류·소개·수록곡, 가수는 데뷔·소개·멤버. `melon_url`이 멜론 페이지 주소 | 100개씩 |
| `artist_songs` | 가수의 곡. `participation` all·featuring·lyricist_composer·lyricist·composer, `sort_order` newest·alphabetical·popularity | 가수 하나 |
| `artist_albums` | 가수의 앨범. `sort_order`는 위와 같음 | 가수 하나 |
| `dj_playlist_tracks` | 검색·추천 플레이리스트의 수록곡 | `playlist_seq` 하나 |
| `song_stats` | 곡의 총 재생 수·감상자 수 | 곡 하나 |

**ID는 모두 문자열로 넘깁니다.** `ids`·`song_ids`·`album_ids`·`playlist_seqs`·`mv_id`는 결과에 숫자로 와도 `"603712834"`처럼 따옴표로 감쌉니다. 도구가 받는 꼴이 숫자로 된 문자열입니다.

## 한도와 쪽 넘기기

2026-12-29에 로그인 없이 직접 불러 잰 값입니다(서버 2.3.0). `limit`이 100을 넘으면 서버가 줄여 주지 않고 **거절**하므로 처음부터 한도 안에서 부릅니다.

| 부르는 것 | 한 번에 | 더 받는 법 |
|---|---|---|
| 차트(`chart_…`) | 30곡. `limit` 100을 넣어도 30곡만 옴 | `page` 1·2·3·4로 네 번(4쪽이 91~100위). 5쪽은 거절. 받은 곡을 셈 |
| `search_melon` | `limit` 100까지. 통합 검색이면 종류마다 100개 | `page` 2, 3… `total`이 1,000이고 `has_more`가 거짓이어도 다음 쪽에 결과가 옴. **받은 개수가 0**일 때 멈춤 |
| 최신 발매(`new_…`) | `limit` 100까지 | `page`. `has_more`가 거짓이어도 계속 옴. 받은 개수가 0일 때 멈춤 |
| `artist_songs`·`artist_albums` | `limit` 100까지 | `page`. `total`이 대략의 전체 수(정렬에 따라 조금 다름) |
| `genre_songs`·`genre_masterpieces` | `limit` 100까지 | `page`. `genre_songs`는 10쪽(1,000곡)에서 끝 |
| `genre_popular_songs`·`genre_playlists` | 50곡·100개가 전부 | 없음 |
| `dj_playlist_tracks` | `limit` 100까지 | `page`. `total`은 그 쪽에 온 곡 수일 뿐이라 전체 곡 수는 목록의 `song_count`를 씀 |
| `song`·`album`·`artist` 상세 | 곡 200개·앨범 100개까지 확인. 100개씩 묶어 부름 | — |
| `play_on_melon` | 곡 200개까지 한 링크로 확인 | — |
| `song_stats` | 곡 1개 | 곡마다 부름 |

- **짧은 사이에 100번쯤 부르면 막힙니다**(`429 Too Many Requests`). 공개된 한도는 없고, 2026-12-29에 4초 동안 100번을 부른 뒤 막혔습니다. 막히면 10초쯤 쉬었다가 이어 부릅니다. 같은 것을 되풀이해 부르지 않습니다. 스크립트는 동시에 4개까지만 부르고, 막히면 스스로 쉬었다가 다시 부릅니다.
- 세부 장르(`sub_genre`)는 정확한 이름만 받습니다(`발라드 90'` 또는 `90'`). 틀리면 오류 글의 "선택지"에 그 장르의 세부 장르가 모두 적혀 옵니다.
- 상세에 없는 ID가 섞이면 나머지는 그대로 오고 `errors`에 그 ID가 적힙니다.

## 상황별 순서

1. **차트 보기**: `list_melon_music`(`chart_top100` 등). 한 번에 30곡이므로 100위까지는 `page` 1·2·3·4로 네 번 부르고 합칩니다. 10위까지만이면 `limit` 10으로 한 번.
2. **"<가수> 몇 위야"**: 검색으로 가수 이름 표기(예: `태연 (TAEYEON)`)를 확인하고, `chart_top100`을 100위까지 모아 그 가수 곡을 모두 고릅니다. 없으면 `chart_hot100_100d`(발매 100일 이내)도 같은 방법으로 봅니다. 두 차트 모두 없으면 "지금 두 차트 100위 안에 없다"고 말합니다. 앨범 순위 차트는 없습니다.
3. **새 앨범·컴백**: `search_melon`(artist)으로 `artist_id` → `get_melon_details`(`artist_albums`, newest). 종류나 수록곡이 필요하면 `get_melon_details`(`album`).
4. **신곡 반응**: `chart_hot100_30d`에서 그 곡을 찾고 `rank_change`로 오름내림을 봅니다. 실시간 TOP100도 함께 보면 좋습니다.
5. **누적 인기**: 곡 검색으로 `song_id` → `get_melon_details`(`song_stats`). 큰 수는 "약 2억 3,625만 번"처럼 읽기 쉽게 씁니다.
6. **참여곡**: `get_melon_details`(`artist_songs`, `participation` lyricist_composer=작사·작곡, lyricist=작사, composer=작곡, featuring=피처링, `sort_order` popularity).
7. **장르**: `list_melon_music`(`genre_popular_songs` 등)에 `genre`를 멜론 장르 이름(예: `발라드`)으로 넣습니다.
8. **분위기·상황 플레이리스트**: `search_melon`(playlist, 짧은 낱말 예: "드라이브") 또는 `list_melon_music`(`curated_today`·`curated_theme`) → `get_melon_details`(`dj_playlist_tracks`).
9. **바로 듣기**: `play_on_melon`에 한 종류의 ID만 넣습니다. 링크를 열면 멜론에서 재생됩니다.
10. **파일로 저장**: 모든 답은 "결과 파일"대로 `멜론/`에 `.md`·`.csv`·`.txt` 세 파일로 첫 답부터 남기고 `present`로 건넵니다. 차트는 아래 스크립트의 `--out`이 세 파일을 함께 만듭니다.

## 답하는 법

모든 답은 아래 **공통 답 틀**에 분야 파일의 **답 틀**을 끼워 채웁니다. 틀 밖의 인사·되풀이·맺음말은 쓰지 않습니다. 같은 명령은 언제 물어도 같은 모양으로 나와야 합니다.

```text
### {무엇} · {조건} — 멜론 {자료 이름}
`{조회 시각}` · {핵심 수치 1} · {핵심 수치 2} · {핵심 수치 3}

{분야 파일의 표}

해석: {명령 낱말을 어떻게 읽었는지 · 검색에서 무엇을 골랐는지}
다음: `{이어 쓸 명령}` · `{이어 쓸 명령}`
파일: [{md 이름}](<{md 경로}>) · [{csv 이름}](<{csv 경로}>) · [{txt 이름}](<{txt 경로}>)
```

| 줄 | 채우는 법 |
|---|---|
| 머리줄 | `###` 한 줄. 무엇을(가수·곡·차트), 어떤 조건으로(범위·보기), 어느 멜론 자료에서(실시간 TOP100, 최신 발매 등) 가져왔는지 |
| 수치 줄 | 조회 시각(`2026-12-03 13:11 KST`, 시각을 모르면 날짜만)을 백틱으로 먼저, 그다음 핵심 수치 2~4개를 ` · `로 잇습니다. 문장으로 쓰지 않습니다 |
| 표 | 분야 파일이 정한 열을 그 순서대로. 순위·숫자 열은 오른쪽 맞춤(`---:`) |
| 해석 | 낱말 해석이 둘 이상 가능했거나 검색 결과가 여럿이라 하나를 골랐을 때만. 아니면 줄째 뺍니다 |
| 다음 | 이 결과에서 바로 이어 쓸 만한 `/melon:` 명령 한두 개. 실제 이름·곡을 넣어 그대로 복사해 쓸 수 있게 |
| 파일 | 아래 "결과 파일"대로 저장한 `.md`·`.csv`·`.txt` 세 파일을 눌러 열 수 있는 링크로(이름만 글자로, 경로는 `<…>` 안에). 저장하지 못했으면 `파일: 저장 못 함 — {까닭}` |

표기 규칙:

| 값 | 쓰는 법 | 예 |
|---|---|---|
| 날짜 | `YYYY-MM-DD` | `20261103` → `2026-11-03` |
| 길이 | `분:초` | `191` → `3:11` |
| 순위 변동 | 오르면 `▲n`, 내리면 `▼n`, 같으면 `–`, 새로 들어오면 `NEW`. 핫트랙·연간·연대는 `—` | `rank_change` `+2` → `▲2`, 칸이 없으면 → `–` |
| 큰 수 | 표 칸은 쉼표 숫자, 읽기 칸·수치 줄은 만 단위 | `236,250,000` / `약 2억 3,625만` |
| 가수 | 멜론 표기 그대로(영어·한국어 병기 유지) | `RESCENE (리센느)` |
| 빈 값 | `—` | 작사 정보 없음 → `—` |
| 장르 | 겹친 것은 한 번씩, `·`로 | `댄스·아이돌` |
| 링크 | 아래 "링크" 꼴에 ID만 넣음. 그 밖의 주소는 도구가 준 그대로 | `[With](https://www.melon.com/song/detail.htm?songId=603712834)` |
| 곡·가수·앨범 이름 | 응답에 ID가 있으면 표 칸마다 상세 링크를 겁니다 | `[PULSE](…albumId=15082293)` |
| 길이 | 곡이 있는 표의 길이 칸은 `[▶ 3:11](재생 링크)`로 그 곡 재생 링크를 겁니다 | |

링크:

곡·앨범·플레이리스트 주소는 `get_melon_details`의 `melon_url`, 재생 주소는 `play_on_melon`이 돌려준 것과 같은 꼴이라(2026-12-29 확인), 표의 줄마다 도구를 부르지 않고 ID만 바꿔 넣습니다. 가수의 `melon_url`은 소식 쪽(`timeline.htm`)이라 소개가 있는 상세 쪽 꼴을 씁니다(둘 다 열리는 것 확인).

플레이리스트는 검색으로 찾은 것이든 멜론 추천이든 `dj_playlist_tracks`가 돌려준 꼴만 씁니다. `user_playlist_tracks`가 돌려주는 주소(`mymusic/playlist/…`)는 '내가 만든 플레이리스트' 보기라 남의·추천 플레이리스트에서는 오류 쪽(`mymusiccommon_exception`)으로 넘어갑니다.

이 표에 없는 꼴의 링크를 처음 쓸 때는 도구가 준 주소라도 하나를 먼저 열어 보고, 열린 꼴만 나머지 줄에 씁니다. 결과 파일을 건네기 전에는 아래 "결과 파일"의 링크 점검을 돌립니다.

| 링크 | 꼴 |
|---|---|
| 곡 상세 | `https://www.melon.com/song/detail.htm?songId={song_id}` |
| 앨범 상세 | `https://www.melon.com/album/detail.htm?albumId={album_id}` |
| 가수 상세 | `https://www.melon.com/artist/detail.htm?artistId={artist_id}` |
| 플레이리스트 상세 | `https://www.melon.com/mymusic/dj/mymusicdjplaylistview_inform.htm?plylstSeq={playlist_seq}` |
| 곡 재생 | `https://m2.melon.com/link/play?cid={song_id}&ctype=1&menuid=1000003249&launchedby=&t_src=unknown&t_ch=earned_mcp&t_obj=play%2Fcid%3D{song_id}%2Fctype%3D1` |

여러 곡을 한 번에 재생하는 링크는 `play_on_melon`을 한 번 불러 받습니다(`song_ids`에 ID를 문자열로). 링크 글자에 `|`·`[`·`]`가 있으면 앞에 `\`를 붙여 표가 깨지지 않게 합니다.

결과가 없을 때의 틀:

```text
### {무엇} · {조건} — 결과 없음
`{조회 시각}` · {어디까지 찾았는지(예: 실시간 TOP100 1~100위)}

다음: `{대신 해 볼 명령}`
```

- 도구 결과에 없는 순위·숫자·곡은 지어내지 않습니다. 계산한 값(예: 1인당 재생)은 "계산"이라고 밝힙니다.
- 계정 기능(내 좋아요, 내 플레이리스트, 많이 들은 곡, 최근 들은 곡, 내가 들은 횟수, DJ말랑이 추천)을 물으면 결과 없음 틀에 "멜론 로그인이 필요해 이 연결로는 볼 수 없음"을 쓰고, `다음:`에 차트·장르·플레이리스트 명령을 둡니다.

### 결과 파일

결과가 있는 답은 **묻지 않아도 첫 답부터** 결과물만 따로 **세 파일(`.md`·`.csv`·`.txt`)**로 저장해 건넵니다. 사용자가 저장하지 말라고 할 때만 만들지 않습니다.

| 정할 것 | 규칙 |
|---|---|
| 위치 | 작업 폴더의 `멜론/` 폴더(없으면 만듦) |
| 이름 | `YYYYMMDD-HHMM_<분야>-<조건>`에 `.md`·`.csv`·`.txt`를 붙인 세 파일. 시각은 조회 시각, 분야는 한국어 이름(차트·검색·곡정보·가수·최신발매·장르·플레이리스트·재생수·재생링크·질문), 조건은 명령 낱말을 `-`로 이은 것. 띄어쓰기와 파일 이름에 못 쓰는 글자(`/` `\` `:` `*` `?` `"` `<` `>`, 세로 막대)는 `-`로 바꾸고 40자에서 자름. 예: `멜론/20261203-1331_차트-top100-리센느.md`·`.csv`·`.txt` |
| 같은 이름 | 덮어쓰지 않고 세 파일 모두 끝에 `-2`, `-3`을 붙임 |
| `.md` 내용 | 답 틀 그대로(링크 포함)에서 머리줄을 `#`(한 단계 위)로 바꾸고, `다음:`·`파일:` 줄은 뺍니다. 대화에서 표를 줄였어도 파일에는 모든 줄을 넣습니다. 맨 끝에 빈 줄 하나와 출처 줄(`` 출처: 멜론 {자료 이름} · Melon MCP · `{보낸 명령 또는 질문}` ``)을 둡니다 |
| `.csv` 내용 | 표 프로그램용. 답 틀의 표를 한 항목 한 줄로, 첫 줄은 열 이름. 이름 칸(곡·아티스트·앨범·플레이리스트) 바로 옆에 `<열> 링크` 칸을 두고 "링크" 꼴의 전체 주소를 넣으며, 재생할 수 있으면 `재생 링크` 칸도 둡니다. 가수가 여럿이면 이름은 `, `로, 주소는 띄어쓰기로 잇습니다. 숫자는 쉼표 없이, 변동은 `▲n`·`▼n`·`–`·`NEW`. UTF-8에 BOM을 붙이고(Excel 한글), 쉼표·따옴표가 든 칸은 큰따옴표로 감싸며, `=` `+` `-` `@`로 시작하는 글자 칸은 앞에 `'`를 붙입니다. 요약·출처 줄은 넣지 않습니다 |
| `.txt` 내용 | 메모장·문자로 옮기는 날 글. **주소를 넣지 않고** 마크다운 기호(`#`, 표 막대, `[ ](…)`, 백틱)도 쓰지 않습니다. 첫 줄 `멜론 {무엇} · {조건}`, 둘째 줄 `조회 {조회 시각} · {N}개 · 출처 Melon MCP ({명령})`, 그다음 수치 줄, `[요약]` 줄들, `[목록]`(차트는 `[곡]`)에서 항목마다 한 덩어리: 첫 줄 `번호. 이름 — 가수  (변동)`, 아래 줄은 다섯 칸 들여 `열 이름 값`을 ` · `로 잇습니다 |
| 하지 않을 때 | 결과 없음 틀로 답할 때는 저장하지 않고 `파일:` 줄도 쓰지 않습니다 |
| 못 할 때 | 파일 쓰기 도구가 없거나 작업 폴더가 없으면 저장하지 않고 `파일: 저장 못 함 — {까닭}`이라고 씁니다 |

세 파일을 다 만든 뒤 **링크를 점검합니다.** 셸을 쓸 수 있으면 스킬 폴더의 `scripts/check_links.py`에 `.md`·`.csv`를 넘겨(`python3 <스킬 폴더>/scripts/check_links.py 멜론/….md 멜론/….csv`) 링크 꼴마다 하나씩 실제로 열어 봅니다. 열리지 않거나 오류 쪽으로 넘어가거나 멜론 상세 쪽인데 제목이 없으면 깨진 것으로 알려 주고 실패로 끝납니다. 깨진 것이 있으면 그 꼴을 고쳐 두 파일을 다시 쓰고 점검을 다시 돌린 뒤에 건넵니다. 셸이 없으면 처음 쓰는 꼴의 링크 하나를 웹 읽기 도구로 열어 봅니다.

점검을 통과하면 답을 쓰기 전에 **`present` 도구로 세 파일을 건넵니다**: `present`(`files: [{ path: "멜론/….md", description: "링크 든 표" }, { path: "멜론/….csv", description: "엑셀·넘버스용 표, 링크 칸 포함" }, { path: "멜론/….txt", description: "주소 없는 글" }]`). DSH는 이 셋을 답 아래 파일 카드로 붙여, 누르면 미리 보고 앱으로 열 수 있게 합니다. 경로를 글자로만 적으면 카드가 생기지 않습니다. `present`가 없는 곳에서는 링크만 둡니다.

대화의 `파일:` 줄에는 세 파일을 `[이름.md](<멜론/이름.md>) · [이름.csv](<멜론/이름.csv>) · [이름.txt](<멜론/이름.txt>)`처럼 링크로 적습니다. 차트는 `scripts/melon_top100.py --out`이 세 파일을 한 번에 만들고 이 줄까지 찍어 줍니다.

`.csv` 예(차트, 열 이름과 한 곡):

```csv
순위,변동,지난 순위,곡,곡 링크,아티스트,아티스트 링크,앨범,앨범 링크,종류,발매일,장르,길이,재생 링크,누적 재생,감상자,작사,작곡,편곡
3,–,3,With,https://www.melon.com/song/detail.htm?songId=603712834,RESCENE (리센느),https://www.melon.com/artist/detail.htm?artistId=3709231,PULSE,https://www.melon.com/album/detail.htm?albumId=15082293,EP,2026-11-03,댄스·아이돌,3:11,https://m2.melon.com/link/play?cid=603712834&…,24780926,1046650,…,…,…
```

`.txt` 예(차트 한 곡):

```txt
  3. With — RESCENE (리센느)  (–, 지난 3위)
     앨범 PULSE (EP) · 발매 2026-11-03 · 장르 댄스·아이돌 · 길이 3:11
     누적 재생 24,780,926회 · 감상자 1,046,650명
     작사 … / 작곡 … / 편곡 …
```

## 스크립트

차트 명령(`/melon:chart`)의 기본 길입니다. 셸을 쓸 수 있으면 이 스크립트가 차트 네 번, 곡 상세 100곡씩, 앨범 상세 100장씩, 재생 통계 곡마다를 동시에 4개까지 불러 표·요약·링크를 정확히 만들고 세 파일을 저장합니다. 100곡이면 15초쯤입니다(2026-12-29 측정). 100곡 차트를 이어서 또 만들면 호출이 막혀 1분 가까이 걸리고, 끝내 못 받은 재생 수는 `—`로 두고 몇 곡인지 표 아래에 적습니다. 파이썬 표준 라이브러리만 씁니다.

```bash
python3 scripts/melon_top100.py                       # 실시간 TOP100 답 틀(요약 + 12칸 표, 링크 포함)
python3 scripts/melon_top100.py --out                 # 대화용 답(1~20위) + 멜론/YYYYMMDD-HHMM_차트-top100.md·.csv·.txt(100곡 전부)
python3 scripts/melon_top100.py --chart hot100        # 발매 30일 이내 곡 차트(--days 100이면 100일)
python3 scripts/melon_top100.py --chart year --year 2015   # 2015년 연간 차트(연대는 --chart decade --year 1990)
python3 scripts/melon_top100.py --artist 태연 --out    # 그 가수 곡만, 세 파일
python3 scripts/melon_top100.py --quick               # 길이·작사·작곡·앨범 종류·재생 수 없이 빠르게
python3 scripts/melon_top100.py --format json         # 기계용(상세 칸 포함)
```

`--chart`는 `/melon:chart` 낱말과 같은 top100·daily·weekly·hot100·like·search·dj·year·decade입니다. 스크립트를 고치면 `python3 -m unittest discover -s tests`를 돌립니다.

## 제한 사항

- **수량·크기**: 차트는 한 번에 30곡까지 옵니다. 응답의 `total: 100`은 이번에 온 곡 수가 아니므로 받은 곡을 세고, 100위까지는 네 번 부릅니다. 검색·목록은 `limit` 최대 100입니다.
- **호출 제한**: 공개된 호출 한도는 없지만 짧은 사이에 100번쯤 부르면 `429`로 막힙니다(2026-12-29 확인). 막히면 10초쯤 쉬었다가 이어 부릅니다. 같은 차트를 짧은 시간에 되풀이해 부르지 말고 한 번 받은 결과를 씁니다.
- **로그인·권한**: 조회 도구 4개는 로그인 없이 씁니다. 계정 도구 2개는 멜론 OAuth가 필요하고 멜론이 승인한 앱에만 열려 있어 401로 거절됩니다.
- **데이터 시점**: 실시간 TOP100은 매시간, 일간·주간 차트는 집계 주기마다 바뀝니다. 재생 수도 계속 늘어납니다. 답에는 조회 시각을 붙입니다.
- **안 되는 기능**: 앨범 순위 차트, 지난 날짜의 일간·주간 차트(연간·연대 차트는 있음), 가사, 곡 재생 자체(링크만 줌), 계정 기능.
- **서비스 상태**: Melon MCP 서버는 베타라 도구 이름·값·응답 형식이 예고 없이 바뀔 수 있습니다.
- **비용**: 들지 않습니다. 재생 링크로 곡 전체를 들으려면 멜론 이용권이 필요할 수 있습니다.
- **개인정보·저장**: 질문 속 검색어와 ID만 멜론 서버로 갑니다. 답마다 작업 폴더 `멜론/`에 결과 `.md`·`.csv`·`.txt` 세 파일을 남깁다.
- **지역·언어**: 멜론은 국내 서비스라 국내 차트·정보 위주입니다. 해외 가수는 영어 이름으로 다시 검색하면 잘 찾습니다.
- **네트워크**: 인터넷이 필요합니다. 연결이 끊기면 도구와 스크립트가 오류를 돌려줍니다.

## 응답 다루기

도구는 같은 결과를 두 가지로 줍니다. `content[0].text`는 마크다운 표이고 `structuredContent`는 JSON입니다. 대화에서는 표를 읽고, 스크립트는 `structuredContent`를 읽습니다(`tests/test_parse.py`가 확인).

- 표의 곡·가수·앨범 이름 뒤 괄호 숫자가 ID입니다. `With (603712834)`이면 `song_id`가 603712834입니다. 답에는 이름만 쓰고 괄호 숫자는 뺍니다.
- 차트 표의 순위 칸 `7 (+1)`은 7위이고 한 칸 올랐다는 뜻입니다. `(-1)`은 내림, `(NEW)`는 새로 들어온 곡, 괄호가 없으면 그대로입니다.
- 길이(`playtime`)는 곡 상세와 앨범 상세의 수록곡에만 있습니다. 차트·검색·목록에는 없습니다.
