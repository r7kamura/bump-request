export type Inputs = {
  githubToken: string;
  version: string;
};

export function parseInputs(env: NodeJS.ProcessEnv): Inputs {
  const githubToken = env["INPUT_GITHUB-TOKEN"]?.trim() ?? "";
  const version = env.INPUT_VERSION?.trim() ?? "";
  if (!version) {
    throw new Error("version input is required.");
  }
  if (!githubToken) {
    throw new Error("github-token input is required.");
  }
  return { githubToken, version };
}

export function readBaseBranch(env: NodeJS.ProcessEnv) {
  const refName = env.GITHUB_REF_NAME?.trim();
  if (refName) {
    return refName;
  }
  const ref = env.GITHUB_REF?.trim() ?? "";
  if (!ref) {
    throw new Error("GITHUB_REF_NAME is not set.");
  }
  return ref.replace(/^refs\/heads\//, "");
}
