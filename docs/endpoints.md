# Melon MCP 도구 — 직접 시험해서 되는 것

로그인 없이 실제로 불러 결과가 온 도구와 값만 적습니다. 로그인이 필요한 도구·값(시험에서 `401`·`invalid_token`)은 넣지 않았습니다.

| 항목 | 값 |
|---|---|
| 시험한 날 | 2026-12-03 (KST) |
| 서버 | `https://mcp.melon.com/mcp`, `Melon MCP Server` 1.12.4 (베타) |
| 연결 | Streamable HTTP(JSON-RPC `POST`). `initialize` 뒤 받은 `mcp-session-id`를 다음 요청에 붙임 |
| 머리글 | `User-Agent`가 없으면 `403` |
| ID | 곡·앨범·가수·영상·플레이리스트 ID는 모두 **문자열**로 넘김 |
| 응답 | `content[0].text`에 파이썬 사전 꼴 글(작은따옴표, `true`·`false` 소문자). JSON으로 읽히지 않음 |
| 인자 오류 | 한도를 넘는 값은 서버가 `Error executing tool …: validation error`로 거절(잘라 주지 않음) |

## 한눈에

| 도구 | 하는 일 | 한 번에 최대 | 쪽 넘기기 |
|---|---|---|---|
| `get_music_chart` | 차트 | 30곡(`size`), `start` 1~100 | `start` 1·31·61·91 |
| `search_melon_music_contents` | 검색 | 100개(`limit`) | `page`, 12쪽(1,200개)까지 새 결과 확인 |
| `get_music_content_details` | 곡·앨범·가수 상세 | ID 200개까지 확인 | 없음 |
| `get_artist_contents` | 가수의 곡·앨범 | 100개(`limit`) | `page` |
| `get_music_content_url` | 멜론 페이지 주소 | 1개 | 없음 |
| `create_playback_url` | 재생 링크 | 곡 200개까지 확인 | 없음 |
| `get_genres` | 장르 코드 | 전체 | 없음 |
| `get_music_contents_by_genre` | 장르별 곡·명반·플레이리스트 | 100개(`limit`) | `page`, 곡은 10쪽(1,000곡)까지 |
| `get_latest_music_contents` | 최신 발매 | 100개(`limit`) | `page`, 12쪽(1,200곡)까지 새 결과 확인 |
| `get_melon_curated_playlists` | 멜론 추천 플레이리스트 | 응답 그대로 | 없음 |
| `get_playlist_tracks` | 플레이리스트 수록곡 | 100곡(`limit`) | `page` |
| `get_song_streaming_report` | 곡 누적 재생·감상자 | 곡 1개 | 없음 |

## 도구별

### `get_music_chart` — 차트

| 인자 | 시험해서 된 값 |
|---|---|
| `chart_type` (필수) | `TOP_100`, `DAILY`, `WEEKLY`, `HOT_TRACK_LIKE`, `HOT_TRACK_SEARCH`, `HOT_TRACK_DJ`, `HOT_100` |
| `hot_100_filter` | `D30`(기본, 발매 30일), `D100`(발매 100일). `HOT_100`에서만 |
| `start` | 1~100. `start` 91이면 10곡, 100이면 1곡. 101은 거절 |
| `size` | 1~30. 31은 거절 |

- 응답 `pageable`의 `count: 100`·`total`은 실제 곡 수가 아닙니다. 받은 곡을 셉니다.
- 100위 전체는 `start` 1·31·61·91로 네 번 부릅니다.
- 곡마다 `current_rank`, `past_rank`, `rank_type`(UP·DOWN·NONE·NEW), 곡·가수·앨범 ID, 발매일, 길이, 장르가 옵니다. 응답에 `chart_url`이 있습니다.

### `search_melon_music_contents` — 검색

