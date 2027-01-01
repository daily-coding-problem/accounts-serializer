"""The README's promise: accounts go in, one base64 value for TEST_ACCOUNTS comes out, each with its own secrets."""
import base64
import json
import subprocess
import sys
import unittest

TWO_ACCOUNTS = [
    sys.executable, "accounts_serializer.py",
    "--emails", "one@example.com", "two@example.com",
    "--passwords", "made-up-1", "made-up-2",
    "--providers", "basic", "google",
]


class SerializedAccounts(unittest.TestCase):
    def test_each_account_comes_back_with_only_its_own_secrets(self):
        out = subprocess.run(
            [*TWO_ACCOUNTS, "--secrets", "google:AAAA", "chatgpt:CCCC", "--secrets", "google:BBBB"],
            capture_output=True, text=True, check=True, env={},
        ).stdout
        self.assertEqual(json.loads(base64.b64decode(out.strip().splitlines()[-1])), {
            "one@example.com": {
                "provider": "basic", "password": "made-up-1", "secret": {"google": "AAAA", "chatgpt": "CCCC"},
            },
            "two@example.com": {"provider": "google", "password": "made-up-2", "secret": {"google": "BBBB"}},
        })

    def test_one_list_of_secrets_for_two_accounts_is_refused(self):
        """The bug this guards: one shared list gave both accounts every secret, and the last google one won."""
        run = subprocess.run(
            [*TWO_ACCOUNTS, "--secrets", "google:AAAA", "google:BBBB"], capture_output=True, text=True, env={},
        )
        self.assertNotEqual(run.returncode, 0)
        self.assertIn("got 2 emails and 1 --secrets", run.stderr)


if __name__ == "__main__":
    unittest.main()
