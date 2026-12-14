import unittest
from backend.main import BUILTIN_ANCHORS, health


class TestAnchorLabBackend(unittest.TestCase):
    def test_health(self):
        res = health()
        self.assertEqual(res["status"], "ok")
        self.assertEqual(res["service"], "anchorlab-api")

    def test_builtin_anchors(self):
        self.assertGreaterEqual(len(BUILTIN_ANCHORS), 4)


if __name__ == "__main__":
    unittest.main()
