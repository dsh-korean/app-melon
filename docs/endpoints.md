# Melon MCP 도구 — 직접 시험해서 되는 것

로그인 없이 실제로 불러 결과가 온 도구와 값만 적습니다. 로그인이 필요한 도구·값(시험에서 `401`)은 넣지 않았습니다.

| 항목 | 값 |
|---|---|
| 시험한 날 | 2026-12-29 (KST) |
| 서버 | `https://mcp.melon.com/mcp`, `Melon MCP Server` 2.3.0 (베타) |
| 연결 | Streamable HTTP(JSON-RPC `POST`). `initialize` 없이 `tools/call`만 보내도 답함 |
| 머리글 | `User-Agent`가 없으면 `403` |
| ID | 곡·앨범·가수·영상·플레이리스트 ID는 숫자로 된 **문자열**로 넘김 |
| 응답 | `content[0].text`는 마크다운 표, `structuredContent`는 같은 내용의 JSON |
| 인자 오류 | `isError`가 참이고, 고칠 점과 고를 수 있는 값을 한국어로 알려 줌 |
| 호출 한도 | 공개된 값은 없음. 짧은 사이에 100번쯤 부르면 `429`(아래 "연달아 부를 때") |

## 한눈에

| 도구 | 하는 일 | 한 번에 최대 | 쪽 넘기기 |
|---|---|---|---|
| `search_melon` | 검색 | 100개(`limit`) | `page` |
| `list_melon_music` | 차트, 최신 발매, 장르, 추천 플레이리스트 | 차트 30곡, 나머지 100개 | `page` |
| `get_melon_details` | 상세, 가수의 곡·앨범, 수록곡, 재생 수 | 상세는 곡 200개, 목록은 100개, 재생 수는 1곡 | 목록만 `page` |
| `play_on_melon` | 재생 링크 | 곡 200개까지 확인 | 없음 |

## 도구별

### `search_melon` — 검색

| 인자 | 시험해서 된 값 |
|---|---|
| `keyword` (필수) | 낱말 |
| `content_types` | 목록. `song`, `album`, `artist`, `video`, `playlist`. 빼면 모든 종류를 한 번에(통합 검색) |
| `sort_order` | `popularity`(기본), `accuracy`, `newest` |
| `limit` | 1~100(기본 10). 101은 거절 |
| `page` | 1부터 |

- 응답은 종류마다 `total`, `has_more`, 목록입니다. `limit`은 종류마다 적용됩니다. '사랑'을 `limit` 100으로 찾으면 곡·앨범·영상·플레이리스트 100개씩, 가수 40명(있는 만큼)이 왔습니다.
- `total`은 1,000에서 멈추고 `has_more`는 10쪽에서 거짓이 되지만, '사랑' 곡 검색은 11쪽과 50쪽에도 100개가 왔습니다. 끝은 받은 개수가 0일 때로 판단합니다.
- 곡에는 길이가 없습니다. 앨범에는 종류(`type`)와 곡 수, 영상에는 `mv_id`, 플레이리스트에는 `playlist_seq`·`song_count`·만든 이·태그가 옵니다.

### `list_melon_music` — 차트와 목록

| 인자 | 시험해서 된 값 |
|---|---|
| `list_type` (필수) | 아래 표 |
| `genre` | 장르 이름. `genre_`로 시작하는 목록에 필수 |
| `sub_genre` | 세부 장르 이름(예: `발라드 90'` 또는 `90'`). `genre_songs`에만 들음 |
| `year` | `chart_year`·`chart_decade`에 필수. `1995`를 넣은 연대 차트는 1990년대로 옴 |
| `region` | `all`(기본), `domestic`(국내), `foreign`(해외). 최신 발매의 곡·앨범에 씀 |
| `limit` | 1~100(기본 30). 101은 거절 |
| `page` | 1부터 |

| `list_type` | 받는 것 | 한도와 쪽 |
|---|---|---|
| `chart_top100`, `chart_daily`, `chart_weekly` | 실시간, 일간, 주간 차트 | `limit` 100이어도 한 쪽 30곡. 4쪽이 91~100위, 5쪽은 거절 |
| `chart_hot100_30d`, `chart_hot100_100d` | 발매 30일·100일 이내 곡 차트 | 위와 같음 |
| `chart_hottrack_likes`, `chart_hottrack_search`, `chart_hottrack_dj` | 핫트랙(좋아요·검색·DJ) | 위와 같음 |
| `chart_year`, `chart_decade` | 연간, 연대 차트 | 위와 같음 |
| `new_songs`, `new_albums`, `new_videos` | 최신 발매 | 100개. 곡은 `has_more`가 5쪽에서 거짓이 되지만 12쪽에도 100곡이 옴 |
| `curated_today`, `curated_theme` | 멜론 추천 플레이리스트 | 8개, 12개. 한 쪽뿐 |
| `genre_popular_songs` | 장르 인기곡 | 50곡이 전부 |
| `genre_songs` | 장르 곡 | 100개. 10쪽(1,000곡) 뒤 0개 |
| `genre_masterpieces` | 명반(앨범) | 100개 |
| `genre_playlists` | 장르 플레이리스트 | 100개가 전부 |

