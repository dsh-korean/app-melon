# /melon:artist — 가수

한 가수의 소개·인기곡·앨범과, 작사·작곡·피처링으로 참여한 곡을 봅니다. 한국어로는 `/멜론:가수`입니다.

## 문법

```text
/melon:artist <가수> [보기]
```

| 칸 | 쓸 수 있는 값 | 없으면 |
|---|---|---|
| 가수 | 가수 이름 | 반드시 있어야 함 |
| 보기(맨 끝) | `곡`·`인기곡` → artist_songs, popularity / `최신곡` → artist_songs, newest / `앨범` → artist_albums, newest / `작사` → lyricist / `작곡` → composer / `작사작곡`·`작사·작곡` → lyricist_composer / `피처링` → featuring / `참여` → all | 한눈에 보기(아래) |

## 예

| 명령 | 하는 일 |
|---|---|
| `/melon:artist 태연` | 소개 몇 줄 + 인기곡 10곡 + 최근 앨범 5장 |
| `/melon:artist 리센느 앨범` | 리센느의 앨범을 최신순으로 모두 |
| `/melon:artist 태연 곡` | 태연 곡을 인기순으로 30곡 |
| `/melon:artist 태연 최신곡` | 태연 곡을 최신순으로 30곡 |
| `/melon:artist 아이유 곡 전체` | 아이유 곡 모두(대화에는 30곡, 파일에는 전체) |
| `/melon:artist 태연 작사` | 태연이 작사에 참여한 곡 |
| `/melon:artist 태연 작사작곡` | 태연이 작사·작곡에 참여한 곡 |
| `/melon:artist 태연 피처링` | 태연이 피처링한 곡 |

## 순서

1. `search_melon`(`keyword` 가수, `content_types` artist)으로 `artist_id`와 이름 표기를 얻습니다. 동명이인이 있으면 인기순 첫 번째를 고르고 무엇을 골랐는지 밝힙니다.
2. 보기에 따라 `get_melon_details`를 `ids` [artist_id]로 부릅니다.
   - 곡: `detail_type` artist_songs, `sort_order` popularity(최신곡이면 newest), `limit` 30
   - 앨범: `detail_type` artist_albums, `sort_order` newest, `limit` 100
   - 참여곡: `detail_type` artist_songs, `participation` lyricist·composer·lyricist_composer·featuring·all, `sort_order` popularity
   - 보기 뒤에 `전체`를 붙이거나(예: `태연 곡 전체`) 모두 보여 달라고 하면 `limit` 100에 `page` 2·3…으로 받은 개수가 0이 될 때까지 받습니다(아이유 곡 203개는 세 번). 대화 표는 30줄까지, 파일에는 모두 넣습니다.
3. 보기가 없으면 `get_melon_details`(artist)로 소개를, (artist_songs, popularity, `limit` 10)와 (artist_albums, newest, `limit` 5)를 함께 가져옵니다.
4. 앨범 목록에는 종류(정규·EP·싱글)가 없습니다. 표에 보일 앨범의 ID를 모아 `get_melon_details`(album)를 한 번 더 불러 `type`을 채웁니다. 곡 길이도 목록에 없으므로 `get_melon_details`(song)에 곡 ID를 모아 한 번에 받습니다.

## 답 틀

SKILL.md "답하는 법"의 공통 규칙을 따릅니다.

한눈에 보기(보기 없음):

```text
### {가수 표기} — 멜론 가수
`{조회 시각}` · {국적} · {솔로·그룹} · 데뷔 {데뷔} · 최근 앨범 '{앨범}' {발매일}

{소개 세 문장 안}

**인기곡 10**
| # | 곡 | 앨범 | 발매일 |
|---:|---|---|---|

**최근 앨범 5**
| 발매일 | 앨범 | 종류 |
|---|---|---|

다음: `/melon:artist {가수} 작사작곡` · `/melon:chart top100 {가수}`
파일: [{md 이름}](<{md 경로}>) · [{csv 이름}](<{csv 경로}>) · [{txt 이름}](<{txt 경로}>)
```

보기를 정했을 때:

```text
### {가수 표기} · {보기} — 멜론 가수 {곡 목록|앨범 목록|참여곡}
`{조회 시각}` · {N}개 · {정렬} · 가장 최근 {발매일}

| # | {보기별 열} |
|---:|---|

다음: `/melon:info {첫 곡} {가수}` · `/melon:plays {첫 곡} {가수}`
파일: [{md 이름}](<{md 경로}>) · [{csv 이름}](<{csv 경로}>) · [{txt 이름}](<{txt 경로}>)
```

| 보기 | 열(이 순서로) |
|---|---|
| 곡·인기곡·최신곡 | 곡 · 앨범 · 발매일 · 길이 |
| 앨범 | 발매일 · 앨범 · 종류 |
| 작사·작곡·작사작곡·피처링·참여 | 곡 · 부른 가수 · 앨범 · 발매일 |

- 참여곡의 "부른 가수"는 그 곡의 가수입니다. 본인 곡이면 `—`로 둡니다.
- 소개는 응답 `intro`를 세 문장 안으로 줄입니다. 줄인 말에 새 사실을 더하지 않습니다.

## 막힐 때

- 그룹 멤버의 솔로 곡은 멤버 이름으로 따로 찾아야 합니다. 그룹 이름으로 찾았는데 원하는 곡이 없으면 이 점을 알려 줍니다.
- 서버가 응답 없이 끊기면 같은 호출을 한 번 더 합니다.
