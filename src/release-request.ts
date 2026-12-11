import type { RunGit } from "./git.ts";
import {
  type GitHubClient,
  readHtmlUrl,
  throwResponseError,
} from "./github.ts";

export async function createReleaseRequest({
  actor,
  base,
  client,
  runGit,
  runId,
  sha,
  version,
}: {
  actor: string;
  base: string;
  client: GitHubClient;
  runGit: RunGit;
  runId: string;
  sha: string;
  version: string;
}) {
  const branch = `release-request-${runId}`;
  const title = `Change version to ${version}`;

  const notes = await client.request("POST", "/releases/generate-notes", {
    tag_name: `v${version}`,
    target_commitish: sha,
  });
  if (notes.status !== 200) {
    throwResponseError(
      "POST",
      "/releases/generate-notes",
      notes.status,
      notes.data,
    );
  }

  await runGit(["config", "user.name", actor]);
  await runGit(["config", "user.email", `${actor}@users.noreply.github.com`]);
  await runGit(["switch", "--create", branch]);
  await runGit(["add", "."]);
  await runGit(["commit", "--message", title]);
  await runGit(["push", "--set-upstream", "origin", branch]);

  const pullRequest = await client.request("POST", "/pulls", {
    base,
    body: preventMention(readBody(notes.data)),
    head: branch,
    title,
  });
  if (pullRequest.status !== 201) {
    throwResponseError("POST", "/pulls", pullRequest.status, pullRequest.data);
  }
  return readHtmlUrl(pullRequest.data);
}

function preventMention(text: string) {
  return text.replace(/@/g, "@\u200B");
}

function readBody(data: unknown) {
  if (
    typeof data === "object" &&
    data !== null &&
    "body" in data &&
    typeof data.body === "string"
  ) {
    return data.body;
  }
  throw new Error("GitHub API response does not contain body.");
}
