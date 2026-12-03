# Melon 플러그인 구조

DSH에 멜론 정보를 잇는 플러그인입니다. 멜론과 실제로 말하는 일은 DSH에 들어 있는 MCP 연결 도구가 맡고, 이 플러그인은 그 도구를 **언제·어떻게** 쓰는지를 모델과 사용자에게 알려 줍니다.

## 연결 구조

```mermaid
flowchart LR
  U["사용자"] -->|"/melon:분야 낱말"| C["client.js<br/>/ 메뉴 Melon 줄과 하위 목록"]
  C -->|"대기열에 질문 보내기"| S["DSH 세션"]
  U -->|"평소 질문<br/>'태연 몇 위야'"| S
  H["index.js<br/>Host 부분"] --> R["lib/routing.js<br/>melon:routing 구간"]
  H --> K["lib/skill.js<br/>melon-music 스킬 등록"]
  R -->|"시스템 프롬프트"| M["모델"]
  K -->|"스킬 목록·본문"| M
  S --> M
  M -->|"mcp__melon__* 호출"| P["@deepseek-ai/dsh-mcp-client<br/>(cordis.patch.yml의 melon-mcp)"]
  P -->|"Streamable HTTP"| W["mcp.melon.com/mcp<br/>(카카오엔터테인먼트, 베타)"]
  K -.->|"차트를 만들 때(셸이 있으면)"| Y["skills/melon-music/scripts/<br/>melon_top100.py"]
  Y -.->|"HTTP"| W
```

| 출발 | 도착 | 무엇이 오가나 |
|---|---|---|
| 사용자 | `client.js` | `/melon:<분야>` 뒤의 낱말, 또는 `/melon`·`/멜론` 뒤의 질문 |
| `client.js` | DSH 세션 | `/melon:<분야>` 줄과 "스킬의 `commands/<분야>.md`대로 처리하라"는 지시, 또는 자유 질문(대기열, 하던 일을 끊지 않음) |
| `lib/routing.js` | 모델 | 낱말 → 도구 안내(시스템 프롬프트 `melon:routing`, MCP 서버 안내 바로 뒤) |
| `lib/skill.js` | 모델 | `melon-music` 스킬(모델만 부름) |
| 모델 | MCP 연결 도구 | `mcp__melon__<도구>` 호출 |
| MCP 연결 도구 | Melon 서버 | JSON-RPC(Streamable HTTP), 키 없음 |
| 스킬 스크립트 | Melon 서버 | 차트를 네 번 나눠 받고 곡·앨범 정보와 재생 통계로 채워 chart.md 답 틀과 `.md`·`.csv`·`.txt` 세 파일로 |

## 책임 나누기

| 부품 | 맡는 일 | 맡지 않는 일 |
|---|---|---|
| `cordis.patch.yml` | MCP 연결 항목(`melon-mcp`)과 이 플러그인(`melon`)을 DSH에 넣기 | 도구 안내 글(연결 도구에 그런 칸이 없음) |
| `index.js` | Host 부분 진입점. 라우팅과 스킬을 등록 | 직접 멜론 호출 |
| `lib/routing.js` | 일상어 → 도구 안내, 조회 도구 12개·계정 도구 6개 목록, 답하는 규칙 | 여러 단계 순서(스킬 몫) |
| `lib/skill.js` | `skills/melon-music/SKILL.md`를 읽어 `runtime` 스킬로 등록(`/` 메뉴에 안 나옴) | 스킬 내용 |
| `skills/melon-music/` | `commands/<분야>.md`마다 하위 명령의 문법·도구 순서·답 틀, 상황별 순서, 답하는 법(모든 분야의 공통 틀), 제한 사항, 파일 저장 스크립트 | DSH 등록 |
| `client.js` | `/` 메뉴 Melon 한 줄, 고르기·Space·Tab으로 `/melon:` 하위 목록 열기, Tab으로 첫 낱말 목록(`/melon:chart:` → top100 …) 열기, 하위 명령 칩(첫 낱말·한국어 이름 포함), 알 수 없는 하위 명령 거절, 빈 `/melon` → TOP100 1~10위 요청, 첨부 거절 | 명령 뒤 낱말 해석과 도구 호출(스킬을 따르는 모델 몫) |
| `scripts/check-tools.mjs` | 안내·문서에 나온 도구 이름을 실제 서버와 대조 | 시험 안에서 네트워크 쓰기(시험은 오프라인) |

## 요청 순서: `/melon 태연 몇 위야`