| 인자 | 시험해서 된 값 |
|---|---|
| `keyword` (필수) | 낱말 |
| `content_types` | 목록. `SONG`, `ALBUM`, `ARTIST`, `VIDEO`, `PLAYLIST`. 빼면 모든 종류를 한 번에(통합 검색) |
| `sort_order` | `POP`(기본), `ACC`, `NEW` |
| `limit` | 1~100(기본 10). 101은 거절 |
| `page` | 1부터 |

- 통합 검색의 `limit`은 종류마다 적용됩니다. '사랑'을 `limit` 100으로 찾으면 곡·앨범·영상·플레이리스트 100개씩, 가수 38개(있는 만큼)가 왔습니다.
- `pageable.total`은 1,000에서 멈추고 `has_more`는 10쪽에서 거짓이 되지만, '사랑' 곡 검색은 11·12·50쪽에도 앞 쪽과 겹치지 않는 새 곡 100개가 왔습니다. 끝은 받은 개수가 0일 때로 판단합니다.
- 영상은 `mv_id`, 플레이리스트는 `playlist_seq`·`song_count`·태그가 옵니다.

### `get_music_content_details` — 상세

| 인자 | 시험해서 된 값 |
|---|---|
| `content_type` (필수) | `song`, `album`, `artist` (소문자) |
| `content_ids` (필수) | 문자열 ID 목록. 곡 200개(2.6초), 앨범 60개, 가수 10개를 한 번에 받음 |

- 곡: 작사·작곡·편곡이 옵니다. 앨범: 종류(`type.name`: 정규·EP·싱글 등)와 디스크별 수록곡이 옵니다.

### `get_artist_contents` — 가수의 곡·앨범

| 인자 | 시험해서 된 값 |
|---|---|
| `artist_id` (필수) | 문자열 |
| `content_type` (필수) | `songs`, `albums` |
| `participation_type` | 곡일 때만. `A`(전체), `F`(피처링), `LC`(작사·작곡), `L`(작사), `C`(작곡) |
| `sort_order` | `NEW`(기본), `ALPHABET`, `POP` |
| `limit` | 1~100. 101은 거절 |
| `page` | 1부터. 아이유 곡 203개는 3쪽에서 끝, 그 뒤는 0개 |

### `get_music_content_url` — 멜론 페이지 주소

| 인자 | 시험해서 된 값 |
|---|---|
| `content_type` (필수) | `song`, `album`, `video`, `dj_playlist`(플레이리스트, 검색·추천 모두). `general_playlist`도 주소는 오지만 '내가 만든 플레이리스트' 보기(`mymusic/playlist/…`)라 추천·검색 플레이리스트는 오류 쪽(`mymusiccommon_exception`)으로 넘어감(6개 모두) |
| `content_id` (필수) | 문자열 ID 하나 |

- 가수 페이지는 이 도구에 없습니다.
- 같은 플레이리스트 번호로 `dj_playlist` 주소(`mymusic/dj/mymusicdjplaylistview_inform.htm?plylstSeq=…`)는 200으로 열리고 제목(`og:title`)이 플레이리스트 제목과 같았습니다.

### `create_playback_url` — 재생 링크

| 인자 | 시험해서 된 값 |
|---|---|
| `song_ids` | 곡 ID 목록. 200곡을 한 링크로 받음(주소 약 4,300자) |
| `album_ids` | 앨범 ID 목록 |
| `playlist_seqs` | 플레이리스트 번호 목록 |
| `mv_id` | 영상 ID 하나 |

- 한 번에 한 종류만 넣습니다. 링크를 열면 멜론 앱·웹에서 재생됩니다.

### `get_genres` — 장르 코드

| 인자 | 시험해서 된 값 |
|---|---|
| `genre_code` | 빼면 큰 장르 30개(`GN0100` 발라드 … `GN3000` 캐롤). 넣으면 그 장르의 세부 장르(예: `GN0100` → `GN0102` 발라드 80' ~ `GN0105` 발라드 10') |

### `get_music_contents_by_genre` — 장르별

