import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export type RunGit = (args: string[]) => Promise<void>;

export const runGit: RunGit = async (args) => {
  await execFileAsync("git", args);
};
