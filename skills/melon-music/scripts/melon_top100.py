#!/usr/bin/env python3
"""멜론 차트 조회 → 마크다운 표 / 복사용 txt / JSON (melon-music 스킬 스크립트).

Melon MCP(https://mcp.melon.com/mcp)의 get_music_chart 도구를 호출한다.
외부 패키지 없이 파이썬 표준 라이브러리만 쓴다.

    python3 scripts/melon_top100.py                    # 표로 출력
    python3 scripts/melon_top100.py --out              # 오늘 날짜 txt 저장
    python3 scripts/melon_top100.py --artist 태연       # 아티스트 곡만
    python3 scripts/melon_top100.py --format json      # 기계용
    python3 scripts/melon_top100.py --chart HOT_100    # 발매 30일 이내 곡 차트
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from datetime import datetime

ENDPOINT = "https://mcp.melon.com/mcp"
# 서버가 User-Agent 없는 요청을 403으로 거절한다(2026-12-02 확인).
USER_AGENT = "dsh-app-melon/0.3.0 (melon-music skill)"
# 한 번에 30곡까지만 온다. 응답 머리의 count 100은 실제 곡 수가 아니므로
# 머리를 보고 멈추지 않고 100위까지 네 번 모두 부른다(2026-12-03 확인).
CHART_STARTS = (1, 31, 61, 91)
CHART_NAMES = {
    "TOP_100": "TOP100",
    "DAILY": "일간",
    "WEEKLY": "주간",
    "HOT_TRACK_LIKE": "HOT TRACK(좋아요)",
    "HOT_TRACK_SEARCH": "HOT TRACK(검색)",
    "HOT_TRACK_DJ": "HOT TRACK(DJ)",
    "HOT_100": "HOT100",
}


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
        name = re.search(r"'song_name':'(.*?)','issue_date'", chunk)
        past = re.search(r"'past_rank':'(\d+)'", chunk)
        kind = re.search(r"'rank_type':'([A-Z]+)'", chunk)
        rows[rank] = {
            "rank": rank,
            "title": name.group(1) if name else "",
            "artists": re.findall(r"'artist_name':'([^']*)'", chunk),
            "prev": int(past.group(1)) if past else None,
            "change": kind.group(1) if kind else "NONE",
        }
    return rows


def fetch_chart(chart: str = "TOP_100", size: int = 30, starts=CHART_STARTS, call=rpc) -> list[dict]:
    rows: dict[int, dict] = {}
    for start in starts:
        message = call(
            {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "tools/call",
                "params": {
                    "name": "get_music_chart",
                    "arguments": {"chart_type": chart, "start": start, "size": size},
                },
            }
        )
        text = message["result"]["content"][0]["text"]
        rows.update(parse_page(text))
    if not rows:
        raise RuntimeError("차트 응답이 비어 있습니다.")
    return [rows[rank] for rank in sorted(rows)]


def delta(row: dict) -> str:
    previous = row["prev"]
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


def render_txt(rows: list[dict], when: datetime, chart: str) -> str:
    lines = [
        f"멜론 {CHART_NAMES.get(chart, chart)}",
        f"조회 시각: {when:%Y-%m-%d %H:%M} (KST) · 멜론 차트는 매시간 갱신됩니다",
        "출처: Melon MCP get_music_chart · https://mcp.melon.com/mcp",
        "표기: 순위. 곡명 — 아티스트 (직전 차트 대비 변동, – 는 변동 없음)",
        "",
    ]
    for row in rows:
        artists = ", ".join(row["artists"]).strip() or "-"
        lines.append(f"{row['rank']:>3}. {row['title']} — {artists}  {delta(row)}")
    return "\n".join(lines) + "\n"


def render_md(rows: list[dict], when: datetime, chart: str) -> str:
    lines = [
        f"조회 시각: {when:%Y-%m-%d %H:%M} (KST) · 차트는 매시간 갱신",
        "",
        "| # | 곡 | 아티스트 | 변동 |",
        "|---|---|---|---|",
    ]
    for row in rows:
        artists = ", ".join(row["artists"]).strip() or "-"
        lines.append(f"| {row['rank']} | {row['title']} | {artists} | {delta(row)} |")
    return "\n".join(lines) + "\n"


def render_json(rows: list[dict], when: datetime, chart: str) -> str:
    payload = {
        "chart": chart,
        "fetched_at": when.isoformat(timespec="minutes"),
        "count": len(rows),
        "items": rows,
    }
    return json.dumps(payload, ensure_ascii=False, indent=2) + "\n"


def default_filename(when: datetime, chart: str) -> str:
    return f"{when:%Y%m%d}_멜론-{CHART_NAMES.get(chart, chart).replace(' ', '-')}.txt"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="멜론 차트를 조회해 표/텍스트/JSON으로 출력한다.")
    parser.add_argument("--chart", default="TOP_100", choices=sorted(CHART_NAMES))
    parser.add_argument("--artist", help="아티스트 이름 일부로 곡만 거른다 (예: 태연)")
    parser.add_argument("--format", default="md", choices=("md", "txt", "json"))
    parser.add_argument(
        "--out",
        nargs="?",
        const="auto",
        help="파일로 저장한다. 값 없이 쓰면 작업 폴더에 YYYYMMDD_멜론-<차트>.txt",
    )
    parser.add_argument("--size", type=int, default=30, help="페이지당 곡 수 (최대 30)")
    args = parser.parse_args(argv)

    when = datetime.now()
    rows = fetch_chart(args.chart, size=min(args.size, 30))

    if args.artist:
        rows = filter_artist(rows, args.artist)
        if not rows:
            print(f"{when:%Y-%m-%d %H:%M} 기준 {args.chart} 안에 '{args.artist}' 곡이 없습니다.", file=sys.stderr)
            return 1

    if args.out:
        path = default_filename(when, args.chart) if args.out == "auto" else args.out
        with open(path, "w", encoding="utf-8") as handle:
            handle.write(render_txt(rows, when, args.chart))
        print(f"저장: {path} ({len(rows)}곡)", file=sys.stderr)
        if args.format == "json":
            print(render_json(rows, when, args.chart), end="")
        return 0

    if args.format == "json":
        print(render_json(rows, when, args.chart), end="")
    elif args.format == "txt":
        print(render_txt(rows, when, args.chart), end="")
    else:
        print(render_md(rows, when, args.chart), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
