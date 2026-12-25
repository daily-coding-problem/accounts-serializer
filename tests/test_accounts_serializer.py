"""The README's promise: accounts go in, one base64 value for TEST_ACCOUNTS comes out."""
import base64
import json
import subprocess
import sys
import unittest


class SerializedAccounts(unittest.TestCase):
    def test_accounts_come_back_out_of_the_base64_value(self):
        out = subprocess.run(
            [sys.executable, "accounts_serializer.py",
             "--emails", "one@example.com", "two@example.com",
             "--passwords", "made-up-1", "made-up-2",
             "--providers", "basic", "google",
             "--secrets", "basic:AAAA", "google:BBBB"],
            capture_output=True, text=True, check=True, env={},
        ).stdout
        accounts = json.loads(base64.b64decode(out.strip().splitlines()[-1]))
        first, second = accounts["one@example.com"], accounts["two@example.com"]
        self.assertEqual((first["provider"], first["password"]), ("basic", "made-up-1"))
        self.assertEqual(first["secret"]["basic"], "AAAA")
        self.assertEqual((second["provider"], second["password"]), ("google", "made-up-2"))
        self.assertEqual(second["secret"]["google"], "BBBB")


if __name__ == "__main__":
    unittest.main()
