"""melon-music 스크립트(melon_top100.py) 파서·차트 받기 시험.

실행: python3 -m unittest discover -s tests
"""

from __future__ import annotations

import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "scripts"))

from datetime import datetime  # noqa: E402

from melon_top100 import (  # noqa: E402
    USER_AGENT,
    album_url,
    artist_url,
    default_filename,
    delta,
    enrich,
    fetch_chart,
    filter_artist,
    parse_page,
    main,
    play_url,
    render_csv,
    render_md,
    render_txt,
    song_url,
)

WHEN = datetime(2026, 12, 3, 13, 31)

FIXTURE = os.path.join(os.path.dirname(__file__), "fixture_chart_page.txt")

# 실제 응답과 같은 형태(작은따옴표 repr, 소문자 true/false, 앨범명 아포스트로피 포함)
SYNTHETIC = (
    "{'pageable':{'index':1,'size':100,'count':100,'has_more':false},'songs':["
    "{'song_id':111,'song_name':'첫 곡','issue_date':'20260101','playtime':200,"
    "'artists':[{'artist_id':1,'artist_name':'가수A'}],"
    "'album':{'album_id':1,'album_name':''따옴표' 앨범'},'genres':[],"
    "'rank':{'current_rank':'1','past_rank':'3','rank_type':'UP'}},"
    "{'song_id':222,'song_name':'둘째 곡','issue_date':'20260102','playtime':180,"
    "'artists':[{'artist_id':2,'artist_name':'가수B'},{'artist_id':3,'artist_name':'가수C'}],"
    "'album':{'album_id':2,'album_name':'B 앨범'},'genres':[],"
    "'rank':{'current_rank':'2','past_rank':'2','rank_type':'NONE'}}"
    "]}"
)


class ParseSyntheticTest(unittest.TestCase):
    def test_rank_pairs_with_its_own_song(self):
        """순위와 곡이 한 칸 밀리지 않는지 (과거 버그 회귀 테스트)."""
        rows = parse_page(SYNTHETIC)
        self.assertEqual(sorted(rows), [1, 2])
        self.assertEqual(rows[1]["title"], "첫 곡")
        self.assertEqual(rows[2]["title"], "둘째 곡")
        self.assertEqual(rows[1]["prev"], 3)
        self.assertEqual(rows[2]["prev"], 2)

    def test_artists_list_and_apostrophe_album(self):
        rows = parse_page(SYNTHETIC)
        self.assertEqual(rows[1]["artists"], ["가수A"])
        self.assertEqual(rows[2]["artists"], ["가수B", "가수C"])
        self.assertEqual(rows[1]["change"], "UP")
        self.assertEqual(rows[2]["change"], "NONE")

    def test_delta_rendering(self):
        rows = parse_page(SYNTHETIC)
        self.assertEqual(delta(rows[1]), "▲2")
        self.assertEqual(delta(rows[2]), "–")

    def test_artist_filter(self):
        rows = list(parse_page(SYNTHETIC).values())
        self.assertEqual([row["rank"] for row in filter_artist(rows, "가수A")], [1])
        self.assertEqual([row["rank"] for row in filter_artist(rows, "가수C")], [2])


NEW_AND_PIPE = (
    "{'song_id':333,'song_name':'A|B [live]','issue_date':'20261201','playtime':65,"
    "'artists':[{'artist_id':4,'artist_name':'가수D'}],"
    "'album':{'album_id':5,'album_name':'앨범 E'},'genres':[],"
    "'rank':{'current_rank':'3','past_rank':'0','rank_type':'NEW'}}"
)


