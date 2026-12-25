# Agent notes

- This repository has no hosted workflow. Its check is run locally with Bellows:

  ```shell
  bellows verify --repository daily-coding-problem/accounts-serializer --base origin/main --profile local
  ```

- The tests run on Python 3.12 through Flox and uv (see `.bellows.yml` and `.flox/`).
- `tests/test_docker_context.py` needs Docker running and is skipped without it, so start Docker before checking a change to `Dockerfile` or `.dockerignore`.
- Run the check on committed changes; Bellows reads the commit, not the working copy.
