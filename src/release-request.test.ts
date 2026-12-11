import assert from "node:assert/strict";
import { test } from "node:test";
import { createGitHubClient, type Fetch } from "./github.ts";
import { createReleaseRequest } from "./release-request.ts";

type Call = {
  body: unknown;
  method: string;
  url: string;
};

const pullRequestUrl = "https://github.com/octocat/hello/pull/1";

function buildClient(options: { notesStatus?: number; pullsStatus?: number }) {
  const calls: Call[] = [];
  const fetch: Fetch = async (url, init) => {
    calls.push({
      body: init.body === undefined ? undefined : JSON.parse(init.body),
      method: init.method,
      url,
    });
    if (url.endsWith("/releases/generate-notes")) {
      const status = options.notesStatus ?? 200;
      return new Response(
        JSON.stringify(
          status === 200
            ? { body: "## What's Changed\n* Fix by @octocat", name: "v1.2.3" }
            : { message: "Not Found" },
        ),
        { status },
      );
    }
    if (url.endsWith("/pulls")) {
      const status = options.pullsStatus ?? 201;
      return new Response(
        JSON.stringify(
          status === 201
            ? { html_url: pullRequestUrl }
            : { message: "Validation Failed" },
        ),
        { status },
      );
    }
    throw new Error(`Unexpected request: ${init.method} ${url}`);
  };
  return {
    calls,
    client: createGitHubClient({
      apiUrl: "https://api.github.com",
      fetch,
      repository: "octocat/hello",
      token: "token",
    }),
  };
}

function buildRunGit(options: { failOn?: string } = {}) {
  const commands: string[][] = [];
  return {
    commands,
    runGit: async (args: string[]) => {
      commands.push(args);
      if (args[0] === options.failOn) {
        throw new Error(`git ${args[0]} failed`);
      }
    },
  };
}

const parameters = {
  actor: "octocat",
  base: "main",
  runId: "42",
  sha: "abc123",
  version: "1.2.3",
};

test("pushes a branch and creates a pull request", async () => {
  const { calls, client } = buildClient({});
  const { commands, runGit } = buildRunGit();

  assert.equal(
    await createReleaseRequest({ ...parameters, client, runGit }),
    pullRequestUrl,
  );

  assert.deepEqual(commands, [
    ["config", "user.name", "octocat"],
    ["config", "user.email", "octocat@users.noreply.github.com"],
    ["switch", "--create", "release-request-42"],
    ["add", "."],
    ["commit", "--message", "Change version to 1.2.3"],
    ["push", "--set-upstream", "origin", "release-request-42"],
  ]);
  assert.deepEqual(calls, [
    {
      body: { tag_name: "v1.2.3", target_commitish: "abc123" },
      method: "POST",
      url: "https://api.github.com/repos/octocat/hello/releases/generate-notes",
    },
    {
      body: {
        base: "main",
        body: "## What's Changed\n* Fix by @\u200Boctocat",
        head: "release-request-42",
        title: "Change version to 1.2.3",
      },
      method: "POST",
      url: "https://api.github.com/repos/octocat/hello/pulls",
    },
  ]);
});

test("fails when release notes cannot be generated", async () => {
  const { client } = buildClient({ notesStatus: 404 });
  const { commands, runGit } = buildRunGit();

  await assert.rejects(
    createReleaseRequest({ ...parameters, client, runGit }),
    {
      message:
        "POST /releases/generate-notes failed with status 404: Not Found",
    },
  );
  assert.deepEqual(commands, []);
});

test("does not create a pull request when git fails", async () => {
  const { calls, client } = buildClient({});
  const { runGit } = buildRunGit({ failOn: "commit" });

  await assert.rejects(
    createReleaseRequest({ ...parameters, client, runGit }),
    {
      message: "git commit failed",
    },
  );
  assert.equal(calls.length, 1);
});

test("fails when the pull request cannot be created", async () => {
  const { client } = buildClient({ pullsStatus: 422 });
  const { runGit } = buildRunGit();

  await assert.rejects(
    createReleaseRequest({ ...parameters, client, runGit }),
    {
      message: "POST /pulls failed with status 422: Validation Failed",
    },
  );
});