- 차트의 곡에는 `rank`와 `rank_change`가 옵니다. `+2`는 두 칸 오름, `-1`은 한 칸 내림, `NEW`는 새로 들어온 곡이고, 순위가 그대로면 칸이 없습니다.
- 핫트랙은 100곡 모두 `NEW`로 오고, 연간·연대에는 `rank_change`가 없습니다. 이 차트에서는 변동을 쓰지 않습니다.
- 차트에는 곡 길이가 없습니다. 장르는 `댄스, 아이돌`처럼 글자 하나로 옵니다. `chart_url`은 멜론 차트 페이지입니다.
- 장르 이름과 세부 장르 이름이 틀리면 오류 글에 고를 수 있는 이름이 모두 옵니다. 세부 장르 목록만 따로 받는 도구는 없습니다.

### `get_melon_details` — 상세

| 인자 | 시험해서 된 값 |
|---|---|
| `detail_type` (필수) | 아래 표 |
| `ids` (필수) | 문자열 ID 목록 |
| `participation` | `artist_songs`에만. `all`(기본), `featuring`, `lyricist_composer`, `lyricist`, `composer` |
| `sort_order` | `artist_songs`·`artist_albums`에만. `newest`(기본), `alphabetical`, `popularity` |
| `limit`, `page` | 목록에만. `limit` 1~100(기본 30) |

| `detail_type` | 받는 것 | `ids` |
|---|---|---|
| `song` | 길이, 장르, 작사·작곡·편곡, `melon_url` | 200개를 한 번에(약 1.3초) |
| `album` | 종류(`type`: 정규·EP·싱글 등), 소개, 수록곡과 길이, `melon_url` | 100개를 한 번에(약 0.9초) |
| `artist` | 국적, 솔로·그룹, 데뷔, 소개, 멤버, `melon_url` | 여러 개 |
| `artist_songs` | 가수의 곡 | 하나. 아이유 곡 203개는 3쪽에서 끝, 4쪽은 0개 |
| `artist_albums` | 가수의 앨범. 종류는 없음 | 하나 |
| `dj_playlist_tracks` | 검색·추천 플레이리스트의 수록곡 | 하나. 451곡 플레이리스트는 5쪽에 51곡, 6쪽은 0개 |
| `song_stats` | `streaming_count`(총 재생 수), `user_count`(감상자 수) | 하나. 둘을 넣으면 거절 |

- 없는 ID가 섞이면 나머지는 그대로 오고 `errors`에 그 ID가 적힙니다. 모두 없으면 오류입니다.
- `dj_playlist_tracks`의 `total`은 그 쪽에 온 곡 수입니다. 전체 곡 수는 검색·추천 목록의 `song_count`를 씁니다.
- `dj_playlist_tracks`의 `melon_url`(`mymusic/dj/mymusicdjplaylistview_inform.htm?plylstSeq=…`)은 열립니다. `user_playlist_tracks`의 주소(`mymusic/playlist/…`)는 '내가 만든 플레이리스트' 보기라 추천·검색 플레이리스트에서는 오류 쪽(`mymusiccommon_exception`)으로 넘어갑니다.
- 가수의 `melon_url`은 소식 쪽(`artist/timeline.htm`)입니다. 소개가 있는 `artist/detail.htm` 주소도 열립니다.

### `play_on_melon` — 재생 링크

| 인자 | 시험해서 된 값 |
|---|---|
| `song_ids` | 곡 ID 목록. 200곡을 한 링크로 받음(주소 약 3,800자) |
| `album_ids` | 앨범 ID 목록 |
| `playlist_seqs` | 플레이리스트 번호 목록 |
| `mv_id` | 영상 ID 하나. 돌려주는 주소가 영상 페이지(`video/detail2.htm`) |

- 한 번에 한 종류만 넣습니다. 섞으면 거절합니다. 응답의 `url`을 열면 멜론 앱·웹에서 재생됩니다.

## 연달아 부를 때

`song_stats`를 동시에 4개씩 이어서 부른 값입니다.

| 방법 | 부른 수 | 걸린 시간 | 결과 |
|---|---:|---:|---|
| 멈추지 않고 | 104 | 4.0초 | 100번 뒤 `429` |
| 차트 하나 만들기(차트·상세·재생 수) | 105 | 8.2초 | 모두 성공 |

- `429` 답에는 언제 다시 부르라는 안내가 없습니다. 조금씩 풀리므로, 스크립트는 3초씩 쉬며 45초까지 다시 부릅니다.
- 차트 스크립트로 100곡 차트를 두 번 이어서 만들면 첫 번째는 13초, 두 번째는 49초가 걸렸고 두 번째는 12곡의 재생 수를 받지 못했습니다.

## 다시 시험하기

서버가 베타라 이름·인자·한도가 바뀔 수 있습니다. 이 표는 위 "시험한 날"의 값입니다.
