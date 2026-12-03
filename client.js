/**
 * Browser half of @lyngmn/dsh-app-melon: the `/melon` command group.
 *
 * The `/` menu shows one Melon row. Picking it, or Space after `/melon`, turns
 * the token into `/melon:` and opens the subcommands (chart, search, info,
 * artist, new, genre, playlist, plays, play, ask). A subcommand becomes one
 * chip; on send its line goes into the chat queue with the instruction to
 * follow the melon-music skill's `commands/<name>.md`, which holds the
 * grammar and the tool steps. `/melon <question>` and `/melon:ask` send a free
 * question; `/melon` alone asks for the realtime TOP100 top ten. `/멜론` and
 * Korean subcommand names (`/멜론:차트`) work the same.
 */
window.__ModuleLoader__.load({
  id: '@lyngmn/dsh-app-melon',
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
    const COMMANDS = [
      { key: 'chart', alias: '차트', words: ['순위', 'top100', '톱100', 'rank'] },
      { key: 'search', alias: '검색', words: ['찾기', 'find'] },
      { key: 'info', alias: '정보', words: ['곡 정보', '상세', '발매일', 'details'] },
      { key: 'artist', alias: '가수', words: ['아티스트', '앨범', '작사', '작곡'] },
      { key: 'new', alias: '신곡', words: ['최신', '새 앨범', 'latest'] },
      { key: 'genre', alias: '장르', words: ['발라드', '힙합'] },
      { key: 'playlist', alias: '플레이리스트', words: ['플리', '추천'] },
      { key: 'plays', alias: '재생수', words: ['재생 수', '감상자', 'streams'] },
      { key: 'play', alias: '재생', words: ['재생 링크', '듣기', '링크', 'link'] },
      { key: 'ask', alias: '질문', words: ['물어보기', 'question'] },
    ]

    const ko = {
      label: '멜론',
      description: '멜론 차트·곡·가수·플레이리스트를 Melon 도구로 찾기',
      hint: '[하위 명령 — Space로 목록 열기]',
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
      'playlist.hint': '[오늘·데일리·테마·낱말] — 예: 오늘, 드라이브',
      'plays.label': '재생 수',
      'plays.description': '곡의 총 재생 수와 감상자 수',
      'plays.hint': '<곡> [가수] — 예: 사계 태연',
      'play.label': '재생 링크',
      'play.description': '멜론에서 바로 여는 재생 링크와 상세 페이지 링크',
      'play.hint': '[곡·앨범·플레이리스트·영상] <이름> — 예: With 리센느, 앨범 PULSE',
      'ask.label': '물어보기',
      'ask.description': '멜론 정보로 답할 자유 질문',
      'ask.hint': '<질문> — 예: 비 오는 날 듣기 좋은 노래',
      run: '{line}\n\n위 멜론 명령을 melon-music 스킬의 {file} 안내대로 처리해 주세요. 스킬을 불러 기준 폴더의 그 파일을 읽고, 그 문법으로 명령 뒤 낱말을 풀어 mcp__melon__* 도구로 답합니다. 어느 차트·목록인지와 조회 시각을 맨 앞에 밝히고, 도구 결과에 없는 순위·숫자·곡은 지어내지 않습니다.',
      ask: '/melon 요청: {question}\n\n이 요청은 멜론 정보로 답해 주세요. mcp__melon__* 도구를 웹 검색보다 먼저 쓰고, 여러 단계가 필요하면 melon-music 스킬을 따릅니다. 차트를 말할 때는 어느 차트인지와 조회 시각을 밝히고, 도구 결과에 없는 순위·숫자·곡은 지어내지 않습니다.',
      top: '멜론 실시간 TOP100의 1위부터 10위까지 표(순위 | 곡 | 아티스트 | 변동)로 보여 주세요. mcp__melon__get_music_chart를 chart_type TOP_100, start 1, size 10으로 부르고, 맨 위에 조회 시각을 밝혀 주세요.',
      pick: '/melon 뒤에 하위 명령을 붙여 주세요: {list}',
      question: '/melon:ask 뒤에 질문을 써 주세요.',
      attachments: '/melon은 첨부를 받지 않아요. 첨부를 빼고 다시 보내 주세요.',
      failed: '/melon 실패: {message}',
    }
    const en = {
      label: 'Melon',
      description: 'Look up Melon charts, songs, artists and playlists with the Melon tools',
      hint: '[subcommand: Space opens the list]',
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
      'playlist.hint': '[today, daily, theme or words], e.g. drive',
      'plays.label': 'Play count',
      'plays.description': 'Total plays and listeners of a song',
      'plays.hint': '<song> [artist], e.g. With RESCENE',
      'play.label': 'Play link',
      'play.description': 'A link that opens and plays it in Melon, and its Melon page',
      'play.hint': '[song, album, playlist or video] <name>, e.g. album PULSE',
      'ask.label': 'Ask',
      'ask.description': 'A free question answered from Melon',
      'ask.hint': '<question>, e.g. songs for a rainy day',
      run: '{line}\n\nHandle this Melon command as the melon-music skill\'s {file} says. Load the skill, read that file in its base directory, read the words after the command with its grammar, and answer with the mcp__melon__* tools. Name the chart or list and the time you looked it up first, and do not make up ranks, numbers or songs that the tools did not return.',
      ask: '/melon request: {question}\n\nAnswer this from Melon. Use the mcp__melon__* tools before web search, and follow the melon-music skill when it takes several steps. When you mention a chart, say which chart and the time you looked it up, and do not make up ranks, numbers or songs that the tools did not return.',
      top: 'Show the top 10 of the Melon realtime TOP100 as a table (rank | song | artist | change). Call mcp__melon__get_music_chart with chart_type TOP_100, start 1, size 10, and give the time you looked it up at the top.',
      pick: 'Add a subcommand after /melon: {list}',
      question: 'Write a question after /melon:ask.',
      attachments: '/melon takes no attachments. Remove them and send again.',
      failed: '/melon failed: {message}',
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

    /**
     * Reads a leading token: undefined when it is not ours, null for `/melon:` or
     * an unknown subcommand, else the root spelling and the command (undefined for bare /melon).
     */
    function parseToken(token) {
      const text = String(token ?? '').trim()
      const lower = text.toLowerCase()
      const root = ROOTS.find((spelling) => lower === spelling || lower.startsWith(`${spelling}:`))
      if (root === undefined) return undefined
      if (lower === root) return { root, command: undefined, korean: false }
      const typed = text.slice(root.length + 1)
      const command = COMMANDS.find((entry) => entry.key === typed.toLowerCase() || entry.alias === typed)
      return command === undefined ? null : { root, command, korean: command.alias === typed }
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
      })
      const open = (root = ROOTS[0]) => ({ text: `${root}:`, continue: true })

      /** The text a claimed line sends, or an error to show. */
      function prompt(command, args) {
        if (command === undefined) return args === '' ? t('top') : t('ask', { question: args })
        if (command.key === 'ask') return args === '' ? new Error(t('question')) : t('ask', { question: args })
        const line = `/${NAME}:${command.key}${args === '' ? '' : ` ${args}`}`
        return t('run', { line, file: `commands/${command.key}.md` })
      }

      /** A command chip; Korean spellings stay as typed, English ones read in lower case. */
      function claimFor(session, parsed) {
        const { command } = parsed
        const spelling = command === undefined ? parsed.root : `${parsed.root}:${parsed.korean ? command.alias : command.key}`
        return {
          name: command === undefined ? NAME : `${NAME}:${command.key}`,
          token: `${spelling} `,
          hint: command === undefined ? t('ask.hint') : t(`${command.key}.hint`),
          async submit(args, _actx, attachments) {
            if (Array.isArray(attachments) && attachments.length > 0) return { kind: 'error', text: t('attachments') }
            const text = prompt(command, String(args ?? '').trim().replace(/\s+/gu, ' '))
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
            return COMMANDS.filter((entry) => begins(rest, [entry.key, entry.alias, t(`${entry.key}.label`), ...entry.words])).map(commandRow)
          }
          return holds(text, [NAME, t('label'), SOURCE, ...WORDS]) ? [rootRow()] : []
        },
        onPick({ candidate, session }) {
          if (candidate?.name === NAME) return open()
          const parsed = parseToken(`/${candidate?.name ?? ''}`)
          return parsed == null || parsed.command === undefined ? undefined : { claim: claimFor(session, parsed) }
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

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { en, ko }), 'melon: dictionaries')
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
    apply.testing = { createSource, parseToken, COMMANDS, dictionaries: { en, ko } }

    return { inject: ['locale', 'sessions', 'inputTriggers'], apply }
  },
})