class LinkTest(unittest.TestCase):
    """링크 꼴은 get_music_content_url·create_playback_url이 돌려준 주소와 같다(2026-12-03 실측)."""

    def test_detail_and_play_links(self):
        self.assertEqual(song_url(603712834), "https://www.melon.com/song/detail.htm?songId=603712834")
        self.assertEqual(album_url("15082293"), "https://www.melon.com/album/detail.htm?albumId=15082293")
        self.assertEqual(artist_url(3709231), "https://www.melon.com/artist/detail.htm?artistId=3709231")
        self.assertEqual(
            play_url([603712834]),
            "https://m2.melon.com/link/play?cid=603712834&ctype=1&menuid=1000003249&launchedby="
            "&t_src=unknown&t_ch=earned_mcp&t_obj=play%2Fcid%3D603712834%2Fctype%3D1",
        )
        self.assertIn("cid=1%2C2&", play_url([1, 2]))

    def test_rows_carry_ids_album_date_and_length(self):
        rows = parse_page(SYNTHETIC)
        self.assertEqual(rows[1]["song_id"], "111")
        self.assertEqual(rows[2]["artist_ids"], ["2", "3"])
        self.assertEqual(rows[1]["album"], "'따옴표' 앨범")
        self.assertEqual(rows[1]["album_id"], "1")
        self.assertEqual(rows[1]["issue_date"], "2026-01-01")
        self.assertEqual(rows[1]["playtime"], 200)

    def test_new_entry_reads_new(self):
        row = parse_page(SYNTHETIC.replace("]}", "," + NEW_AND_PIPE + "]}"))[3]
        self.assertEqual(delta(row), "NEW")


def fake_call(payload):
    """Melon 서버 대신: 차트 첫 쪽만 곡이 있고, 상세·앨범·재생 통계는 ID마다 정해진 값."""
    name = payload["params"]["name"]
    arguments = payload["params"]["arguments"]
    if name == "get_music_chart":
        text = SYNTHETIC.replace("]}", "," + NEW_AND_PIPE + "]}") if arguments["start"] == 1 else "{'songs':[]}"
    elif name == "get_music_content_details" and arguments["content_type"] == "song":
        text = "{" + ",".join(
            "'%s':{'song':{'song_id':%s,'song_name':'x','arrangers':[],"
            "'composers':[{'artist_id':9,'artist_name':'작곡%s'},{'artist_id':8,'artist_name':'The Hitman \\'Bang\\''}],"
            "'lyricists':[{'artist_id':7,'artist_name':'작사%s'}]}}" % (sid, sid, sid, sid)
            for sid in arguments["content_ids"]
        ) + "}"
    elif name == "get_music_content_details":
        text = "{" + ",".join(
            "'%s':{'album':{'album_id':%s,'album_name':'a','issue_date':'20260101','type':{'code':'AE0007','name':'EP'},'genres':[]}}" % (aid, aid)
            for aid in arguments["content_ids"]
        ) + "}"
    elif name == "get_song_streaming_report":
        text = "{'streaming_count':%d,'user_count':%d}" % (int(arguments["song_id"]) * 10000, int(arguments["song_id"]) * 100)
    else:
        raise AssertionError(name)
    CALLS.append((name, arguments))
    return {"result": {"content": [{"type": "text", "text": text}]}}


CALLS: list = []


def enriched_rows():
    CALLS.clear()
    rows = fetch_chart("TOP_100", call=fake_call)
    enrich(rows, call=fake_call, workers=2)
    return rows


class EnrichTest(unittest.TestCase):
    def test_details_albums_and_plays_are_fetched_in_batches(self):
        rows = enriched_rows()
        details = [arguments for name, arguments in CALLS if name == "get_music_content_details"]
        self.assertEqual([arguments["content_type"] for arguments in details], ["song", "album"])
        self.assertEqual(details[0]["content_ids"], ["111", "222", "333"], "IDs go as strings, one batch")
        self.assertEqual(sum(name == "get_song_streaming_report" for name, _ in CALLS), 3)
        first = rows[0]
        self.assertEqual(first["genres"], [])
        self.assertEqual(rows[2]["genres"], [])
        self.assertEqual(first["lyricists"], ["작사111"])
        self.assertEqual(first["composers"], ["작곡111", "The Hitman 'Bang'"])
        self.assertEqual(first["album_type"], "EP")
        self.assertEqual(first["plays"], 1110000)
        self.assertEqual(first["listeners"], 11100)

    def test_details_go_one_hundred_ids_per_call(self):
        CALLS.clear()
        rows = [{"song_id": str(1000 + n), "album_id": str(5000 + n)} for n in range(150)]
        enrich(rows, call=fake_call, workers=4)
        sizes = lambda kind: sorted(len(arguments["content_ids"]) for name, arguments in CALLS if name == "get_music_content_details" and arguments["content_type"] == kind)
        self.assertEqual(sizes("song"), [50, 100])
        self.assertEqual(sizes("album"), [50, 100])
        self.assertTrue(all(row["album_type"] == "EP" and row["plays"] for row in rows))

    def test_genres_come_from_the_chart(self):
        page = parse_page(SYNTHETIC.replace("'genres':[]", "'genres':[{'code':'GN0200','name':'댄스'},{'code':'GN2500','name':'아이돌'}]", 1))
        self.assertEqual(page[1]["genres"], ["댄스", "아이돌"])


