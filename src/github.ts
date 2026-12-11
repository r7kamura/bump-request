export type Fetch = (
  url: string,
  init: { body?: string; headers: Record<string, string>; method: string },
) => Promise<Response>;

export type GitHubClient = {
  repository: string;
  request(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<{ data: unknown; status: number }>;
};

export function createGitHubClient({
  apiUrl,
  fetch,
  repository,
  token,
}: {
  apiUrl: string;
  fetch: Fetch;
  repository: string;
  token: string;
}): GitHubClient {
  return {
    repository,
    async request(method, path, body) {
      const response = await fetch(`${apiUrl}/repos/${repository}${path}`, {
        body: body === undefined ? undefined : JSON.stringify(body),
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        method,
      });
      const text = await response.text();
      return {
        data: text ? JSON.parse(text) : undefined,
        status: response.status,
      };
    },
  };
}

export function readHtmlUrl(data: unknown) {
  if (
    typeof data === "object" &&
    data !== null &&
    "html_url" in data &&
    typeof data.html_url === "string"
  ) {
    return data.html_url;
  }
  throw new Error("GitHub API response does not contain html_url.");
}

export function throwResponseError(
  method: string,
  path: string,
  status: number,
  data: unknown,
): never {
  const message =
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
      ? `: ${data.message}`
      : "";
  throw new Error(`${method} ${path} failed with status ${status}${message}`);
}
