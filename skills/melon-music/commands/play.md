# /melon:play — 재생 링크

곡·앨범·플레이리스트·뮤직비디오를 멜론에서 바로 여는 재생 링크와 상세 페이지 링크를 만듭니다. 한국어로는 `/멜론:재생`입니다.

## 문법

```text
/melon:play [곡|앨범|플레이리스트|영상] <이름> [가수]
```

| 칸 | 쓸 수 있는 값 | 없으면 |
|---|---|---|
| 종류(맨 앞) | `곡`·`song` / `앨범`·`album` / `플레이리스트`·`playlist` / `영상`·`video` | 곡 |
| 이름 | 찾을 이름. 곡·앨범·영상은 뒤에 가수를 붙이면 더 정확합니다 | 반드시 있어야 함 |

## 예

| 명령 | 하는 일 |
|---|---|
| `/melon:play With 리센느` | 리센느 'With' 재생 링크 |
| `/melon:play 앨범 PULSE` | 앨범 'PULSE' 전체 재생 링크 |
| `/melon:play 플레이리스트 드라이브` | '드라이브' 플레이리스트 재생 링크 |
| `/melon:play 영상 With 리센느` | 'With' 뮤직비디오 재생 링크 |

## 순서

1. `search_melon_music_contents`를 종류에 맞는 `content_types`(SONG·ALBUM·PLAYLIST·VIDEO)로 부르고 하나를 고릅니다.
2. `create_playback_url`에 고른 종류의 ID 하나만 넣습니다: 곡은 `song_ids`, 앨범은 `album_ids`, 플레이리스트는 `playlist_seqs`, 영상은 `mv_id`. 종류를 섞지 않습니다.
3. 곡·앨범·영상은 `get_music_content_url`(`content_type` song·album·video, 소문자, `content_id`)로 상세 페이지 링크도 만듭니다. 가수 페이지는 이 도구에 없으므로 SKILL.md "링크"의 가수 상세 꼴을 씁니다.

## 답 틀

SKILL.md "답하는 법"의 공통 규칙을 따릅니다.

```text
### ▶ '{이름}' · {가수} — 멜론 재생 링크
`{조회 시각}` · {곡|앨범|플레이리스트|영상} · {앨범 또는 곡 수} · 발매 {발매일}

| 링크 | 주소 |
|---|---|
| 멜론에서 재생 | {create_playback_url 결과} |
| 멜론 페이지 | {get_music_content_url 결과, 없으면 —} |

다음: `/melon:info {이름} {가수}` · `/melon:plays {이름} {가수}`
파일: [{md 이름}](<{md 경로}>) · [{csv 이름}](<{csv 경로}>) · [{txt 이름}](<{txt 경로}>)
```

- "멜론 페이지" 칸: 곡 `song`, 앨범 `album`, 영상 `video`(`mv_id`), 플레이리스트는 검색·추천 모두 `dj_playlist`로 `get_music_content_url`을 부릅니다(`general_playlist` 주소는 남의 플레이리스트에서 오류 쪽으로 넘어감). 가수는 SKILL.md "링크"의 가수 상세 꼴을 씁니다.
- 수치 줄의 둘째 칸은 곡이면 앨범 이름, 앨범·플레이리스트면 곡 수, 영상이면 길이입니다.

## 막힐 때

- 재생은 멜론 앱이나 웹에서 일어납니다. 대화에서 소리를 내지는 못합니다.
- 곡 전체를 들으려면 멜론 이용권이 필요할 수 있습니다.
- 서버가 응답 없이 끊기면 같은 호출을 한 번 더 합니다.