class RenderTest(unittest.TestCase):
    def test_whole_chart_markdown_has_summary_and_every_column(self):
        rows = enriched_rows()
        text = render_md(rows, WHEN, "TOP_100", as_file=True)
        lines = text.splitlines()
        self.assertEqual(lines[0], "# 실시간 TOP100 1~3위 — 멜론 실시간 TOP100")
        self.assertTrue(lines[1].startswith("`2026-12-03 13:31 KST` · 1위 '첫 곡' 가수A · 가장 많이 오른 곡 '첫 곡' ▲2 · NEW 1곡 · [▶ 3곡 모두 재생]("), lines[1])
        self.assertIn("| 요약 | 값 |", lines)
        self.assertTrue(any(line.startswith("| 누적 재생 | 가장 많은 곡 'A\\|B \\[live\\]' 333만 회") for line in lines), text)
        self.assertTrue(any(line.startswith("| 길이 | 평균 2:28") for line in lines), text)
        self.assertIn("| 순위 | 변동 | 곡 | 아티스트 | 앨범 | 종류 | 발매일 | 장르 | 재생 | 누적 재생 | 감상자 | 크레딧 |", lines)
        row = next(line for line in lines if line.startswith("| 2 |"))
        self.assertIn("| [B 앨범](https://www.melon.com/album/detail.htm?albumId=2) | EP | 2026-01-02 | — | [▶ 3:00](", row)
        self.assertIn("| 2,220,000 | 22,200 | 작사 작사222 · 작곡 작곡222, The Hitman 'Bang' |", row)
        self.assertNotIn("다음:", text)
        self.assertTrue(text.rstrip().endswith("출처: 멜론 실시간 TOP100 · Melon MCP · `/melon:chart top100`"))

    def test_chat_form_can_show_the_top_rows_and_point_to_the_files(self):
        rows = enriched_rows()
        lines = render_md(rows, WHEN, "TOP_100", limit=2).splitlines()
        self.assertEqual(lines[0], "### 실시간 TOP100 1~3위 — 멜론 실시간 TOP100")
        self.assertFalse(any(line.startswith("| 3 |") for line in lines))
        self.assertIn("표는 1~2위만 보였습니다. 1~3위 전체는 아래 파일에 있습니다.", lines)
        self.assertTrue(lines[-1].startswith("다음: `/melon:chart top100 가수A`"), lines[-1])

    def test_artist_filter_header_counts_songs(self):
        rows = filter_artist(enriched_rows(), "가수B")
        lines = render_md(rows, WHEN, "TOP_100", artist="가수B").splitlines()
        self.assertEqual(lines[0], "### 가수B · 실시간 TOP100 100위 안 1곡 — 멜론 실시간 TOP100")
        self.assertTrue(lines[1].startswith("`2026-12-03 13:31 KST` · 최고 2위 '둘째 곡' · –1 · [▶ 1곡 모두 재생]("), lines[1])

    def test_text_file_lists_every_fact_without_any_link(self):
        text = render_txt(enriched_rows(), WHEN, "TOP_100")
        self.assertTrue(text.startswith("멜론 실시간 TOP100 1~3위\n조회 2026-12-03 13:31 KST · 3곡 · 출처 Melon MCP (/melon:chart top100)\n"), text[:200])
        self.assertIn("[요약]", text)
        self.assertIn("  2. 둘째 곡 — 가수B, 가수C  (–, 지난 2위)", text)
        self.assertIn("     앨범 B 앨범 (EP) · 발매 2026-01-02 · 장르 — · 길이 3:00", text)
        self.assertIn("     누적 재생 2,220,000회 · 감상자 22,200명", text)
        self.assertIn("     작사 작사222 / 작곡 작곡222, The Hitman 'Bang' / 편곡 —", text)
        self.assertIn("  3. A|B [live] — 가수D  (NEW)", text)
        self.assertNotIn("http", text)
        self.assertNotIn("](", text)

    def test_csv_has_one_row_per_song_with_link_columns(self):
        import csv
        import io

        text = render_csv(enriched_rows())
        self.assertTrue(text.startswith("\ufeff"), "Excel needs the BOM to read Korean")
        table = list(csv.DictReader(io.StringIO(text.lstrip("\ufeff"))))
        self.assertEqual(len(table), 3)
        self.assertEqual(
            list(table[0]),
            ["순위", "변동", "지난 순위", "곡", "곡 링크", "아티스트", "아티스트 링크", "앨범", "앨범 링크", "종류", "발매일",
             "장르", "길이", "재생 링크", "누적 재생", "감상자", "작사", "작곡", "편곡"],
        )
        second = table[1]
        self.assertEqual(second["곡 링크"], "https://www.melon.com/song/detail.htm?songId=222")
        self.assertEqual(second["아티스트"], "가수B, 가수C")
        self.assertEqual(second["아티스트 링크"], "https://www.melon.com/artist/detail.htm?artistId=2 https://www.melon.com/artist/detail.htm?artistId=3")
        self.assertEqual(second["앨범 링크"], "https://www.melon.com/album/detail.htm?albumId=2")
        self.assertEqual(second["재생 링크"], play_url(["222"]))
        self.assertEqual(second["누적 재생"], "2220000")
        self.assertEqual(second["길이"], "3:00")
        self.assertEqual(table[2]["곡"], "A|B [live]")
        self.assertEqual(table[2]["변동"], "NEW")

    def test_csv_cells_cannot_start_a_formula(self):
        rows = enriched_rows()
        rows[0]["title"] = "=HYPERLINK(1)"
        self.assertIn("'=HYPERLINK(1)", render_csv(rows))

    def test_default_file_name(self):
        self.assertEqual(default_filename(WHEN, "TOP_100"), os.path.join("멜론", "20261203-1331_차트-top100.md"))
        self.assertEqual(default_filename(WHEN, "HOT_100", artist="RESCENE (리센느)", ext="txt"), os.path.join("멜론", "20261203-1331_차트-hot100-RESCENE-(리센느).txt"))


