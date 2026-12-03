#!/usr/bin/env python3
"""결과 파일(.md·.csv)에 든 멜론 링크를 실제로 열어 깨진 것을 찾는다.

기본은 링크 꼴(숫자를 뺀 주소)마다 하나씩만 연다. --all이면 모두 연다.
깨진 것: 열리지 않음, 오류 쪽(mymusiccommon_exception)으로 넘어감,
멜론 상세 쪽(…detail.htm·…view_inform.htm)인데 제목(og:title)이 없거나 "Melon"뿐임.
재생·차트 링크는 앱 안내·차트 쪽으로 가고 제목이 "Melon"이라 제목을 보지 않는다.
"""

from __future__ import annotations

import argparse
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

BROWSER = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"
DETAIL_PAGE = re.compile(r"(detail|view_inform)\.htm")
URL = re.compile(r"https?://[^\s<>()\"',|]+")


def links(text: str) -> list[str]:
    seen: dict[str, None] = {}
    for url in URL.findall(text):
        seen.setdefault(url.rstrip(".;"), None)
    return list(seen)


def shape(url: str) -> str:
    return re.sub(r"\d+", "#", url)


def pick(urls: list[str], every: bool) -> list[str]:
    if every:
        return urls
    first: dict[str, str] = {}
    for url in urls:
        first.setdefault(shape(url), url)
    return list(first.values())


def fetch(url: str, timeout: int = 20) -> tuple[int, str, str]:
    request = urllib.request.Request(url, headers={"User-Agent": BROWSER})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.status, response.geturl(), response.read(200_000).decode("utf-8", "replace")


def verdict(url: str, opener=fetch) -> str | None:
    """깨졌으면 까닭, 괜찮으면 None."""
    try:
        status, final, body = opener(url)
    except Exception as error:  # 열리지 않는 것 자체가 결과다
        return f"열리지 않음({error})"
    if status >= 400:
        return f"HTTP {status}"
    if "exception" in final:
        return f"오류 쪽으로 넘어감({final})"
    if DETAIL_PAGE.search(final):
        title = re.search(r'property="og:title" content="([^"]*)"', body)
        if not title or title.group(1).strip() in ("", "Melon"):
            return "멜론 상세 쪽인데 제목이 없음"
    return None


def check(urls: list[str], opener=fetch, workers: int = 8) -> list[tuple[str, str]]:
    with ThreadPoolExecutor(max_workers=workers) as pool:
        results = list(pool.map(lambda url: verdict(url, opener), urls))
    return [(url, why) for url, why in zip(urls, results) if why]


def main(argv: list[str] | None = None, opener=fetch) -> int:
    parser = argparse.ArgumentParser(description="결과 파일의 멜론 링크가 실제로 열리는지 본다")
    parser.add_argument("files", nargs="+", help=".md·.csv 결과 파일")
    parser.add_argument("--all", action="store_true", help="꼴마다 하나가 아니라 모든 링크를 연다")
    args = parser.parse_args(argv)
    found: list[str] = []
    for path in args.files:
        with open(path, encoding="utf-8-sig") as handle:
            found += links(handle.read())
    found = list(dict.fromkeys(found))
    chosen = pick(found, args.all)
    broken = check(chosen, opener)
    print(f"링크 {len(found)}개 · 연 것 {len(chosen)}개 · 깨진 것 {len(broken)}개")
    for url, why in broken:
        print(f"깨짐: {url} — {why}")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
