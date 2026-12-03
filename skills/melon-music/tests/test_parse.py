"""melon-music 스크립트(melon_top100.py) 파서·차트 받기 시험.

실행: python3 -m unittest discover -s tests
"""

from __future__ import annotations

import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "scripts"))

from melon_top100 import USER_AGENT, delta, fetch_chart, filter_artist, parse_page  # noqa: E402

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
                self.assertIn(row["change"], {"UP", "DOWN", "NONE"})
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
