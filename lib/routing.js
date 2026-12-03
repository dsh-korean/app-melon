/**
 * Keyword routing for the Melon MCP tools.
 *
 * The Melon server's own instructions are one line, and dsh-mcp-client has no
 * option to extend them, so this section tells the model which everyday words
 * (Korean and English) lead to which `mcp__melon__*` tool. It sits right after
 * the MCP server sections and is a fixed string so the prompt prefix stays
 * cacheable.
 */
export const MELON_ROUTING_SECTION_NAME = 'melon:routing'
/** `MCP_SERVERS` in dsh-system-prompt; used when the Host does not expose getSectionOrder. */
const MCP_SERVERS_ORDER = 3100

/** Tools that work without a Melon login (checked against tools/list by scripts/check-tools.mjs). */
export const LOOKUP_TOOLS = [
  'get_music_chart',
  'search_melon_music_contents',
  'get_music_content_details',
  'get_artist_contents',
  'get_latest_music_contents',
  'get_genres',
  'get_music_contents_by_genre',
  'get_melon_curated_playlists',
  'get_playlist_tracks',
  'get_song_streaming_report',
  'create_playback_url',
  'get_music_content_url',
]

/** Tools the server lists but answers with 401 unless the user logged in through a Melon-approved app. */
export const ACCOUNT_TOOLS = [
  'get_my_liked_music_contents',
  'get_my_created_playlists',
  'get_my_most_listened_songs',
  'get_recently_played_music_contents',
  'recommend_personalized_songs_by_dj_mallang',
  'recommend_similar_songs_by_dj_mallang',
]

const tool = (name) => `mcp__melon__${name}`