class MainTest(unittest.TestCase):
    def test_out_always_writes_markdown_csv_and_text_side_by_side(self):
        import contextlib
        import io
        import tempfile

        with tempfile.TemporaryDirectory() as folder:
            here = os.getcwd()
            os.chdir(folder)
            try:
                printed = io.StringIO()
                with contextlib.redirect_stdout(printed):
                    self.assertEqual(main(["--out"], call=fake_call, now=WHEN), 0)
                saved = sorted(os.listdir("멜론"))
                self.assertEqual(saved, ["20261203-1331_차트-top100.csv", "20261203-1331_차트-top100.md", "20261203-1331_차트-top100.txt"])
                with open(os.path.join("멜론", saved[2]), encoding="utf-8") as handle:
                    self.assertIn("[요약]", handle.read())
            finally:
                os.chdir(here)
        last = printed.getvalue().rstrip().splitlines()[-1]
        self.assertEqual(
            last,
            "파일: [20261203-1331_차트-top100.md](<멜론/20261203-1331_차트-top100.md>)"
            " · [20261203-1331_차트-top100.csv](<멜론/20261203-1331_차트-top100.csv>)"
            " · [20261203-1331_차트-top100.txt](<멜론/20261203-1331_차트-top100.txt>)",
        )


class ParseFixtureTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with open(FIXTURE, encoding="utf-8") as handle:
            cls.rows = parse_page(handle.read())

    def test_fixture_has_thirty_songs(self):
        self.assertEqual(sorted(self.rows), list(range(1, 31)))

    def test_every_row_has_required_shape(self):
        for rank, row in self.rows.items():
            with self.subTest(rank=rank):
                self.assertEqual(row["rank"], rank)
                self.assertIsInstance(row["title"], str)
                self.assertGreater(len(row["title"]), 0)
                self.assertIsInstance(row["artists"], list)
                self.assertTrue(all(isinstance(name, str) for name in row["artists"]))
                self.assertIn(row["change"], {"UP", "DOWN", "NONE", "NEW"})
                self.assertTrue(row["prev"] is None or isinstance(row["prev"], int))

    def test_no_song_bleed_between_ranks(self):
        """서로 다른 순위가 같은 곡 제목을 갖지 않는다 (파서 밀림 탐지)."""
        titles = [row["title"] for row in self.rows.values()]
        self.assertEqual(len(titles), len(set(titles)))