```mermaid
sequenceDiagram
  participant U as 사용자
  participant C as client.js
  participant S as DSH 세션
  participant M as 모델
  participant P as MCP 연결 도구
  participant W as Melon 서버
  U->>C: /melon 태연 몇 위야 (Enter)
  C->>S: prompt("/melon 요청: 태연 몇 위야 …", queue)
  S->>M: 질문 + 시스템 프롬프트(melon:routing) + 스킬 목록
  M->>P: search_melon_music_contents(태연, ARTIST)
  loop start 1·31·61·91
    M->>P: get_music_chart(TOP_100, start, size 30)
    P->>W: tools/call
    W-->>P: 30곡
  end
  M->>P: get_music_chart(HOT_100, D100) 네 번
  M-->>U: 어느 차트·조회 시각과 함께 순위 답
```

| 단계 | 부품 | 하는 일 |
|---|---|---|
| 1 | `client.js` | 줄 앞 `/melon`을 알아보고 질문을 지시와 함께 대기열로 보냄 |
| 2 | DSH | 시스템 프롬프트에 `melon:routing`, 스킬 목록에 `melon-music`을 넣어 모델에 넘김 |
| 3 | 모델 | 가수 이름 표기를 검색으로 확인 |
| 4 | 모델 | TOP100을 30곡씩 네 번 받아 그 가수 곡을 고름 |
| 5 | 모델 | HOT 100(발매 100일 이내)도 같은 방법으로 봄 |
| 6 | 모델 | 차트 이름과 조회 시각을 맨 앞에 두고 답함 |

## 지킬 경계

- 도구 이름은 서버가 정합니다. 안내·스킬·상세 설명에 새 이름을 쓰면 `npm run check:tools`로 실제 서버와 맞춰 봅니다.
- 계정 도구 6개는 로그인이 막혀 있으므로 안내·스킬에서 쓸 수 있다고 말하지 않습니다(`test/routing.test.js`, `test/card.test.js`).
- `systemPrompt`·`skills` 서비스는 `ctx.inject`로 받습니다. 서비스가 없는 DSH에서도 플러그인이 떠야 합니다.
- 라우팅 구간 글은 고정 문자열(`interpolate: false`)로 둡니다. 바뀌는 값(시각 등)을 넣으면 프롬프트 앞부분 캐시가 깨집니다.
- `cordis.patch.yml`의 `id`(`melon-mcp`, `melon`)는 바꾸지 않습니다. 사용자 설정이 id로 저장됩니다.
- 화면 쪽은 질문을 보내기만 하고 승인·도구 호출을 대신하지 않습니다.
- `SKILL.md` 머리말의 `user-invocable: false`를 지우지 않습니다. DSH는 작업 모드마다 스킬 파일(`~/.agents/skills/melon-music` 링크 포함)을 다시 읽어 플러그인이 등록한 같은 이름을 덮으므로, 파일 쪽도 `/` 메뉴에서 빠져 있어야 Melon 묶음 하나만 보입니다(`test/skill.test.js`).
- 결과 `.md`·`.csv`·`.txt` 파일(작업 폴더 `멜론/`)은 모델이 DSH 파일 도구나 스크립트로 쓰고, DSH `present` 도구로 건네 답 아래 파일 카드가 되게 합니다. 플러그인 코드는 파일을 쓰지 않고, 이름·내용·건네는 규칙은 SKILL.md "결과 파일"이 원본입니다. 답 틀 끝의 링크 `파일:` 줄과 `present` 규칙은 `test/skill.test.js`가 지킵니다.
- 하위 명령 이름 목록과 Tab으로 여는 첫 낱말(`choices`)은 `client.js`의 `COMMANDS`가 원본입니다. 첫 낱말은 분야 파일 "문법"의 맨 앞 칸 값과 같게 두고, 장르 이름은 `commands/genre.md` 목록과 같아야 합니다(`test/client.test.js`). DSH는 명령 칩 뒤에서 `/` 메뉴를 끄므로(`claimed` 단계) 첫 낱말은 칩이 되기 전 콜론 한 단계(`/melon:chart:weekly`)로 받고, 보낼 때 `/melon:chart weekly`로 풀어 씁니다. 새 하위 명령을 더하면 `skills/melon-music/commands/<이름>.md`, SKILL.md 표, 상세 설명 "분야별 명령" 표를 함께 더합니다(`test/client.test.js`, `test/skill.test.js`, `test/card.test.js`).