export const MELON_ROUTING_PROMPT = [
  '[멜론 음악 조회 — Melon MCP]',
  `- 노래·가수·앨범·차트·순위·신곡·플레이리스트·장르를 묻거나 음악을 틀어 달라고 하면, 웹 검색이나 기억 대신 ${tool('*')} 도구로 먼저 답한다.`,
  '- 순서: melon-music 스킬을 불러 아래에서 맞는 분야 파일(기준 폴더의 commands/<분야>.md)을 읽고, 그 파일의 순서대로 도구를 부른 뒤 그 파일의 답 틀을 채워 답한다. 질문이 여러 분야에 걸치면 분야마다 답 틀을 따로 채운다.',
  '- 이런 말 → 도구 (분야 파일):',
  `  - 차트, 순위, 몇 위, 1위, TOP100, 톱백, 실시간, 일간, 주간, 핫트랙, HOT 100, chart, ranking → ${tool('get_music_chart')} (commands/chart.md). TOP_100 실시간 · DAILY · WEEKLY · HOT_TRACK_LIKE/SEARCH/DJ · HOT_100 발매 30일 D30/100일 D100. 한 번에 30곡이므로 100위까지는 start 1·31·61·91로 네 번 부른다.`,
  `  - "<가수/곡> 몇 위야", "차트에 있어?" → TOP_100을 100위까지 본 뒤 없으면 HOT_100(발매 100일 이내, hot_100_filter D100)도 본다. 그래도 없으면 없다고 말한다 (commands/chart.md).`,
  `  - 가수·곡·앨범·뮤직비디오 이름, 발매일, 장르, 소개, 작곡가, 누구 노래야 → ${tool('search_melon_music_contents')}로 ID를 찾고 ${tool('get_music_content_details')}로 자세히 본다 (commands/info.md).`,
  `  - 검색, 찾아 줘, 어떤 곡이 있어, 같은 이름, search → ${tool('search_melon_music_contents')} (content_types SONG·ALBUM·ARTIST·VIDEO·PLAYLIST, sort_order POP·ACC·NEW) (commands/search.md).`,
  `  - 디스코그래피, 앨범 목록, 노래 목록, 대표곡, 인기곡, 컴백, 새 앨범(가수를 말할 때) → ${tool('get_artist_contents')} (albums/songs, 최신은 sort_order NEW, 대표곡은 POP) (commands/artist.md).`,
  `  - 작사, 작곡, 피처링, 참여곡, songwriter, featuring → ${tool('get_artist_contents')} (participation_type LC·L·C·F) (commands/artist.md).`,
  `  - 신곡, 최신곡, 새로 나온 노래, new release, 이번 주 발매 → ${tool('get_latest_music_contents')} (songs/albums/videos, 국내 IN · 해외 OUT) (commands/new.md).`,
  `  - 발라드, 댄스, 힙합, R&B, 인디, 록, 트로트, 클래식 등 장르 → ${tool('get_genres')}로 코드를 확인하고 ${tool('get_music_contents_by_genre')} (commands/genre.md).`,
  `  - 플레이리스트, 분위기, 드라이브, 운동, 공부, 카페, 비 오는 날, playlist, mood → ${tool('search_melon_music_contents')} (content_types PLAYLIST) 또는 ${tool('get_melon_curated_playlists')}, 수록곡은 ${tool('get_playlist_tracks')} (commands/playlist.md).`,
  `  - 몇 번 재생, 몇 명이 들었, 재생 수, 얼마나 인기, streams → ${tool('get_song_streaming_report')} (report_type public) (commands/plays.md).`,
  `  - 틀어 줘, 듣고 싶어, 재생 링크, play → ${tool('create_playback_url')}. 상세 페이지 링크 → ${tool('get_music_content_url')} (commands/play.md).`,
  '- 도구를 부를 때: song_id·artist_id·album_id·playlist_seq·content_id 같은 ID는 숫자처럼 보여도 모두 문자열로 넘긴다(숫자로 넘기면 서버가 거절한다). 서버가 응답 없이 끊기면 같은 호출을 한 번 더 한다. 플레이리스트 페이지 주소는 검색·추천 모두 get_music_content_url의 dj_playlist로 받는다(general_playlist 주소는 남의 플레이리스트에서 오류 쪽으로 넘어간다).',
  '- 한도: 차트 size는 30, 목록·검색 limit은 100까지다(넘기면 서버가 거절한다). 더 받을 때는 page를 넘기되 total·has_more는 믿지 말고 받은 개수가 0이면 멈춘다. 곡·앨범 상세는 ID 100개씩 한 번에 묻는다.',
  '- 답할 때: melon-music SKILL.md "답하는 법"의 공통 틀(머리줄 · 조회 시각과 핵심 수치 줄 · 표 · 해석 · 다음)에 분야 파일의 답 틀을 그대로 채운다. 틀 밖의 인사·긴 설명은 붙이지 않고, 빈 값은 —로 둔다. 결과 없음이 아니면 묻지 않아도 첫 답부터 같은 결과를 SKILL.md "결과 파일" 규칙대로 작업 폴더 멜론/에 .md·.csv(링크 포함)·.txt(주소 없는 날 글) 세 파일로 저장하고, present 도구로 세 파일을 건넨 뒤, 답 끝 "파일:" 줄에 세 파일 링크를 적는다.',
  '- 내 좋아요, 내 플레이리스트, 많이 들은 곡, 최근 들은 곡, 내가 들은 횟수, 취향 맞춤·비슷한 곡 추천(DJ말랑이)은 멜론 로그인이 필요해 이 연결로는 쓸 수 없다. 그렇게 말하고 차트·장르·플레이리스트로 대신 찾을 수 있다고 제안한다.',
  '- 차트를 말할 때는 어느 차트인지와 조회 시각을 함께 밝힌다. 앨범 순위 차트는 없다. 계산한 값(1인당 재생 등)은 계산이라고 밝히고, 도구 결과에 없는 순위·숫자·곡은 지어내지 않는다.',
].join('\n')

export function registerRoutingPrompt(ctx) {
  if (typeof ctx?.inject !== 'function') return
  ctx.inject(['systemPrompt'], (scope) => {
    const systemPrompt = scope.systemPrompt
    if (typeof systemPrompt?.section !== 'function') return
    const base = typeof systemPrompt.getSectionOrder === 'function' ? systemPrompt.getSectionOrder('MCP_SERVERS') : undefined
    const dispose = systemPrompt.section({
      name: MELON_ROUTING_SECTION_NAME,
      order: (Number.isFinite(base) ? base : MCP_SERVERS_ORDER) + 1,
      interpolate: false,
      text: MELON_ROUTING_PROMPT,
    })
    if (typeof scope.effect === 'function' && typeof dispose === 'function') scope.effect(() => dispose, 'melon: routing prompt')
  })
}
