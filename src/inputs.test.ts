import assert from "node:assert/strict";
import { test } from "node:test";
import { parseInputs, readBaseBranch } from "./inputs.ts";

test("returns trimmed inputs", () => {
  assert.deepEqual(
    parseInputs({
      "INPUT_GITHUB-TOKEN": " token ",
      INPUT_VERSION: " 1.2.3 ",
    }),
    { githubToken: "token", version: "1.2.3" },
  );
});

test("requires version", () => {
  assert.throws(
    () => parseInputs({ "INPUT_GITHUB-TOKEN": "token", INPUT_VERSION: " " }),
    { message: "version input is required." },
  );
});

test("requires github-token", () => {
  assert.throws(() => parseInputs({ INPUT_VERSION: "1.2.3" }), {
    message: "github-token input is required.",
  });
});

test("reads the base branch from GITHUB_REF_NAME", () => {
  assert.equal(
    readBaseBranch({ GITHUB_REF: "refs/heads/other", GITHUB_REF_NAME: "main" }),
    "main",
  );
});

test("reads the base branch from GITHUB_REF when GITHUB_REF_NAME is not set", () => {
  assert.equal(readBaseBranch({ GITHUB_REF: "refs/heads/main" }), "main");
});

test("requires GITHUB_REF_NAME or GITHUB_REF", () => {
  assert.throws(() => readBaseBranch({}), {
    message: "GITHUB_REF_NAME is not set.",
  });
});
