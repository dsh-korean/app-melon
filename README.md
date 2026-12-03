# Melon

DeepSeek Harness(DSH) 대화에서 멜론 차트와 곡·앨범·아티스트·플레이리스트 정보를 찾는 플러그인 `@dsh-korean/app-melon`입니다. 카카오엔터테인먼트의 Melon MCP 서버(베타)에 연결하고, 멜론 로그인 없이 쓰는 조회 기능만 제공합니다. 따로 넣을 키는 없습니다.

- 대화에서 "몇 위야", "신곡" 같은 말을 알아듣고 AI가 알맞은 Melon 도구를 부릅니다.
- `/melon`(또는 `/멜론`) 뒤 `chart`·`search`·`artist`·`new`·`genre`·`playlist` 같은 분야별 명령으로 바로 물어볼 수 있습니다.
- 답은 작업 폴더 `멜론/`에 `.md`·`.csv`·`.txt` 세 파일로도 저장됩니다.

쓰는 법·명령·한도·제한 사항은 [docs/DETAIL.md](docs/DETAIL.md)에 있습니다.

멜론·DeepSeek 공식 플러그인이 아니에요.

## 설치

GitHub에서 이 버전을 DSH에 바로 받습니다(`dsh`는 `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh`에 있습니다). 플러그인이 쓰는 npm 패키지도 함께 받고, 플러그인 상세 화면 **코드 소스**에 이 GitHub 주소가 보입니다.

```bash
dsh plugin --profile desktop add github:dsh-korean/app-melon#v0.6.0
```

그다음 DSH를 완전히 끄고(⌘Q) 다시 켜면 플러그인 화면에 **Melon** 카드가 생깁니다.

## DSH Korean

| 서비스 | 계정 |
|---|---|
| GitHub | [@dsh-korean](https://github.com/dsh-korean) |
| Discord | |

## 제작자

**이영민** (李榮敏)

| 서비스 | 계정 |
|---|---|
| GitHub | [@LYNGMN](https://github.com/LYNGMN) |
| X | [@LYNGMN](https://x.com/LYNGMN) |
| Bluesky | [@dev.youngmin.kr](https://bsky.app/profile/dev.youngmin.kr) |

## 라이선스

MIT. 멜론 로고와 Melon MCP 서버는 카카오엔터테인먼트의 것입니다.
