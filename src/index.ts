import { runGit } from "./git.ts";
import { createGitHubClient } from "./github.ts";
import { parseInputs, readBaseBranch } from "./inputs.ts";
import { createReleaseRequest } from "./release-request.ts";

async function run() {
  const { githubToken, version } = parseInputs(process.env);
  const pullRequestUrl = await createReleaseRequest({
    actor: readEnvironmentVariable("GITHUB_ACTOR"),
    base: readBaseBranch(process.env),
    client: createGitHubClient({
      apiUrl: process.env.GITHUB_API_URL || "https://api.github.com",
      fetch,
      repository: readEnvironmentVariable("GITHUB_REPOSITORY"),
      token: githubToken,
    }),
    runGit,
    runId: readEnvironmentVariable("GITHUB_RUN_ID"),
    sha: readEnvironmentVariable("GITHUB_SHA"),
    version,
  });
  console.log(`Created pull request ${pullRequestUrl}.`);
}

function readEnvironmentVariable(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set.`);
  }
  return value;
}

run().catch((error: unknown) => {
  console.error(
    `::error::${error instanceof Error ? error.message : String(error)}`,
  );
  process.exitCode = 1;
});
