/**
 * Browser half of @dsh-korean/app-melon: the `/melon` command group.
 *
 * The `/` menu shows one Melon row. Picking it, or Space after `/melon`, turns
 * the token into `/melon:` and opens the subcommands (chart, search, info,
 * artist, new, genre, playlist, plays, play, ask). Tab on a subcommand that has
 * fixed first words opens them in place (`/melon:chart:` → top100, daily, …),
 * because the menu is off once a chip is claimed. A subcommand, with or without
 * its first word (`/melon:chart:weekly`), becomes one chip; on send its line goes into the chat queue with the instruction to
 * follow the melon-music skill's `commands/<name>.md`, which holds the
 * grammar and the tool steps. `/melon <question>` and `/melon:ask` send a free
 * question; `/melon` alone runs `/melon:chart top100 10`. `/멜론` and
 * Korean subcommand names (`/멜론:차트`) work the same.
 */
window.__ModuleLoader__.load({
  id: '@dsh-korean/app-melon',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dshAppMelon'
    /** The group heading is the source name as it is (the menu does not translate it). */
    const SOURCE = 'Melon'
    /** After the menu's command group (1) and Antigravity (1.3), above Search (1.4). */
    const ORDER = 1.35
    const NAME = 'melon'
    const ROOTS = ['/melon', '/멜론']
    const WORDS = ['melon', '멜론', '멜론 차트', '차트', 'chart', '음악', 'music']
    /**
     * Menu order. `alias` is the Korean name typed after the colon (`/멜론:차트`);
     * `words` only help the menu filter. Every command but ask has
     * skills/melon-music/commands/<key>.md.
     */
    /** A first-word choice: `key` is typed after an English command, `alias` after a Korean one. */
    const choice = (key, alias, words = []) => ({ key, alias, value: key, words })
    /** Melon's own genre names (commands/genre.md); a name with a space is typed without it. */
    const GENRES = ['발라드', '댄스', '랩/힙합', 'R&B/Soul', '인디음악', '록/메탈', '성인가요', '포크/블루스', 'Pop', '해외 록/메탈', '해외 일렉트로니카', '해외 랩/힙합', '해외 R&B/Soul', '해외 포크/블루스/컨트리', 'OST', '클래식', '재즈', '뉴에이지', 'J-POP', '월드뮤직', 'CCM', '키즈', '종교음악', '국악', '아이돌', '일렉트로니카', 'EDM', '뮤직테라피', '뮤지컬', '캐롤']
    const genre = (name) => {
      const key = name.replace(/\s+/gu, '')
      return { key, alias: key, value: name, words: [], label: name }
    }
    /**
     * Menu order. `alias` is the Korean name typed after the colon (`/멜론:차트`);
     * `words` only help the menu filter; `choices` are the fixed first words a Tab
     * opens (the grammar slot of commands/<key>.md). Every command but ask has
     * skills/melon-music/commands/<key>.md.
     */
    const COMMANDS = [
      { key: 'chart', alias: '차트', words: ['순위', 'top100', '톱100', 'rank'], choices: [choice('top100', '실시간', ['톱100']), choice('daily', '일간'), choice('weekly', '주간'), choice('hot100', '핫100'), choice('like', '좋아요'), choice('search', '검색'), choice('dj', 'dj')] },
      { key: 'search', alias: '검색', words: ['찾기', 'find'], choices: [choice('song', '곡'), choice('album', '앨범'), choice('artist', '가수', ['아티스트']), choice('video', '영상'), choice('playlist', '플레이리스트')] },
      { key: 'info', alias: '정보', words: ['곡 정보', '상세', '발매일', 'details'], choices: [choice('song', '곡'), choice('album', '앨범'), choice('artist', '가수', ['아티스트'])] },
      { key: 'artist', alias: '가수', words: ['아티스트', '앨범', '작사', '작곡'] },
      { key: 'new', alias: '신곡', words: ['최신', '새 앨범', 'latest'], choices: [choice('songs', '곡'), choice('albums', '앨범'), choice('videos', '영상'), choice('domestic', '국내'), choice('foreign', '해외')] },
      { key: 'genre', alias: '장르', words: ['발라드', '힙합'], choices: GENRES.map(genre) },
      { key: 'playlist', alias: '플레이리스트', words: ['플리', '추천'], choices: [choice('today', '오늘'), choice('theme', '테마')] },
      { key: 'plays', alias: '재생수', words: ['재생 수', '감상자', 'streams'] },
      { key: 'play', alias: '재생', words: ['재생 링크', '듣기', '링크', 'link'], choices: [choice('song', '곡'), choice('album', '앨범'), choice('playlist', '플레이리스트'), choice('video', '영상')] },
      { key: 'ask', alias: '질문', words: ['물어보기', 'question'] },
    ]

    const ko = {
      label: '멜론',
      description: '멜론 차트·곡·가수·플레이리스트를 Melon 도구로 찾기',
      hint: '[하위 명령 — Space·Tab으로 목록 열기]',
      'chart.label': '차트',
      'chart.description': '실시간·일간·주간·HOT 100 차트 보기, 가수·곡의 순위와 곡 수 찾기',
      'chart.hint': '[차트] [범위·가수·곡] — 예: top100 리센느, weekly 20, hot100 100일',
      'search.label': '검색',
      'search.description': '곡·앨범·가수·영상·플레이리스트 검색',
      'search.hint': '[종류] <낱말> [정렬] — 예: 곡 사계, 가수 리센느, 앨범 PULSE 최신순',
      'info.label': '곡 정보',
      'info.description': '곡·앨범·가수의 발매일·장르·작사·작곡 정보',
      'info.hint': '[곡·앨범·가수] <이름> — 예: 사계 태연, 앨범 PULSE',
      'artist.label': '가수',
      'artist.description': '가수의 소개·인기곡·앨범·작사·작곡·피처링 참여곡',
      'artist.hint': '<가수> [보기] — 예: 태연, 리센느 앨범, 태연 작사',
      'new.label': '최신 발매',
      'new.description': '새로 나온 곡·앨범·영상(국내·해외)',
      'new.hint': '[곡·앨범·영상] [국내·해외] [개수] — 예: 국내, 앨범 해외 10',
      'genre.label': '장르',
      'genre.description': '장르 목록, 장르별 인기곡·곡·명반·플레이리스트',
      'genre.hint': '[장르] [보기] — 예: 발라드, 힙합 명반, 인디 플레이리스트',
      'playlist.label': '플레이리스트',
      'playlist.description': '멜론 추천 플레이리스트, 분위기 낱말로 찾기와 수록곡',
      'playlist.hint': '[오늘·테마·낱말] — 예: 오늘, 드라이브',
      'plays.label': '재생 수',
      'plays.description': '곡의 총 재생 수와 감상자 수',
      'plays.hint': '<곡> [가수] — 예: 사계 태연',
      'play.label': '재생 링크',
      'play.description': '멜론에서 바로 여는 재생 링크와 상세 페이지 링크',
      'play.hint': '[곡·앨범·플레이리스트·영상] <이름> — 예: With 리센느, 앨범 PULSE',
      'ask.label': '물어보기',
      'ask.description': '멜론 정보로 답할 자유 질문',
      'ask.hint': '<질문> — 예: 비 오는 날 듣기 좋은 노래',
      'chart.next': '[범위·가수·곡] — 비우고 Enter: 1~100위 전체 · 예: 리센느, 10, 11-20 (hot100은 100일도)',
      'search.next': '<낱말> [정렬] — 예: 사계, PULSE 최신순',
      'info.next': '<이름> [가수] — 예: 사계 태연, PULSE',
      'new.next': '[종류·지역] [개수] — 비우고 Enter: 20개 · 예: 국내, 앨범 10',
      'genre.next': '[보기] — 비우고 Enter: 인기곡 · 예: 명반, 플레이리스트',
      'playlist.next': '[번호] — 비우고 Enter: 목록과 1번 수록곡 · 예: 2',
      'play.next': '<이름> [가수] — 예: With 리센느, PULSE',
      'chart.choice.top100': '실시간 TOP100',
      'chart.choice.daily': '일간 차트',
      'chart.choice.weekly': '주간 차트',
      'chart.choice.hot100': 'HOT 100(발매 30일, 뒤에 100일)',
      'chart.choice.like': '핫트랙 좋아요',
      'chart.choice.search': '핫트랙 검색',
      'chart.choice.dj': '핫트랙 DJ',
      'search.choice.song': '곡만',
      'search.choice.album': '앨범만',
      'search.choice.artist': '가수만',
      'search.choice.video': '영상만',
      'search.choice.playlist': '플레이리스트만',
      'info.choice.song': '곡 정보',
      'info.choice.album': '앨범 정보',
      'info.choice.artist': '가수 정보',
      'new.choice.songs': '최신 곡',
      'new.choice.albums': '최신 앨범',
      'new.choice.videos': '최신 영상',
      'new.choice.domestic': '국내만',
      'new.choice.foreign': '해외만',
      'genre.choice': '멜론 장르',
      'playlist.choice.today': '오늘의 추천',
      'playlist.choice.theme': '테마 추천',
      'play.choice.song': '곡 재생',
      'play.choice.album': '앨범 재생',
      'play.choice.playlist': '플레이리스트 재생',
      'play.choice.video': '뮤직비디오 재생',
      run: '{line}\n\n[멜론 명령 처리]\n1. melon-music 스킬을 불러 기준 폴더의 {file}을 읽습니다.\n2. 그 파일의 "문법"대로 위 명령 뒤 낱말을 칸별로 나눕니다. 해석이 둘 이상이면 하나를 고르고 답의 "해석:" 줄에 적습니다.\n3. 그 파일의 "순서"대로 mcp__melon__* 도구만 부릅니다. 웹 검색은 쓰지 않고, ID는 모두 문자열로 넘깁니다.\n4. SKILL.md "답하는 법"의 공통 틀에 그 파일의 "답 틀"을 그대로 채워 답합니다. 틀 밖의 인사·설명·맺음말은 쓰지 않습니다.\n5. 조회 시각을 수치 줄 맨 앞에 두고, 도구 결과에 없는 순위·숫자·곡은 지어내지 않습니다(빈 값은 —).\n6. 결과 없음이 아니면 묻지 않아도 첫 답부터 SKILL.md "결과 파일" 규칙대로 결과물만 작업 폴더 멜론/에 .md·.csv(링크 포함)·.txt(링크 없는 글) 세 파일로 저장하고, present 도구로 세 파일을 건넨 뒤, 답 끝 "파일:" 줄에 세 파일 링크를 적습니다.',
      ask: '/melon 요청: {question}\n\n[멜론 질문 처리]\n1. 웹 검색이나 기억보다 mcp__melon__* 도구로 먼저 답합니다.\n2. melon-music 스킬을 불러, 질문이 맞는 분야(차트·검색·곡 정보·가수·최신 발매·장르·플레이리스트·재생 수·재생 링크)의 commands/<분야>.md를 읽고 그 순서를 따릅니다. 여러 분야에 걸치면 분야마다 답 틀을 따로 채워 차례로 둡니다.\n3. 맞는 분야가 없으면 SKILL.md "상황별 순서"를 따릅니다.\n4. 답은 SKILL.md "답하는 법"의 공통 틀과 분야 파일의 "답 틀"로 쓰고, ID는 모두 문자열로 넘깁니다.\n5. 조회 시각을 수치 줄 맨 앞에 두고, 도구 결과에 없는 순위·숫자·곡은 지어내지 않습니다.\n6. 결과 없음이 아니면 묻지 않아도 첫 답부터 SKILL.md "결과 파일" 규칙대로 결과물만 작업 폴더 멜론/에 .md·.csv(링크 포함)·.txt(링크 없는 글) 세 파일로 저장하고, present 도구로 세 파일을 건넨 뒤, 답 끝 "파일:" 줄에 세 파일 링크를 적습니다.',
      pick: '/melon 뒤에 하위 명령을 붙여 주세요: {list}',
      question: '/melon:ask 뒤에 질문을 써 주세요.',
      attachments: '/melon은 첨부를 받지 않아요. 첨부를 빼고 다시 보내 주세요.',
      failed: '/melon 실패: {message}',
    }
    const en = {
      label: 'Melon',
      description: 'Look up Melon charts, songs, artists and playlists with the Melon tools',
      hint: '[subcommand: Space or Tab opens the list]',
      'chart.label': 'Chart',
      'chart.description': 'Realtime, daily, weekly and HOT 100 charts; where an artist or song ranks and how many songs',
      'chart.hint': '[chart] [range, artist or song], e.g. top100 RESCENE, weekly 20, hot100 100d',
      'search.label': 'Search',
      'search.description': 'Search songs, albums, artists, videos and playlists',
      'search.hint': '[type] <words> [order], e.g. song Four Seasons, artist RESCENE',
      'info.label': 'Details',
      'info.description': 'Release date, genre, lyricist and composer of a song, album or artist',
      'info.hint': '[song, album or artist] <name>, e.g. album PULSE',
      'artist.label': 'Artist',
      'artist.description': "An artist's profile, popular songs, albums and songs they wrote or featured on",
      'artist.hint': '<artist> [view], e.g. TAEYEON, RESCENE albums, TAEYEON lyrics',
      'new.label': 'New releases',
      'new.description': 'Newly released songs, albums and videos (Korean or international)',
      'new.hint': '[songs, albums or videos] [domestic or foreign] [count], e.g. albums foreign 10',
      'genre.label': 'Genre',
      'genre.description': 'Genre list; popular songs, songs, masterpieces and playlists by genre',
      'genre.hint': '[genre] [view], e.g. ballad, hiphop masterpieces',
      'playlist.label': 'Playlists',
      'playlist.description': "Melon's curated playlists, playlists for a mood, and their tracks",
      'playlist.hint': '[today, theme or words], e.g. drive',
      'plays.label': 'Play count',
      'plays.description': 'Total plays and listeners of a song',
      'plays.hint': '<song> [artist], e.g. With RESCENE',
      'play.label': 'Play link',
      'play.description': 'A link that opens and plays it in Melon, and its Melon page',
      'play.hint': '[song, album, playlist or video] <name>, e.g. album PULSE',
      'ask.label': 'Ask',
      'ask.description': 'A free question answered from Melon',
      'ask.hint': '<question>, e.g. songs for a rainy day',
      'chart.next': '[range, artist or song]; Enter as is: ranks 1-100, e.g. RESCENE, 10, 11-20 (hot100 also takes 100d)',
      'search.next': '<words> [order], e.g. Four Seasons, PULSE newest',
      'info.next': '<name> [artist], e.g. With RESCENE, PULSE',
      'new.next': '[type or region] [count]; Enter as is: 20, e.g. domestic, albums 10',
      'genre.next': '[view]; Enter as is: popular songs, e.g. masterpieces, playlists',
      'playlist.next': '[number]; Enter as is: the list and the first one\'s tracks, e.g. 2',
      'play.next': '<name> [artist], e.g. With RESCENE, PULSE',
      'chart.choice.top100': 'Realtime TOP100',
      'chart.choice.daily': 'Daily chart',
      'chart.choice.weekly': 'Weekly chart',
      'chart.choice.hot100': 'HOT 100 (30 days; add 100d)',
      'chart.choice.like': 'Hot track: likes',
      'chart.choice.search': 'Hot track: searches',
      'chart.choice.dj': 'Hot track: DJ',
      'search.choice.song': 'Songs only',
      'search.choice.album': 'Albums only',
      'search.choice.artist': 'Artists only',
      'search.choice.video': 'Videos only',
      'search.choice.playlist': 'Playlists only',
      'info.choice.song': 'Song details',
      'info.choice.album': 'Album details',
      'info.choice.artist': 'Artist details',
      'new.choice.songs': 'New songs',
      'new.choice.albums': 'New albums',
      'new.choice.videos': 'New videos',
      'new.choice.domestic': 'Korean only',
      'new.choice.foreign': 'International only',
      'genre.choice': 'Melon genre',
      'playlist.choice.today': "Today's picks",
      'playlist.choice.theme': 'Theme picks',
      'play.choice.song': 'Play a song',
      'play.choice.album': 'Play an album',
      'play.choice.playlist': 'Play a playlist',
      'play.choice.video': 'Play a music video',
      run: '{line}\n\n[Melon command]\n1. Load the melon-music skill and read {file} in its base directory.\n2. Split the words after the command into the slots of that file\'s grammar. If they can be read two ways, pick one and say so on the answer\'s "해석:" line.\n3. Call only the mcp__melon__* tools, in that file\'s order. Do not use web search, and pass every ID as a string.\n4. Answer by filling the common frame of SKILL.md "답하는 법" with that file\'s answer template ("답 틀") as it is. No greeting, commentary or closing outside the frame.\n5. Put the lookup time first on the numbers line, and do not make up ranks, numbers or songs the tools did not return (empty values are —).\n6. Unless nothing was found, without being asked and from the first answer, save the result alone as three files under 멜론/ in the work folder by the SKILL.md "결과 파일" (result file) rule: .md and .csv with links, .txt as plain text without links. Hand all three over with the present tool, then link them on the answer\'s last "파일:" line.',
      ask: '/melon request: {question}\n\n[Melon question]\n1. Answer with the mcp__melon__* tools before web search or memory.\n2. Load the melon-music skill, read the commands/<field>.md that fits the question (chart, search, details, artist, new releases, genre, playlists, play count, play link) and follow its order. If it spans several fields, fill each field\'s answer template ("답 틀") in turn.\n3. If no field fits, follow SKILL.md "상황별 순서".\n4. Answer in the common frame of SKILL.md "답하는 법" with the field\'s answer template, and pass every ID as a string.\n5. Put the lookup time first on the numbers line, and do not make up ranks, numbers or songs the tools did not return.\n6. Unless nothing was found, without being asked and from the first answer, save the result alone as three files under 멜론/ in the work folder by the SKILL.md "결과 파일" (result file) rule: .md and .csv with links, .txt as plain text without links. Hand all three over with the present tool, then link them on the answer\'s last "파일:" line.',
      pick: 'Add a subcommand after /melon: {list}',
      question: 'Write a question after /melon:ask.',
      attachments: '/melon takes no attachments. Remove them and send again.',
      failed: '/melon failed: {message}',
    }

    const zh = {
      ...en,
      label: 'Melon',
      description: '使用 Melon 工具查询 Melon 排行榜、歌曲、艺人、歌单',
      hint: '[子命令 — 按 Space 或 Tab 展开列表]',
      'chart.label': '排行榜',
      'chart.description': '实时·日榜·周榜·HOT 100 榜单，查看艺人或歌曲排名与上榜数',
      'chart.hint': '[榜单] [范围·艺人·歌曲] — 例: top100 RESCENE, weekly 20, hot100 100d',
      'search.label': '搜索',
      'search.description': '搜索歌曲、专辑、艺人、视频、歌单',
      'search.hint': '[类别] <关键词> [排序] — 例: song 四季, artist RESCENE',
      'info.label': '详情',
      'info.description': '歌曲、专辑或艺人的发行日期、流派、词曲与简介',
      'info.hint': '[song/album/artist] <名称> — 例: album PULSE',
      'artist.label': '艺人',
      'artist.description': '艺人资料、热门歌曲、专辑以及作词、作曲、合作歌曲',
      'artist.hint': '<艺人> [视图] — 例: TAEYEON, RESCENE albums',
      'new.label': '最新发布',
      'new.description': '最新发布歌曲、专辑、视频（韩国/海外）',
      'new.hint': '[songs/albums/videos] [domestic/foreign] [数量] — 例: albums foreign 10',
      'genre.label': '流派',
      'genre.description': '流派列表及各流派热门歌曲、作品、名盘与歌单',
      'genre.hint': '[流派] [视图] — 例: ballad, hiphop masterpieces',
      'playlist.label': '歌单',
      'playlist.description': 'Melon 推荐歌单、按氛围检索及其曲目列表',
      'playlist.hint': '[today/theme/关键词] — 例: drive',
      'plays.label': '播放量',
      'plays.description': '歌曲总播放次数与听众数',
      'plays.hint': '<歌曲> [艺人] — 例: With RESCENE',
      'play.label': '播放链接',
      'play.description': '在 Melon 中直接播放的链接及详情页链接',
      'play.hint': '[song/album/playlist/video] <名称> — 例: album PULSE',
      'ask.label': '提问',
      'ask.description': '基于 Melon 数据的自由提问',
      'ask.hint': '<问题> — 例: 适合雨天听的歌',
      'chart.next': '[范围·艺人·歌曲] — 直接 Enter 查看 1-100 名 · 例: RESCENE, 10, 11-20',
      'search.next': '<关键词> [排序] — 例: Four Seasons, PULSE newest',
      'info.next': '<名称> [艺人] — 例: With RESCENE, PULSE',
      'new.next': '[类别·地区] [数量] — 直接 Enter 查看 20 条 · 例: domestic, albums 10',
      'genre.next': '[视图] — 直接 Enter 查看热门歌曲 · 例: masterpieces, playlists',
      'playlist.next': '[序号] — 直接 Enter 查看列表与第 1 个歌单曲目 · 例: 2',
      'play.next': '<名称> [艺人] — 例: With RESCENE, PULSE',
      'chart.choice.top100': '实时 TOP100',
      'chart.choice.daily': '日榜',
      'chart.choice.weekly': '周榜',
      'chart.choice.hot100': 'HOT 100（30 日，后可加 100d）',
      'chart.choice.like': '热门点赞榜',
      'chart.choice.search': '热门搜索榜',
      'chart.choice.dj': '热门 DJ 榜',
      'search.choice.song': '仅限歌曲',
      'search.choice.album': '仅限专辑',
      'search.choice.artist': '仅限艺人',
      'search.choice.video': '仅限视频',
      'search.choice.playlist': '仅限歌单',
      'info.choice.song': '歌曲详情',
      'info.choice.album': '专辑详情',
      'info.choice.artist': '艺人详情',
      'new.choice.songs': '最新歌曲',
      'new.choice.albums': '最新专辑',
      'new.choice.videos': '最新视频',
      'new.choice.domestic': '仅韩国',
      'new.choice.foreign': '仅海外',
      'genre.choice': 'Melon 流派',
      'playlist.choice.today': '今日推荐',
      'playlist.choice.theme': '主题推荐',
      'play.choice.song': '播放歌曲',
      'play.choice.album': '播放专辑',
      'play.choice.playlist': '播放歌单',
      'play.choice.video': '播放 MV',
      pick: '请在 /melon 后添加子命令：{list}',
      question: '请在 /melon:ask 后输入问题。',
      attachments: '/melon 不支持附件，请移除后重试。',
      failed: '/melon 失败：{message}',
    }

    const ja = {
      ...en,
      label: 'Melon',
      description: 'Melon ツールで Melon のチャート・曲・アーティスト・プレイリストを検索',
      hint: '[サブコマンド — Space または Tab で一覧を開く]',
      'chart.label': 'チャート',
      'chart.description': 'リアルタイム・日間・週間・HOT 100 チャート、歌手や曲の順位と曲数',
      'chart.hint': '[チャート] [範囲・歌手・曲] — 例: top100 RESCENE, weekly 20, hot100 100d',
      'search.label': '検索',
      'search.description': '曲・アルバム・アーティスト・動画・プレイリストを検索',
      'search.hint': '[種別] <語句> [並び] — 例: song Four Seasons, artist RESCENE',
      'info.label': '詳細情報',
      'info.description': '曲・アルバム・アーティストの発売日・ジャンル・作詞・作曲',
      'info.hint': '[song/album/artist] <名前> — 例: album PULSE',
      'artist.label': 'アーティスト',
      'artist.description': 'アーティスト概要、人気曲、アルバム、作詞・作曲・参加曲',
      'artist.hint': '<歌手> [表示] — 例: TAEYEON, RESCENE albums',
      'new.label': '新着リリース',
      'new.description': '新着の曲・アルバム・動画（韓国内・海外）',
      'new.hint': '[songs/albums/videos] [domestic/foreign] [件数] — 例: albums foreign 10',
      'genre.label': 'ジャンル',
      'genre.description': 'ジャンル一覧、ジャンル別人気曲・名盤・プレイリスト',
      'genre.hint': '[ジャンル] [表示] — 例: ballad, hiphop masterpieces',
      'playlist.label': 'プレイリスト',
      'playlist.description': 'Melon おすすめプレイリスト、ムード検索と収録曲',
      'playlist.hint': '[today/theme/語句] — 例: drive',
      'plays.label': '再生回数',
      'plays.description': '曲の総再生回数とリスナー数',
      'plays.hint': '<曲> [歌手] — 例: With RESCENE',
      'play.label': '再生リンク',
      'play.description': 'Melon でそのまま開く再生リンクと詳細ページリンク',
      'play.hint': '[song/album/playlist/video] <名前> — 例: album PULSE',
      'ask.label': '自由質問',
      'ask.description': 'Melon の情報で答える自由質問',
      'ask.hint': '<質問> — 例: 雨の日に聴きたい曲',
      'chart.next': '[範囲・歌手・曲] — そのまま Enter で 1〜100 位 · 例: RESCENE, 10, 11-20',
      'search.next': '<語句> [並び] — 例: Four Seasons, PULSE newest',
      'info.next': '<名前> [歌手] — 例: With RESCENE, PULSE',
      'new.next': '[種別・地域] [件数] — そのまま Enter で 20 件 · 例: domestic, albums 10',
      'genre.next': '[表示] — そのまま Enter で人気曲 · 例: masterpieces, playlists',
      'playlist.next': '[番号] — そのまま Enter で一覧と 1 番目の収録曲 · 例: 2',
      'play.next': '<名前> [歌手] — 例: With RESCENE, PULSE',
      'chart.choice.top100': 'リアルタイム TOP100',
      'chart.choice.daily': '日間チャート',
      'chart.choice.weekly': '週間チャート',
      'chart.choice.hot100': 'HOT 100（発売 30 日・後ろに 100d 可）',
      'chart.choice.like': 'ホットトラック いいね',
      'chart.choice.search': 'ホットトラック 検索',
      'chart.choice.dj': 'ホットトラック DJ',
      'search.choice.song': '曲のみ',
      'search.choice.album': 'アルバムのみ',
      'search.choice.artist': 'アーティストのみ',
      'search.choice.video': '動画のみ',
      'search.choice.playlist': 'プレイリストのみ',
      'info.choice.song': '曲の詳細',
      'info.choice.album': 'アルバム詳細',
      'info.choice.artist': 'アーティスト詳細',
      'new.choice.songs': '新着曲',
      'new.choice.albums': '新着アルバム',
      'new.choice.videos': '新着動画',
      'new.choice.domestic': '韓国内のみ',
      'new.choice.foreign': '海外のみ',
      'genre.choice': 'Melon ジャンル',
      'playlist.choice.today': '今日のおすすめ',
      'playlist.choice.theme': 'テーマ別おすすめ',
      'play.choice.song': '曲を再生',
      'play.choice.album': 'アルバムを再生',
      'play.choice.playlist': 'プレイリストを再生',
      'play.choice.video': 'MV を再生',
      pick: '/melon の後にサブコマンドを付けてください: {list}',
      question: '/melon:ask の後に質問を入力してください。',
      attachments: '/melon は添付ファイルを受け付けません。外して再送信してください。',
      failed: '/melon 失敗: {message}',
    }

    const es = {
      ...en,
      description: 'Consulta listas, canciones, álbumes, artistas y playlists de Melon',
      hint: '[subcomando: Espacio o Tab abre la lista]',
      'chart.label': 'Listas',
      'search.label': 'Buscar',
      'info.label': 'Detalles',
      'artist.label': 'Artista',
      'new.label': 'Novedades',
      'genre.label': 'Género',
      'playlist.label': 'Playlists',
      'plays.label': 'Reproducciones',
      'play.label': 'Enlace',
      'ask.label': 'Preguntar',
      pick: 'Añade un subcomando tras /melon: {list}',
      question: 'Escribe una pregunta después de /melon:ask.',
      attachments: '/melon no admite archivos adjuntos.',
      failed: 'Error de /melon: {message}',
    }

    const fr = {
      ...en,
      description: 'Rechercher les classements, titres, albums, artistes et playlists Melon',
      hint: '[sous-commande : Espace ou Tab ouvre la liste]',
      'chart.label': 'Classement',
      'search.label': 'Rechercher',
      'info.label': 'Détails',
      'artist.label': 'Artiste',
      'new.label': 'Nouveautés',
      'genre.label': 'Genre',
      'playlist.label': 'Playlists',
      'plays.label': 'Écoutes',
      'play.label': 'Lien d’écoute',
      'ask.label': 'Question',
      pick: 'Ajoutez une sous-commande après /melon : {list}',
      question: 'Saisissez une question après /melon:ask.',
      attachments: '/melon n’accepte pas de pièces jointes.',
      failed: 'Échec de /melon : {message}',
    }

    const de = {
      ...en,
      description: 'Melon-Charts, Titel, Alben, Künstler und Playlists nachschlagen',
      hint: '[Unterbefehl: Leertaste oder Tab öffnet die Liste]',
      'chart.label': 'Charts',
      'search.label': 'Suche',
      'info.label': 'Details',
      'artist.label': 'Künstler',
      'new.label': 'Neuerscheinungen',
      'genre.label': 'Genre',
      'playlist.label': 'Playlists',
      'plays.label': 'Aufrufe',
      'play.label': 'Abspiel-Link',
      'ask.label': 'Fragen',
      pick: 'Unterbefehl nach /melon hinzufügen: {list}',
      question: 'Frage nach /melon:ask eingeben.',
      attachments: '/melon unterstützt keine Anhänge.',
      failed: '/melon fehlgeschlagen: {message}',
    }

    const ru = {
      ...en,
      description: 'Поиск чартов, треков, альбомов, артистов и плейлистов Melon',
      hint: '[подкоманда: Пробел или Tab открывает список]',
      'chart.label': 'Чарт',
      'search.label': 'Поиск',
      'info.label': 'Сведения',
      'artist.label': 'Артист',
      'new.label': 'Новинки',
      'genre.label': 'Жанр',
      'playlist.label': 'Плейлисты',
      'plays.label': 'Прослушивания',
      'play.label': 'Ссылка',
      'ask.label': 'Спросить',
      pick: 'Добавьте подкоманду после /melon: {list}',
      question: 'Введите вопрос после /melon:ask.',
      attachments: '/melon не принимает вложения.',
      failed: 'Ошибка /melon: {message}',
    }

    const pt = {
      ...en,
      description: 'Consultar paradas, músicas, álbuns, artistas e playlists da Melon',
      hint: '[subcomando: Espaço ou Tab abre a lista]',
      'chart.label': 'Parada',
      'search.label': 'Buscar',
      'info.label': 'Detalhes',
      'artist.label': 'Artista',
      'new.label': 'Lançamentos',
      'genre.label': 'Gênero',
      'playlist.label': 'Playlists',
      'plays.label': 'Reproduções',
      'play.label': 'Link para ouvir',
      'ask.label': 'Perguntar',
      pick: 'Adicione um subcomando após /melon: {list}',
      question: 'Escreva uma pergunta após /melon:ask.',
      attachments: '/melon não aceita anexos.',
      failed: 'Falha em /melon: {message}',
    }

    // Hangul is compared letter by letter, so a syllable still being typed matches ("멜ㄹ" → 멜론).
    const INITIAL = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
    const MEDIAL = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅗㅏ', 'ㅗㅐ', 'ㅗㅣ', 'ㅛ', 'ㅜ', 'ㅜㅓ', 'ㅜㅔ', 'ㅜㅣ', 'ㅠ', 'ㅡ', 'ㅡㅣ', 'ㅣ']
    const FINAL = ['', 'ㄱ', 'ㄲ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']
    function fold(value) {
      let out = ''
      for (const ch of String(value ?? '').normalize('NFC').toLowerCase()) {
        const code = ch.codePointAt(0) - 0xac00
        out += code >= 0 && code < 11172 ? INITIAL[Math.floor(code / 588)] + MEDIAL[Math.floor((code % 588) / 28)] + FINAL[code % 28] : ch
      }
      return out
    }
    const squash = (value) => fold(value).replace(/\s+/gu, '')
    /** Whether any key holds the query (the root row). */
    const holds = (query, keys) => squash(query) === '' || keys.some((key) => squash(key).includes(squash(query)))
    /** Whether any key starts with the query (subcommands, so `ch` is chart and not search). */
    const begins = (query, keys) => squash(query) === '' || keys.some((key) => squash(key).startsWith(squash(query)))

    const listedChoice = (command, picked) => picked !== undefined && (command.choices ?? []).some((entry) => entry.key === picked.key)
    const findCommand = (typed) => COMMANDS.find((entry) => entry.key === typed.toLowerCase() || entry.alias === typed)
    /** A listed choice, or the typed word itself: text after the second colon is always the first word. */
    function findChoice(command, typed) {
      if (typed === '') return undefined
      const listed = (command.choices ?? []).find((entry) => entry.key.toLowerCase() === typed.toLowerCase() || entry.alias === typed)
      return listed ?? { key: typed, alias: typed, value: typed, words: [] }
    }

    /**
     * Reads a leading token: undefined when it is not ours, null for `/melon:` or
     * an unknown subcommand, else the root spelling, the command (undefined for
     * bare /melon) and the first-word choice after a second colon.
     */
    function parseToken(token) {
      const text = String(token ?? '').trim()
      const lower = text.toLowerCase()
      const root = ROOTS.find((spelling) => lower === spelling || lower.startsWith(`${spelling}:`))
      if (root === undefined) return undefined
      if (lower === root) return { root, command: undefined, korean: false }
      const [typed, ...rest] = text.slice(root.length + 1).split(':')
      const command = findCommand(typed)
      if (command === undefined) return null
      return { root, command, korean: command.alias === typed, choice: findChoice(command, rest.join(':')) }
    }
    const firstToken = (line) => String(line ?? '').trim().split(/\s/u)[0]
    const messageOf = (error) => (error instanceof Error ? error.message : String(error))

    /**
     * The Melon mark (ring and dot) in the text colour on the menu's 16-unit grid: the
     * logo's own potrace outline from Kakao Entertainment's Melon logo (https://www.melon.com),
     * scaled so its 703-unit height becomes 14 units and centred.
     */
    function MelonIcon({ size = 16, className }) {
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, className, 'aria-hidden': true, focusable: 'false', fill: 'currentColor' },
        h('g', { transform: 'translate(8 8) scale(0.0199) translate(-535.55 -498.1) translate(0 1024) scale(0.1 -0.1)' },
          h('path', { d: 'M7342 8709 c-406 -52 -740 -361 -828 -765 -25 -116 -23 -304 5 -417 72 -298 258 -530 532 -661 122 -59 227 -86 366 -93 467 -24 868 271 995 732 28 104 35 297 14 408 -97 514 -572 863 -1084 796z' }),
          h('path', { d: 'M4593 6895 c-858 -109 -1608 -641 -1992 -1416 -263 -529 -337 -1111 -215 -1694 58 -274 205 -628 361 -865 432 -657 1124 -1079 1901 -1161 168 -17 535 -7 685 20 266 47 479 116 712 231 280 137 468 272 690 494 250 251 417 493 549 799 143 328 209 651 209 1022 1 431 -82 784 -274 1166 -274 547 -743 985 -1311 1223 -189 79 -360 128 -583 167 -158 28 -562 35 -732 14z m600 -1478 c599 -157 960 -768 807 -1368 -101 -395 -412 -703 -817 -810 -113 -30 -348 -37 -468 -14 -438 82 -776 397 -892 833 -23 86 -26 117 -27 267 0 143 3 184 22 258 111 443 453 769 895 853 117 22 358 12 480 -19z' })))
    }

    /**
     * The `/` menu's Melon group.
     * @param {{ t: Function, send: (sessionId: string, text: string) => Promise<void> }} deps
     */
    function createSource({ t, send }) {
      const list = COMMANDS.map((entry) => entry.key).join(', ')
      const rootRow = () => ({ name: NAME, label: t('label'), description: t('description'), hint: t('hint'), icon: MelonIcon, drill: true })
      const commandRow = (entry) => ({
        name: `${NAME}:${entry.key}`,
        label: t(`${entry.key}.label`),
        description: t(`${entry.key}.description`),
        hint: t(`${entry.key}.hint`),
        icon: MelonIcon,
        ...(entry.choices === undefined ? {} : { drill: true }),
      })
      const choiceRow = (entry, item) => ({
        name: `${NAME}:${entry.key}:${item.key}`,
        label: item.label ?? t(`${entry.key}.choice.${item.key}`),
        icon: MelonIcon,
        ...(item.label === undefined ? {} : { description: t(`${entry.key}.choice`) }),
      })
      const open = (root = ROOTS[0]) => ({ text: `${root}:`, continue: true })

      /** The text a claimed line sends, or an error to show. */
      function prompt(command, args, picked) {
        const words = [picked?.value, args].filter((word) => word !== undefined && word !== '').join(' ')
        // `/melon` alone is the chart guide's top ten, so it answers in the same frame.
        if (command === undefined && words === '') return t('run', { line: `/${NAME}:chart top100 10`, file: 'commands/chart.md' })
        if (command === undefined) return t('ask', { question: words })
        if (command.key === 'ask') return words === '' ? new Error(t('question')) : t('ask', { question: words })
        const line = `/${NAME}:${command.key}${words === '' ? '' : ` ${words}`}`
        return t('run', { line, file: `commands/${command.key}.md` })
      }

      /** A command chip; Korean spellings stay as typed, English ones read in lower case. */
      function claimFor(session, parsed) {
        const { command, choice: picked } = parsed
        const named = command === undefined ? parsed.root : `${parsed.root}:${parsed.korean ? command.alias : command.key}`
        const spelling = picked === undefined ? named : `${named}:${parsed.korean ? picked.alias : picked.key}`
        return {
          name: command === undefined ? NAME : `${NAME}:${command.key}`,
          token: `${spelling} `,
          // With the first word chosen, hint only the slots left so the chip does not ask for it again.
          hint: command === undefined ? t('ask.hint') : t(`${command.key}.${listedChoice(command, picked) ? 'next' : 'hint'}`),
          async submit(args, _actx, attachments) {
            if (Array.isArray(attachments) && attachments.length > 0) return { kind: 'error', text: t('attachments') }
            const text = prompt(command, String(args ?? '').trim().replace(/\s+/gu, ' '), picked)
            if (text instanceof Error) return { kind: 'error', text: text.message }
            try {
              await send(session.sessionId, text)
              return { kind: 'success' }
            } catch (error) {
              return { kind: 'error', text: t('failed', { message: messageOf(error) }) }
            }
          },
        }
      }

      return {
        trigger: '/',
        name: SOURCE,
        order: ORDER,
        async candidates(_session, { query, position, signal }) {
          if (position !== 'leading' || signal?.aborted) return []
          const text = String(query ?? '')
          const colon = text.indexOf(':')
          const root = colon === -1 ? undefined : ROOTS.find((spelling) => spelling.slice(1) === text.slice(0, colon).toLowerCase())
          if (root !== undefined) {
            const rest = text.slice(colon + 1)
            const second = rest.indexOf(':')
            if (second !== -1) {
              // `/melon:chart:` — the first-word choices that Tab on the chart row opened.
              const entry = findCommand(rest.slice(0, second))
              const typed = rest.slice(second + 1)
              return (entry?.choices ?? [])
                .filter((item) => begins(typed, [item.key, item.alias, item.label ?? t(`${entry.key}.choice.${item.key}`), ...item.words]))
                .map((item) => choiceRow(entry, item))
            }
            return COMMANDS.filter((entry) => begins(rest, [entry.key, entry.alias, t(`${entry.key}.label`), ...entry.words])).map(commandRow)
          }
          return holds(text, [NAME, t('label'), SOURCE, ...WORDS]) ? [rootRow()] : []
        },
        onPick({ candidate, session, action }) {
          if (candidate?.name === NAME) return open()
          const parsed = parseToken(`/${candidate?.name ?? ''}`)
          if (parsed == null || parsed.command === undefined) return undefined
          // Tab (drill) on a subcommand opens its first-word choices; Enter or a click makes the chip.
          if (action === 'drill' && parsed.choice === undefined && parsed.command.choices !== undefined) {
            return { text: `${ROOTS[0]}:${parsed.command.key}:`, continue: true }
          }
          return { claim: claimFor(session, parsed) }
        },
        matchSpace(session, token) {
          const typed = String(token ?? '').trim()
          const parsed = parseToken(typed)
          if (parsed == null || firstToken(typed) !== typed) return undefined
          // The menu closes at a space, so Space after /melon becomes /melon: and keeps the list open.
          return parsed.command === undefined ? open(parsed.root) : { claim: claimFor(session, parsed) }
        },
        async matchEnter(session, line, _signal, envelope) {
          const parsed = parseToken(firstToken(line))
          if (parsed === undefined) return undefined
          if (parsed === null) throw new Error(t('pick', { list }))
          if ((envelope?.attachments ?? 0) > 0) throw new Error(t('attachments'))
          return { claim: claimFor(session, parsed) }
        },
        async matchClaim(session, token) {
          const typed = String(token ?? '').trim()
          const parsed = parseToken(typed)
          return parsed == null || firstToken(typed) !== typed ? undefined : claimFor(session, parsed)
        },
      }
    }

    // 제작자: 이 플러그인 상세 화면과 구성 요소 줄 화면 맨 아래에 DSH Korean 구역과 제작자 이름·연락처를 보여 주고,
    // DSH의 소스 구역에는 이 앱의 저장소·릴리스 주소 줄을 붙인다.
    const MAKER_NS = 'melonMaker'
    // 한국어 화면은 한글 이름 뒤에 한자를, 다른 언어 화면은 그 언어로 쓴 이름 뒤에 한글 본명을 둔다.
    const MAKER_LINKS = [
      { label: 'GitHub', text: '@LYNGMN', href: 'https://github.com/LYNGMN' },
      { label: 'X', text: '@LYNGMN', href: 'https://x.com/LYNGMN' },
      { label: 'Bluesky', text: '@dev.youngmin.kr', href: 'https://bsky.app/profile/dev.youngmin.kr' }
    ]
    // DSH Korean: 이 플러그인을 내는 GitHub 단체와 커뮤니티. Discord는 아직 없어 주소 없이 자리만 둔다.
    const COMMUNITY_TITLE = 'DSH Korean'
    const COMMUNITY_LINKS = [
      { label: 'GitHub', text: '@dsh-korean', href: 'https://github.com/dsh-korean' },
      { label: 'Discord' }
    ]
    // 공개 저장소와 지금 버전의 릴리스. 버전을 모르면 릴리스 목록으로 간다.
    const REPO = 'https://github.com/dsh-korean/app-melon'
    const sourceLinks = (version) => [
      { key: 'repository', text: 'dsh-korean/app-melon', href: REPO },
      version ? { key: 'releases', text: `v${version}`, href: `${REPO}/releases/tag/v${version}` } : { key: 'releases', text: 'dsh-korean/app-melon/releases', href: `${REPO}/releases` }
    ]
    const MAKER_TEXT = {
      en: { title: 'Maker', name: 'Name', maker: 'Youngmin Lee (이영민)', source: 'Source', repository: 'Repository', releases: 'Releases' },
      zh: { title: '开发者', name: '名字', maker: '李荣敏 (이영민)', source: '来源', repository: '仓库', releases: '发行版本' },
      ko: { title: '제작자', name: '이름', maker: '이영민 (李榮敏)', source: '소스', repository: '저장소', releases: '릴리스' },
      ja: { title: '制作者', name: '名前', maker: '李栄敏 (이영민)', source: 'ソース', repository: 'リポジトリ', releases: 'リリース' },
      'zh-TW': { title: '開發者', name: '名字', maker: '李榮敏 (이영민)', source: '來源', repository: '儲存庫', releases: '發行版本' },
      es: { title: 'Creador', name: 'Nombre', maker: 'Youngmin Lee (이영민)', source: 'Fuente', repository: 'Repositorio', releases: 'Versiones' },
      fr: { title: 'Auteur', name: 'Nom', maker: 'Youngmin Lee (이영민)', source: 'Source', repository: 'Dépôt', releases: 'Versions' },
      de: { title: 'Ersteller', name: 'Name', maker: 'Youngmin Lee (이영민)', source: 'Quelle', repository: 'Repository', releases: 'Versionen' },
      ru: { title: 'Автор', name: 'Имя', maker: 'Youngmin Lee (이영민)', source: 'Источник', repository: 'Репозиторий', releases: 'Релизы' },
      pt: { title: 'Criador', name: 'Nome', maker: 'Youngmin Lee (이영민)', source: 'Fonte', repository: 'Repositório', releases: 'Versões' }
    }
    // 상세 화면 "소스" 구역과 같은 간격·선·글자 크기를 쓴다.
    const MAKER_STYLE = `
.dshsource-link{display:inline-flex;align-items:center;min-height:44px;color:var(--dsw-alias-link,#2563eb);text-decoration:none;overflow-wrap:anywhere}
.dshsource-link:hover{text-decoration:underline}
.dshsource-link:focus-visible{outline:2px solid var(--dsw-alias-link,#2563eb);outline-offset:2px;border-radius:4px}
.dshmaker{display:flex;flex-direction:column;gap:12px}
.dshmaker-title{margin:0;font-size:14px;line-height:20px;font-weight:500}
.dshmaker-facts{margin:0}
.dshmaker-facts div{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px;padding:8px 2px;border-bottom:.5px solid var(--dsw-alias-border-l2)}
.dshmaker-facts dt{flex:none;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dshmaker-facts dd{min-width:0;margin:0;font-size:13px;line-height:20px;text-align:end;overflow-wrap:anywhere}
.dshmaker-facts a{display:inline-flex;align-items:center;min-height:44px;color:var(--dsw-alias-link,#2563eb);text-decoration:none}
.dshmaker-facts a:hover{text-decoration:underline}
.dshmaker-facts a:focus-visible{outline:2px solid var(--dsw-alias-link,#2563eb);outline-offset:2px;border-radius:4px}
`

    const ownPage = (subject) => (subject?.kind === 'bundle' || subject?.kind === 'row') && subject.pkg?.name === '@dsh-korean/app-melon'
    const linkRow = (link) => h(
      'div',
      { key: link.label },
      h('dt', null, link.label),
      h('dd', null, link.href
        ? h('a', { href: link.href, target: '_blank', rel: 'noreferrer', 'aria-label': `${link.label} ${link.text}` }, `${link.text} ↗`)
        : null)
    )

    function CommunitySection({ subject }) {
      if (!ownPage(subject)) return null
      return h(
        'section',
        { className: 'dshmaker', 'data-dsh-community': '' },
        h('h4', { className: 'dshmaker-title' }, COMMUNITY_TITLE),
        h('dl', { className: 'dshmaker-facts' }, COMMUNITY_LINKS.map(linkRow))
      )
    }

    // DSH 소스 구역(코드 소스·현재 버전)에는 플러그인이 줄을 더할 자리가 없어, 그 목록에 포털로 줄을 붙인다.
    // DSH 화면이 바뀌어 소스 구역을 못 찾으면 같은 줄을 따로 그린다.
    function SourceRows({ subject, t }) {
      const pkg = subject?.kind === 'bundle' && subject.pkg?.name === '@dsh-korean/app-melon' ? subject.pkg : undefined
      const [target, setTarget] = React.useState(undefined)
      React.useLayoutEffect(() => {
        if (pkg === undefined) return
        const page = [...document.querySelectorAll('[data-plugin-detail]')].find((node) => node.getAttribute('data-plugin-detail') === pkg.name)
        setTarget(page?.querySelector('[data-plugin-source] dl') ?? false)
      }, [pkg?.name, pkg?.version])
      if (pkg === undefined || target === undefined) return null
      const rows = sourceLinks(pkg.version).map((link) => h(
        'div',
        { key: link.key, 'data-dsh-source': link.key },
        h('dt', null, t(link.key)),
        h('dd', null, h('a', { className: 'dshsource-link', href: link.href, target: '_blank', rel: 'noreferrer', 'aria-label': `${t(link.key)} ${link.text}` }, `${link.text} ↗`))
      ))
      if (target) return require('react-dom').createPortal(rows, target)
      return h(
        'section',
        { className: 'dshmaker', 'data-dsh-source-fallback': '' },
        h('h4', { className: 'dshmaker-title' }, t('source')),
        h('dl', { className: 'dshmaker-facts' }, rows)
      )
    }

    function MakerSection({ subject, t }) {
      if (!ownPage(subject)) return null
      return h(
        'section',
        { className: 'dshmaker', 'data-dsh-maker': '' },
        h('h4', { className: 'dshmaker-title' }, t('title')),
        h(
          'dl',
          { className: 'dshmaker-facts' },
          h('div', null, h('dt', null, t('name')), h('dd', null, t('maker'))),
          MAKER_LINKS.map(linkRow)
        )
      )
    }

    function showMaker(ctx) {
      // 슬롯 자리가 없는 DSH에서는 그리지 않는다.
      if (typeof ctx.slots?.inject !== "function" || typeof document === "undefined") return
      ctx.effect(() => ctx.locale.register(MAKER_NS, MAKER_TEXT), 'melon: maker dictionaries')
      ctx.effect(() => {
        const style = document.createElement('style')
        style.textContent = MAKER_STYLE
        document.head.append(style)
        return () => style.remove()
      }, 'melon: maker styles')
      ctx.slots.inject('plugins.detail.section', () => ctx.slots.register({
        name: 'plugins.detail.section',
        id: 'melon-source',
        order: 998,
        locale: MAKER_NS
      }, SourceRows))
      ctx.slots.inject('plugins.detail.section', () => ctx.slots.register({
        name: 'plugins.detail.section',
        id: 'melon-community',
        order: 999
      }, CommunitySection))
      ctx.slots.inject('plugins.detail.section', () => ctx.slots.register({
        name: 'plugins.detail.section',
        id: 'melon-maker',
        order: 1000,
        locale: MAKER_NS
      }, MakerSection))
    }

    function apply(ctx) {
      showMaker(ctx)
      ctx.effect(() => ctx.locale.register(NS, { en, ko, zh, ja, es, fr, de, ru, pt }), 'melon: dictionaries')
      const t = ctx.locale.bind(NS)
      const send = async (sessionId, text) => {
        const session = ctx.sessions.binding(sessionId)?.session
        if (session === undefined) throw new Error('no session')
        const result = await session.prompt([{ type: 'text', text }], 'queue')
        if (result?.ok === false) throw new Error(result.error?.message ?? 'refused')
      }
      ctx.effect(() => ctx.inputTriggers.registerSource(createSource({ t, send })), 'melon: / source')
    }
    // For the tests: the pure parts of the group.
    apply.testing = { SourceRows, sourceLinks, CommunitySection, COMMUNITY_LINKS, MakerSection, MAKER_LINKS, createSource, parseToken, COMMANDS, dictionaries: { en, ko, zh, ja, es, fr, de, ru, pt } }

    return { inject: ['slots', 'locale', 'sessions', 'inputTriggers'], apply }
  },
})