def fake_page(start: int, size: int = 30) -> str:
    """실제 응답처럼 머리에는 count 100을 적고, 곡은 start부터 size곡만 담는다."""
    songs = ",".join(
        "{'song_id':%d,'song_name':'곡 %d','issue_date':'20261201','playtime':200,"
        "'artists':[{'artist_id':1,'artist_name':'가수'}],'album':{'album_id':1,'album_name':'앨범'},'genres':[],"
        "'rank':{'current_rank':'%d','past_rank':'%d','rank_type':'NONE','rank_gap':'0'}}" % (rank, rank, rank, rank)
        for rank in range(start, min(start + size, 101))
    )
    return "{'pageable':{'index':1,'size':100,'count':100,'total':0,'has_more':false},'songs':[%s]}" % songs


class FetchChartTest(unittest.TestCase):
    def test_header_count_100_does_not_stop_paging(self):
        """머리의 count 100을 믿지 않고 1·31·61·91 네 번 모두 부른다 (2026-12-03 실측: 모든 차트가 한 번에 30곡)."""
        calls = []

        def call(payload):
            arguments = payload["params"]["arguments"]
            calls.append(arguments)
            return {"result": {"content": [{"type": "text", "text": fake_page(arguments["start"], arguments["size"])}]}}

        rows = fetch_chart("HOT_100", call=call)
        self.assertEqual([arguments["start"] for arguments in calls], [1, 31, 61, 91])
        self.assertTrue(all(arguments["size"] == 30 for arguments in calls))
        self.assertEqual([row["rank"] for row in rows], list(range(1, 101)))

    def test_fixture_header_claims_100_but_holds_30(self):
        with open(FIXTURE, encoding="utf-8") as handle:
            text = handle.read()
        self.assertIn("'count':100", text)
        self.assertEqual(len(parse_page(text)), 30)

    def test_requests_name_this_plugin(self):
        self.assertTrue(USER_AGENT.startswith("dsh-app-melon/"))


if __name__ == "__main__":
    unittest.main()


class OptionTest(unittest.TestCase):
    def test_hot100_days_and_rank_range(self):
        import contextlib
        import io

        CALLS.clear()
        printed = io.StringIO()
        with contextlib.redirect_stdout(printed):
            self.assertEqual(main(["--chart", "HOT_100", "--days", "100", "--range", "2-3", "--quick"], call=fake_call, now=WHEN), 0)
        charts = [arguments for name, arguments in CALLS if name == "get_music_chart"]
        self.assertTrue(all(arguments.get("hot_100_filter") == "D100" for arguments in charts))
        lines = printed.getvalue().splitlines()
        self.assertEqual(lines[0], "### HOT 100(발매 100일) 2~3위 — 멜론 HOT 100(발매 100일)")
        self.assertFalse(any(line.startswith("| 1 |") for line in lines))
        self.assertFalse(any(name == "get_song_streaming_report" for name, _ in CALLS), "--quick skips the extra calls")


class CreditTest(unittest.TestCase):
    def test_same_lyricists_and_composers_share_one_label(self):
        from melon_top100 import credits

        row = {"lyricists": ["A", "B", "C", "D"], "composers": ["A", "B", "C", "D"], "arrangers": ["E"]}
        self.assertEqual(credits(row, short=True), "작사·작곡 A, B, C 외 1 · 편곡 E")
        self.assertEqual(credits(row, short=False), "작사·작곡 A, B, C, D / 편곡 E")