| 인자 | 시험해서 된 값 |
|---|---|
| `content_type` (필수) | `songs`, `popular_songs`, `playlists`, `masterpieces`(명반, 앨범) |
| `genre_code` (필수) | `get_genres`의 코드 |
| `sub_genre_code` | `songs`일 때만. `get_genres`(`genre_code`)가 준 코드. 예: `GN0102`(1987~1989년 곡이 옴) |
| `limit` | 1~100 |
| `page` | 1부터. `songs`는 10쪽(1,000곡) 뒤 0개 |

- `popular_songs`는 `limit` 100이어도 50곡까지 옵니다. `playlists`는 100개에서 끝납니다.
- `songs`의 `pageable.total`은 -1로 옵니다.
- 없는 세부 장르 코드(예: `GN0101`)는 오류 없이 무시되어 큰 장르 결과가 그대로 옵니다. 코드는 `get_genres`에서 받은 것만 씁니다.

### `get_latest_music_contents` — 최신 발매

| 인자 | 시험해서 된 값 |
|---|---|
| `content_type` (필수) | `songs`, `albums`, `videos` |
| `region` | `ALL`(기본), `IN`(국내), `OUT`(해외). 영상에는 쓰지 않음 |
| `limit` | 1~100 |
| `page` | 1부터. `has_more`가 5쪽에서 거짓이 되지만 12쪽까지 겹치지 않는 새 곡 100개씩 옴 |

### `get_melon_curated_playlists` — 멜론 추천 플레이리스트

| 인자 | 시험해서 된 값 |
|---|---|
| `recommend_type` (필수) | `today`, `theme` |

- 플레이리스트마다 번호, 제목, 설명, 곡 수, 만든 이, 태그가 옵니다. 칸 이름은 `today`가 `playlist_seq`·`song_count`, `theme`가 `plylst_seq`·`song_cnt`로 다릅니다. 수록곡은 `get_playlist_tracks`로 따로 받습니다.

### `get_playlist_tracks` — 플레이리스트 수록곡

| 인자 | 시험해서 된 값 |
|---|---|
| `playlist_seq` (필수) | 문자열 |
| `limit` | 1~100 |
| `page` | 1부터. 175곡 플레이리스트는 1쪽 100곡, 2쪽 75곡 |

- `pageable.total`은 전체 곡 수가 아니라 그 쪽에 온 곡 수입니다. 전체 곡 수는 검색·추천 목록의 `song_count`를 씁니다.

### `get_song_streaming_report` — 누적 재생·감상자

| 인자 | 시험해서 된 값 |
|---|---|
| `song_id` (필수) | 문자열 하나 |
| `report_type` (필수) | `public` |

- 응답은 `{'streaming_count': N, 'user_count': M}` 한 줄입니다. 반올림 없는 정수이고, 가장 큰 값은 '봄날' 1,101,020,939회였습니다.
- 여러 곡을 한 번에 받는 방법은 없어 곡마다 부릅니다.

## 연달아 부를 때

`get_song_streaming_report`(public)를 한 세션에서 불러 잰 값입니다. 모두 460번 불렀고 막힘(`429`)·실패는 한 번도 없었습니다.

| 방법 | 부른 수 | 걸린 시간 | 초당 | 한 번 걸린 시간(중간 / 95%) |
|---|---:|---:|---:|---|
| 순서대로 1개씩 | 60 | 4.8초 | 12 | 77ms / 109ms |
| 동시에 20개 | 200 | 1.1초 | 178 | 64ms / 445ms |
| 동시에 50개 | 200 | 0.6초 | 343 | 96ms / 263ms |

- 공개된 호출 한도는 없고, 이 정도 양에서는 서버가 막지 않았습니다. 더 많이 부르면 막힐 수 있으니 스크립트는 동시에 8개까지만 부릅니다.
- 그 밖의 도구도 한 번에 대개 20~650ms였습니다(곡 상세 200개 묶음은 2.6초).

## 다시 시험하기

서버가 베타라 이름·인자·한도가 바뀔 수 있습니다. 이 표는 위 "시험한 날"의 값입니다.
