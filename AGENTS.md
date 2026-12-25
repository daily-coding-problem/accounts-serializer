# Agent notes

- This repository has no hosted workflow. Its check is run locally with Bellows:

  ```shell
  bellows verify --repository daily-coding-problem/accounts-serializer --base origin/main --profile local
  ```

- The test runs on Python 3.12 through Flox and uv (see `.bellows.yml` and `.flox/`).
- Run the check on committed changes; Bellows reads the commit, not the working copy.
