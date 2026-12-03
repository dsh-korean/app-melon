# /melon:artist — 가수

한 가수의 소개·인기곡·앨범과, 작사·작곡·피처링으로 참여한 곡을 봅니다. 한국어로는 `/멜론:가수`입니다.

## 문법

```text
/melon:artist <가수> [보기]
```

| 칸 | 쓸 수 있는 값 | 없으면 |
|---|---|---|
| 가수 | 가수 이름 | 반드시 있어야 함 |
| 보기(맨 끝) | `곡`·`인기곡` → songs, POP / `최신곡` → songs, NEW / `앨범` → albums, NEW / `작사` → L / `작곡` → C / `작사작곡`·`작사·작곡` → LC / `피처링` → F / `참여` → A | 한눈에 보기(아래) |

## 예

| 명령 | 하는 일 |
|---|---|
| `/melon:artist 태연` | 소개 몇 줄 + 인기곡 10곡 + 최근 앨범 5장 |
| `/melon:artist 리센느 앨범` | 리센느의 앨범을 최신순으로 모두 |
| `/melon:artist 태연 곡` | 태연 곡을 인기순으로 30곡 |
| `/melon:artist 태연 최신곡` | 태연 곡을 최신순으로 30곡 |
| `/melon:artist 태연 작사` | 태연이 작사에 참여한 곡 |
| `/melon:artist 태연 작사작곡` | 태연이 작사·작곡에 참여한 곡 |
| `/melon:artist 태연 피처링` | 태연이 피처링한 곡 |

## 순서

1. `search_melon_music_contents`(`keyword` 가수, `content_types` ARTIST)로 `artist_id`와 이름 표기를 얻습니다. 동명이인이 있으면 인기순 첫 번째를 고르고 무엇을 골랐는지 밝힙니다.
2. 보기에 따라 `get_artist_contents`를 부릅니다.
   - 곡: `content_type` songs, `sort_order` POP(최신곡이면 NEW), `limit` 30
   - 앨범: `content_type` albums, `sort_order` NEW
   - 참여곡: `content_type` songs, `participation_type` L·C·LC·F·A, `sort_order` POP
3. 보기가 없으면 `get_music_content_details`(artist)로 소개를, `get_artist_contents`(songs, POP, `limit` 10)와 (albums, NEW, `limit` 5)를 함께 가져옵니다.

## 답 모양

- 맨 앞: 가수 이름 표기와 무엇을 보여 주는지(예: "태연 (TAEYEON) · 작사 참여곡 · 인기순").
- 곡 표: `번호 | 곡 | 앨범 | 발매일`
- 앨범 표: `앨범 | 발매일 | 종류`
- 한눈에 보기: 소개 세 문장 안 → 인기곡 표 → 최근 앨범 표.
- 참여곡이 없으면 "멜론에 <보기> 참여곡이 없다"고 말합니다.

## 막힐 때

- 그룹 멤버의 솔로 곡은 멤버 이름으로 따로 찾아야 합니다. 그룹 이름으로 찾았는데 원하는 곡이 없으면 이 점을 알려 줍니다.
- 서버가 응답 없이 끊기면 같은 호출을 한 번 더 합니다.
