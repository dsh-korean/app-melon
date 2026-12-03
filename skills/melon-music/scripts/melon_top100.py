#!/usr/bin/env python3
"""멜론 차트 조회 → 마크다운 표 / 링크 든 csv / 주소 없는 txt / JSON (melon-music 스킬 스크립트).

Melon MCP(https://mcp.melon.com/mcp)의 get_music_chart 도구를 호출한다.
외부 패키지 없이 파이썬 표준 라이브러리만 쓴다.

    python3 scripts/melon_top100.py                    # 답 틀(요약 + 곡·가수·앨범·재생 링크 표)
    python3 scripts/melon_top100.py --out              # 멜론/YYYYMMDD-HHMM_차트-top100.md·.csv·.txt 셋 다 저장
    python3 scripts/melon_top100.py --artist 태연       # 아티스트 곡만
    python3 scripts/melon_top100.py --format csv       # 표 프로그램용
    python3 scripts/melon_top100.py --format json      # 기계용
    python3 scripts/melon_top100.py --chart HOT_100    # 발매 30일 이내 곡 차트
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import os
import re
import sys
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from zoneinfo import ZoneInfo

ENDPOINT = "https://mcp.melon.com/mcp"
# 서버가 User-Agent 없는 요청을 403으로 거절한다(2026-12-02 확인).
USER_AGENT = "dsh-app-melon/0.3.0 (melon-music skill)"
# 한 번에 30곡까지만 온다. 응답 머리의 count 100은 실제 곡 수가 아니므로
# 머리를 보고 멈추지 않고 100위까지 네 번 모두 부른다(2026-12-03 확인).
CHART_STARTS = (1, 31, 61, 91)
# 화면 이름과 /melon:chart 낱말(commands/chart.md와 같음).
CHART_NAMES = {
    "TOP_100": "실시간 TOP100",
    "DAILY": "일간",
    "WEEKLY": "주간",
    "HOT_TRACK_LIKE": "핫트랙 좋아요",
    "HOT_TRACK_SEARCH": "핫트랙 검색",
    "HOT_TRACK_DJ": "핫트랙 DJ",
    "HOT_100": "HOT 100(발매 30일)",
    "HOT_100_D100": "HOT 100(발매 100일)",
}
CHART_WORDS = {
    "TOP_100": "top100",
    "DAILY": "daily",
    "WEEKLY": "weekly",
    "HOT_TRACK_LIKE": "like",
    "HOT_TRACK_SEARCH": "search",
    "HOT_TRACK_DJ": "dj",
    "HOT_100": "hot100",
    "HOT_100_D100": "hot100 100일",
}
KST = ZoneInfo("Asia/Seoul")


# 링크 꼴은 get_music_content_url(song·album)과 create_playback_url(song_ids)이 돌려준 주소와 같다.
# 가수 페이지는 도구가 없어 멜론 공개 페이지 꼴을 쓴다(2026-12-03 실측, 모두 200).
def song_url(song_id) -> str:
    return f"https://www.melon.com/song/detail.htm?songId={song_id}"


def album_url(album_id) -> str:
    return f"https://www.melon.com/album/detail.htm?albumId={album_id}"


def artist_url(artist_id) -> str:
    return f"https://www.melon.com/artist/detail.htm?artistId={artist_id}"


def play_url(song_ids) -> str:
    cid = "%2C".join(str(song_id) for song_id in song_ids)
    return (
        f"https://m2.melon.com/link/play?cid={cid}&ctype=1&menuid=1000003249&launchedby="
        f"&t_src=unknown&t_ch=earned_mcp&t_obj=play%2Fcid%3D{cid}%2Fctype%3D1"
    )


def rpc(payload: dict, timeout: int = 30) -> dict:
    request = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "User-Agent": USER_AGENT,
        },
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        body = response.read().decode("utf-8", "replace")
    for line in body.splitlines():
        if line.startswith("data: "):
            message = json.loads(line[6:])
            if "error" in message:
                raise RuntimeError(message["error"])
            return message
    raise RuntimeError(f"SSE 데이터 프레임이 없습니다: {body[:200]}")


def parse_page(text: str) -> dict[int, dict]:
    """응답 1페이지를 {순위: 항목}으로 바꾼다.

    응답은 JSON도 파이썬 literal도 아닌 repr 형태라(json.loads/eval 모두 깨짐),
    정규식으로 필요한 필드만 뽑는다.

    주의: 'current_rank' 기준으로 자르면 순위와 곡이 한 칸씩 밀린다.
    각 곡의 모든 필드가 함께 들어오도록 반드시 'song_id' 기준으로 자른다.
    """
    rows: dict[int, dict] = {}
    for chunk in text.split("'song_id':")[1:]:
        rank_match = re.search(r"'current_rank':'(\d+)'", chunk)
        if not rank_match:
            continue
        rank = int(rank_match.group(1))
        song_id = re.match(r"(\d+)", chunk)
        name = re.search(r"'song_name':'(.*?)','issue_date'", chunk)
        issued = re.search(r"'issue_date':'(\d{8})'", chunk)
        playtime = re.search(r"'playtime':(\d+)", chunk)
        artists = re.findall(r"'artist_id':(\d+),'artist_name':'(.*?)'\}", chunk.split("'album':")[0])
        album = re.search(r"'album':\{'album_id':(\d+),'album_name':'(.*?)'\}", chunk)
        genres = re.search(r"'genres':\[(.*?)\],'rank'", chunk)
        past = re.search(r"'past_rank':'(\d+)'", chunk)
        kind = re.search(r"'rank_type':'([A-Z]+)'", chunk)
        day = issued.group(1) if issued else ""
        rows[rank] = {
            "rank": rank,
            "song_id": song_id.group(1) if song_id else "",
            "title": name.group(1) if name else "",
            "artists": [artist for _, artist in artists],
            "artist_ids": [artist_id for artist_id, _ in artists],
            "album": album.group(2) if album else "",
            "album_id": album.group(1) if album else "",
            "issue_date": f"{day[:4]}-{day[4:6]}-{day[6:]}" if day else "",
            "playtime": int(playtime.group(1)) if playtime else None,
            "genres": unique(re.findall(r"'name':'([^']*)'", genres.group(1))) if genres else [],
            "prev": int(past.group(1)) if past else None,
            "change": kind.group(1) if kind else "NONE",
        }
    return rows


def fetch_chart(
    chart: str = "TOP_100", size: int = 30, starts=CHART_STARTS, call=rpc, meta: dict | None = None, days: int | None = None
) -> list[dict]:
    """100위까지 받는다. meta를 넘기면 응답의 chart_url을 담아 준다."""
    rows: dict[int, dict] = {}
    for start in starts:
        message = call(
            {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "tools/call",
                "params": {
                    "name": "get_music_chart",
                    "arguments": {
                        "chart_type": chart,
                        "start": start,
                        "size": size,
                        **({"hot_100_filter": f"D{days}"} if chart == "HOT_100" and days else {}),
                    },
                },
            }
        )
        text = message["result"]["content"][0]["text"]
        rows.update(parse_page(text))
        link = re.search(r"'chart_url':'([^']+)'", text)
        if meta is not None and link:
            meta["chart_url"] = link.group(1)
    if not rows:
        raise RuntimeError("차트 응답이 비어 있습니다.")
    return [rows[rank] for rank in sorted(rows)]


def delta(row: dict) -> str:
    previous = row["prev"]
    if row["change"] == "NEW" or previous == 0:
        return "NEW"
    if previous is None or row["change"] == "NONE":
        return "–"
    if row["change"] == "UP":
        return f"▲{previous - row['rank']}"
    if row["change"] == "DOWN":
        return f"▼{row['rank'] - previous}"
    return "–"


def filter_artist(rows: list[dict], artist: str) -> list[dict]:
    needle = artist.strip().lower()
    return [row for row in rows if any(needle in name.lower() for name in row["artists"])]


def unique(items) -> list:
    return list(dict.fromkeys(items))


def unquote(name: str) -> str:
    return name.replace("\\'", "'")


def call_tool(call, name: str, arguments: dict) -> str:
    message = call({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": arguments}})
    return message["result"]["content"][0]["text"]


def people(section: str | None) -> list[str]:
    return [unquote(name) for name in re.findall(r"'artist_name':'(.*?)'\}", section or "")]


DETAIL_BATCH = 100  # 곡 상세는 200개까지 한 번에 받는 것을 확인(2026-12-03), 여유를 두고 100개씩


def batches(items: list, size: int = DETAIL_BATCH) -> list[list]:
    return [items[index:index + size] for index in range(0, len(items), size)]


def enrich(rows: list[dict], call=rpc, workers: int = 8) -> list[dict]:
    """곡 상세(작사·작곡·편곡), 앨범 종류, 누적 재생·감상자를 붙인다. 못 받은 칸은 비워 둔다.

    상세는 100곡·100장씩 묶고, 재생 통계는 곡마다 부른다. 모두 한 일꾼 무리(동시에 workers개)에서 돈다. ID는 문자열로 넘긴다.
    """
    for row in rows:
        row.update({"lyricists": [], "composers": [], "arrangers": [], "album_type": "", "plays": None, "listeners": None})
    by_song = {row["song_id"]: row for row in rows}
    song_ids = list(by_song)
    album_ids = unique(row["album_id"] for row in rows if row["album_id"])
    types: dict[str, str] = {}

    def details(kind: str, ids: list[str]) -> str | None:
        try:
            return call_tool(call, "get_music_content_details", {"content_type": kind, "content_ids": ids})
        except Exception:  # noqa: BLE001 — 상세가 없어도 차트는 보여 준다
            return None

    def songs(ids: list[str]) -> None:
        text = details("song", ids)
        for chunk in (text or "").split("'song':{'song_id':")[1:]:
            song = by_song.get(re.match(r"(\d+)", chunk).group(1))
            if song is None:
                continue
            for key in ("lyricists", "composers", "arrangers"):
                section = re.search(r"'%s':\[(.*?)\](?:,'|\})" % key, chunk)
                song[key] = people(section.group(1) if section else None)

    def albums(ids: list[str]) -> None:
        text = details("album", ids)
        for album_id, kind in re.findall(r"'album':\{'album_id':(\d+),.*?'type':\{'code':'[^']*','name':'([^']*)'\}", text or ""):
            types[album_id] = kind

    def report(song_id: str) -> None:
        try:
            text = call_tool(call, "get_song_streaming_report", {"song_id": song_id, "report_type": "public"})
        except Exception:  # noqa: BLE001
            return
        found = re.search(r"'streaming_count':(\d+),'user_count':(\d+)", text)
        if found:
            by_song[song_id]["plays"], by_song[song_id]["listeners"] = int(found.group(1)), int(found.group(2))

    with ThreadPoolExecutor(max_workers=max(1, workers)) as pool:
        jobs = [pool.submit(songs, ids) for ids in batches(song_ids)]
        jobs += [pool.submit(albums, ids) for ids in batches(album_ids)]
        jobs += [pool.submit(report, song_id) for song_id in song_ids]
        for job in jobs:
            job.result()
    for row in rows:
        row["album_type"] = types.get(row["album_id"], "")
    return rows


def cell(text: str) -> str:
    """표 칸과 링크 글자를 깨는 글자를 막는다."""
    return re.sub(r"([\\|\[\]])", r"\\\1", text) or "—"


def length(seconds) -> str:
    return f"{seconds // 60}:{seconds % 60:02d}" if seconds else "—"


def comma(number) -> str:
    return f"{number:,}" if number is not None else "—"


def man(number: int) -> str:
    """읽기용 만 단위: 236,250,000 → 2억 3,625만."""
    eok, rest = divmod(number // 10000, 10000)
    if eok:
        return f"{eok}억 {rest:,}만" if rest else f"{eok}억"
    return f"{rest:,}만"


def credits(row: dict, short: bool) -> str:
    parts = []
    roles = (("작사", "lyricists"), ("작곡", "composers"), ("편곡", "arrangers"))
    if row.get("lyricists") and row.get("lyricists") == row.get("composers"):
        roles = (("작사·작곡", "lyricists"), ("편곡", "arrangers"))
    for label, key in roles:
        names = row.get(key) or []
        if not names:
            if not short:
                parts.append(f"{label} —")
            continue
        shown = names[:3] if short else names
        extra = f" 외 {len(names) - 3}" if short and len(names) > 3 else ""
        parts.append(f"{label} {', '.join(shown)}{extra}")
    return (" · " if short else " / ").join(parts) or "—"


def moves(rows: list[dict]) -> tuple[list, list, int]:
    marks = [delta(row) for row in rows]
    rises = [(int(mark[1:]), row) for mark, row in zip(marks, rows) if mark.startswith("▲")]
    falls = [(int(mark[1:]), row) for mark, row in zip(marks, rows) if mark.startswith("▼")]
    return rises, falls, marks.count("NEW")


def summary(rows: list[dict], escape) -> list[tuple[str, str]]:
    """요약 칸: 장르 분포, 여러 곡 올린 가수, 발매 연도, 길이, 누적 재생."""
    items = []
    genres = Counter(name for row in rows for name in row.get("genres", []))
    if genres:
        items.append(("장르", " · ".join(f"{name} {count}" for name, count in genres.most_common(8))))
    artists = Counter(name for row in rows for name in row["artists"])
    repeated = [(name, count) for name, count in artists.most_common() if count > 1]
    if repeated:
        items.append(("여러 곡 올린 가수", " · ".join(f"{escape(name)} {count}" for name, count in repeated[:8])))
    years = Counter(row["issue_date"][:4] for row in rows if row["issue_date"])
    if years:
        ordered = sorted(years.items(), reverse=True)
        shown = ordered[:4]
        older = sum(count for _, count in ordered[4:])
        items.append(("발매 연도", " · ".join(f"{year}년 {count}" for year, count in shown) + (f" · 그 전 {older}" if older else "")))
    timed = [row for row in rows if row["playtime"]]
    if timed:
        longest = max(timed, key=lambda row: row["playtime"])
        shortest = min(timed, key=lambda row: row["playtime"])
        average = round(sum(row["playtime"] for row in timed) / len(timed))
        items.append(("길이", f"평균 {length(average)} · 가장 긴 곡 '{escape(longest['title'])}' {length(longest['playtime'])} · 가장 짧은 곡 '{escape(shortest['title'])}' {length(shortest['playtime'])}"))
    played = [row for row in rows if row.get("plays")]
    if played:
        top = max(played, key=lambda row: row["plays"])
        total = sum(row["plays"] for row in played)
        items.append(("누적 재생", f"가장 많은 곡 '{escape(top['title'])}' {man(top['plays'])} 회 · {len(played)}곡 합계 {man(total)} 회"))
    return items


def headline(rows: list[dict], when: datetime, chart: str, artist: str | None, chart_url: str | None, escape) -> tuple[str, str, str]:
    name = CHART_NAMES.get(chart, chart)
    stamp = f"{when:%Y-%m-%d %H:%M} KST"
    rises, falls, news = moves(rows)
    if artist:
        title = f"{rows[0]['artists'][0] if rows[0]['artists'] else artist} · {name} 100위 안 {len(rows)}곡"
        marks = [delta(row) for row in rows]
        counts = [("▲", len(rises)), ("▼", len(falls)), ("–", marks.count("–")), ("NEW ", news)]
        parts = [f"최고 {rows[0]['rank']}위 '{escape(rows[0]['title'])}'", " ".join(f"{sign}{count}" for sign, count in counts if count)]
    else:
        title = f"{name} {rows[0]['rank']}~{rows[-1]['rank']}위"
        first = rows[0]
        parts = [f"1위 '{escape(first['title'])}' {', '.join(escape(a) for a in first['artists'])}"]
        if rises:
            gap, best = max(rises, key=lambda item: item[0])
            parts.append(f"가장 많이 오른 곡 '{escape(best['title'])}' ▲{gap}")
        if falls:
            gap, worst = max(falls, key=lambda item: item[0])
            parts.append(f"가장 많이 내린 곡 '{escape(worst['title'])}' ▼{gap}")
        if news:
            parts.append(f"NEW {news}곡")
    return title, stamp, " · ".join(part for part in parts if part)


def command_of(chart: str, artist: str | None) -> str:
    word = CHART_WORDS.get(chart, chart.lower())
    return f"/melon:chart {word}" + (f" {artist}" if artist else "")


def table_row(row: dict) -> str:
    song = f"[{cell(row['title'])}]({song_url(row['song_id'])})"
    artists = ", ".join(
        f"[{cell(name)}]({artist_url(artist_id)})" for artist_id, name in zip(row["artist_ids"], row["artists"])
    ) or "—"
    album = f"[{cell(row['album'])}]({album_url(row['album_id'])})" if row["album_id"] else "—"
    play = f"[▶ {length(row['playtime'])}]({play_url([row['song_id']])})"
    genres = "·".join(row.get("genres") or []) or "—"
    return " | ".join([
        f"| {row['rank']}", delta(row), song, artists, album, row.get("album_type") or "—", row["issue_date"] or "—",
        genres, play, comma(row.get("plays")), comma(row.get("listeners")), cell(credits(row, short=True)) + " |",
    ])


def render_md(
    rows: list[dict], when: datetime, chart: str, artist: str | None = None, as_file: bool = False,
    chart_url: str | None = None, limit: int | None = None,
) -> str:
    """commands/chart.md 답 틀. as_file이면 결과 파일 모양(# 머리줄, 다음 줄 없음, 출처 줄).

    limit은 대화 답에서 표를 앞의 몇 줄만 보일 때 쓴다(전체는 파일에).
    """
    name = CHART_NAMES.get(chart, chart)
    title, stamp, facts = headline(rows, when, chart, artist, chart_url, cell)
    links = [f"[▶ {len(rows)}곡 모두 재생]({play_url([row['song_id'] for row in rows])})"]
    if chart_url and not artist:
        links.append(f"[멜론 차트]({chart_url})")
    shown = rows if limit is None or limit >= len(rows) else rows[:limit]
    lines = [
        ("# " if as_file else "### ") + f"{title} — 멜론 {name}",
        " · ".join([f"`{stamp}`", facts, *links]),
        "",
    ]
    items = summary(rows, cell)
    if items:
        lines += ["| 요약 | 값 |", "|---|---|", *[f"| {label} | {value} |" for label, value in items], ""]
    lines += [
        "| 순위 | 변동 | 곡 | 아티스트 | 앨범 | 종류 | 발매일 | 장르 | 재생 | 누적 재생 | 감상자 | 크레딧 |",
        "|---:|:---:|---|---|---|---|---|---|---|---:|---:|---|",
        *[table_row(row) for row in shown],
        "",
    ]
    if len(shown) < len(rows):
        lines += [f"표는 {shown[0]['rank']}~{shown[-1]['rank']}위만 보였습니다. {rows[0]['rank']}~{rows[-1]['rank']}위 전체는 아래 파일에 있습니다.", ""]
    if as_file:
        lines.append(f"출처: 멜론 {name} · Melon MCP · `{command_of(chart, artist)}`")
    elif artist:
        lines.append(f"다음: `/melon:chart hot100 100일 {artist}` · `/melon:artist {artist}`")
    else:
        word = CHART_WORDS.get(chart, chart.lower())
        top = rows[0]["artists"][0] if rows[0]["artists"] else ""
        lines.append(f"다음: `/melon:chart {word} {top}` · `/melon:play {rows[0]['title']} {top}`")
    return "\n".join(lines) + "\n"


def render_txt(rows: list[dict], when: datetime, chart: str, artist: str | None = None, chart_url: str | None = None) -> str:
    """결과 파일의 txt 모양: 마크다운·주소 없이 곡마다 한 덩어리."""
    title, stamp, facts = headline(rows, when, chart, artist, chart_url, lambda text: text)
    lines = [
        f"멜론 {title}",
        f"조회 {stamp} · {len(rows)}곡 · 출처 Melon MCP ({command_of(chart, artist)})",
        facts,
    ]
    items = summary(rows, lambda text: text)
    if items:
        lines += ["", "[요약]", *[f"{label}: {value}" for label, value in items]]
    lines += ["", "[곡]"]
    for row in rows:
        mark = delta(row)
        where = f"{mark}" if mark == "NEW" or not row["prev"] else f"{mark}, 지난 {row['prev']}위"
        kind = f" ({row['album_type']})" if row.get("album_type") else ""
        lines += [
            f"{row['rank']:>3}. {row['title']} — {', '.join(row['artists']) or '—'}  ({where})",
            f"     앨범 {row['album'] or '—'}{kind} · 발매 {row['issue_date'] or '—'} · 장르 {'·'.join(row.get('genres') or []) or '—'} · 길이 {length(row['playtime'])}",
            f"     누적 재생 {comma(row.get('plays'))}회 · 감상자 {comma(row.get('listeners'))}명",
            f"     {credits(row, short=False)}",
        ]
    return "\n".join(lines) + "\n"


CSV_COLUMNS = (
    "순위", "변동", "지난 순위", "곡", "곡 링크", "아티스트", "아티스트 링크", "앨범", "앨범 링크", "종류", "발매일",
    "장르", "길이", "재생 링크", "누적 재생", "감상자", "작사", "작곡", "편곡",
)


def safe(text) -> str:
    """표 프로그램이 셀을 수식으로 읽지 않게 막는다."""
    text = "" if text is None else str(text)
    return "'" + text if text[:1] in ("=", "+", "-", "@") else text


def render_csv(rows: list[dict]) -> str:
    """결과 파일의 csv 모양: 곡마다 한 줄, 이름 옆 칸에 멜론 주소. Excel이 한글을 읽도록 BOM을 붙인다."""
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(CSV_COLUMNS)
    for row in rows:
        writer.writerow([
            row["rank"],
            delta(row),
            row["prev"] or "",
            safe(row["title"]),
            song_url(row["song_id"]),
            safe(", ".join(row["artists"])),
            " ".join(artist_url(artist_id) for artist_id in row["artist_ids"]),
            safe(row["album"]),
            album_url(row["album_id"]) if row["album_id"] else "",
            safe(row.get("album_type") or ""),
            row["issue_date"],
            safe("·".join(row.get("genres") or [])),
            length(row["playtime"]),
            play_url([row["song_id"]]),
            "" if row.get("plays") is None else row["plays"],
            "" if row.get("listeners") is None else row["listeners"],
            safe(", ".join(row.get("lyricists") or [])),
            safe(", ".join(row.get("composers") or [])),
            safe(", ".join(row.get("arrangers") or [])),
        ])
    return "\ufeff" + buffer.getvalue()


def render_json(rows: list[dict], when: datetime, chart: str) -> str:
    payload = {
        "chart": chart,
        "fetched_at": when.isoformat(timespec="minutes"),
        "count": len(rows),
        "items": rows,
    }
    return json.dumps(payload, ensure_ascii=False, indent=2) + "\n"


def file_link(path):
    shown = path.replace(os.sep, "/")
    return f"[{os.path.basename(shown)}](<{shown}>)"


def default_filename(when: datetime, chart: str, artist: str | None = None, ext: str = "md") -> str:
    """SKILL.md "결과 파일" 이름: 멜론/YYYYMMDD-HHMM_차트-<차트>[-<가수>].<ext>."""
    parts = ["차트", CHART_WORDS.get(chart, chart.lower())] + ([artist] if artist else [])
    stem = re.sub(r"[\s/\\:*?\"<>|]+", "-", "-".join(parts))[:40]
    return os.path.join("멜론", f"{when:%Y%m%d-%H%M}_{stem}.{ext}")


def main(argv: list[str] | None = None, call=rpc, now: datetime | None = None) -> int:
    parser = argparse.ArgumentParser(description="멜론 차트를 조회해 답 틀(md)·csv·txt·JSON으로 출력한다.")
    parser.add_argument("--chart", default="TOP_100", choices=sorted(name for name in CHART_NAMES if name != "HOT_100_D100"))
    parser.add_argument("--artist", help="아티스트 이름 일부로 곡만 거른다 (예: 태연)")
    parser.add_argument("--format", default="md", choices=("md", "csv", "txt", "json"))
    parser.add_argument(
        "--out",
        nargs="?",
        const="auto",
        help="결과 파일 세 개(md·csv·txt)를 저장한다. 값 없이 쓰면 작업 폴더 멜론/YYYYMMDD-HHMM_차트-<차트>.md·.csv·.txt",
    )
    parser.add_argument("--days", type=int, choices=(30, 100), help="HOT_100의 발매 기간 (30일·100일)")
    parser.add_argument("--range", help="순위 범위 (예: 10 → 1~10위, 11-20)")
    parser.add_argument("--show", type=int, default=20, help="--out일 때 대화용 표에 보일 줄 수 (전체는 파일에)")
    parser.add_argument("--quick", action="store_true", help="작사·작곡·앨범 종류·재생 수를 받지 않는다")
    parser.add_argument("--size", type=int, default=30, help="페이지당 곡 수 (최대 30)")
    args = parser.parse_args(argv)

    when = now or datetime.now(KST)
    meta: dict = {}
    rows = fetch_chart(args.chart, size=min(args.size, 30), call=call, meta=meta, days=args.days)
    chart = args.chart if not (args.chart == "HOT_100" and args.days == 100) else "HOT_100_D100"
    if args.range:
        bounds = [int(part) for part in re.split(r"[-~]", args.range) if part]
        low, high = (1, bounds[0]) if len(bounds) == 1 else (bounds[0], bounds[1])
        rows = [row for row in rows if low <= row["rank"] <= high]

    if args.artist:
        rows = filter_artist(rows, args.artist)
        if not rows:
            print(f"{when:%Y-%m-%d %H:%M} 기준 {chart} 안에 '{args.artist}' 곡이 없습니다.", file=sys.stderr)
            return 1
    if not args.quick:
        enrich(rows, call=call)
    chart_url = meta.get("chart_url")

    if args.format == "json":
        print(render_json(rows, when, chart), end="")
        if not args.out:
            return 0
    if args.format == "csv" and not args.out:
        print(render_csv(rows).lstrip("\ufeff"), end="")
        return 0
    if args.format == "txt" and not args.out:
        print(render_txt(rows, when, chart, args.artist, chart_url), end="")
        return 0

    if args.out:
        base = default_filename(when, chart, args.artist, "md") if args.out == "auto" else args.out
        stem = os.path.splitext(base)[0]
        if os.path.dirname(stem):
            os.makedirs(os.path.dirname(stem), exist_ok=True)
        serial = 2
        candidate = stem
        while any(os.path.exists(f"{candidate}.{ext}") for ext in ("md", "csv", "txt")):
            candidate = f"{stem}-{serial}"
            serial += 1
        paths = [f"{candidate}.md", f"{candidate}.csv", f"{candidate}.txt"]
        with open(paths[0], "w", encoding="utf-8") as handle:
            handle.write(render_md(rows, when, chart, artist=args.artist, as_file=True, chart_url=chart_url))
        with open(paths[1], "w", encoding="utf-8", newline="") as handle:
            handle.write(render_csv(rows))
        with open(paths[2], "w", encoding="utf-8") as handle:
            handle.write(render_txt(rows, when, chart, args.artist, chart_url))
        if args.format != "json":
            print(render_md(rows, when, chart, artist=args.artist, chart_url=chart_url, limit=args.show), end="")
        print("파일: " + " · ".join(file_link(path) for path in paths))
        return 0

    print(render_md(rows, when, chart, artist=args.artist, chart_url=chart_url), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
