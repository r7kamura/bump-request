# release-request

[Custom action](https://docs.github.com/en/actions/creating-actions/about-custom-actions) to create a pull request for a new release.

## Usage

Create a workflow file as follows:

```yaml
# .github/workflows/release-request.yml
name: release-request

on:
  workflow_dispatch:
    inputs:
      version:
        description: Next version (e.g. 1.2.3).
        required: true
        type: string

jobs:
  run:
    permissions:
      contents: write
      pull-requests: write
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: echo "${{ inputs.version }}" > VERSION
      - uses: r7kamura/release-request@v1
        with:
          version: ${{ inputs.version }}
```

This action commits the changes in the working tree and opens a pull request from them, so check out your repository and update the files that contain the version before running it.

Enable **Allow GitHub Actions to create and approve pull requests** in your repository's **Settings > Actions > General > Workflow permissions**.

Then run the workflow from the Actions tab with the next version, and a pull request with [automatically generated release notes](https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes) will be created. To customize the release notes, set up `.github/release.yml` according to the documentation.

This action simply creates a pull request and does nothing more. To create a GitHub Release or publish packages when it is merged, use a separate workflow with [r7kamura/version-release](https://github.com/r7kamura/version-release) or other actions.

## Inputs

### `version`

Required. The next version to release.

- e.g. `1.2.3`

### `github-token`

Optional. GitHub access token. Defaults to `github.token`.
