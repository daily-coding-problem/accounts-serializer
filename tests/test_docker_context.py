"""The bug this guards: an image built from a checkout holding .env carried that file, passwords included."""
import io
import pathlib
import shutil
import subprocess
import tarfile
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMAGE_FILES = {"LICENSE", "README.md", "accounts_serializer.py", "poetry.lock", "pyproject.toml"}
LOCAL_FILES = [
    ".env",
    ".env.local",
    ".git/config",
    ".venv/pyvenv.cfg",
    "__pycache__/accounts_serializer.cpython-312.pyc",
    "brand/source/node_modules/puppeteer-core/package.json",
]


def docker_is_running():
    try:
        return subprocess.run(["docker", "version"], capture_output=True).returncode == 0
    except FileNotFoundError:
        return False


@unittest.skipUnless(docker_is_running(), "Docker is not running")
class DockerContext(unittest.TestCase):
    def test_a_build_receives_no_local_files(self):
        with tempfile.TemporaryDirectory() as folder:
            checkout = pathlib.Path(folder)
            for name in [".dockerignore", *IMAGE_FILES]:
                shutil.copy(ROOT / name, checkout / name)
            for name in LOCAL_FILES:
                (checkout / name).parent.mkdir(parents=True, exist_ok=True)
                (checkout / name).write_text("made-up local content\n")
            # An empty base image needs no network, and COPY . can take everything Docker lets a build see.
            built = subprocess.run(
                ["docker", "build", "--quiet", "--file", "-", "--output", "type=tar,dest=-", folder],
                input=b"FROM scratch\nCOPY . /\n", capture_output=True, check=True,
            ).stdout
        with tarfile.open(fileobj=io.BytesIO(built)) as image:
            self.assertEqual({entry.name for entry in image if entry.isfile()}, IMAGE_FILES)


if __name__ == "__main__":
    unittest.main()
