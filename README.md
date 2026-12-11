# release-request

[Custom action](https://docs.github.com/en//actions/creating-actions/about-custom-actions) to create a pull request that bumps version.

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
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7.0.1
      - run: echo "${{ inputs.version }}" > VERSION
      - uses: r7kamura/release-request@v1
        with:
          version: ${{ inputs.version }}
```

This action commits the changes in the working tree and opens a pull request from them, so check out your repository and update the files that contain the version before running it.

Then allow your repository to create pull requests from GitHub Actions:

![](images/workflow-permissions.png)

Now you can run it manually via actions page:

![](images/workflow.png)

After the action is complete, a new pull request is created:

![](images/pull-request.png)

This action uses [Automatically generated release notes](https://docs.github.com/en//repositories/releasing-projects-on-github/automatically-generated-release-notes) to generate a pull request description.
If you want to customize the contents, try setting up `.github/release.yml` according to this documentation.

This action simply creates a pull request and does nothing more. If you want to automate package publishing, Git tagging, etc., it is recommended to prepare a separate workflow that detects changes in the file containing the version and does so, using [softprops/action-gh-release](https://github.com/softprops/action-gh-release) or other actions.

## Inputs

Before running this action, update the files that contain the version in a preceding step.
Some of the examples below read the next version from the `VERSION` environment variable of the step.

For a gem:

```yaml
- env:
    VERSION: ${{ inputs.version }}
  run: |
    version_file=$(find lib -name version.rb)
    sed -i -E "s/VERSION = (['\"]).*(['\"])/VERSION = '$VERSION'/" "$version_file"
    bundle install
```

For a plain version file:

```yaml
- run: echo "${{ inputs.version }}" > VERSION
```

For a crate:

```yaml
- env:
    VERSION: ${{ inputs.version }}
  run: sed -i -E "0,/^version = \"[^\"]+\"/s//version = \"$VERSION\"/" Cargo.toml
```

For an npm package:

```yaml
- run: npm version "${{ inputs.version }}" --no-git-tag-version
```

### `version`

Required. The next version to bump to.

- e.g. `1.2.3`

### `github-token`

Optional. GitHub access token. Defaults to `github.token`.

If `version` is empty, the action fails with the error `version input is required.`
