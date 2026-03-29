// deno-lint-ignore-file
import { createInterface } from "node:readline";

/** @returns {string[]} */
const getArgs = () => {
  return process.argv.slice(2);
};

/** @returns {Record<string, string | boolean>} */
const parseArgs = () => {
  const args = {};
  const rawArgs = getArgs();

  for (const arg of rawArgs) {
    if (!arg.startsWith("--")) continue; // Only consider arguments that start with --
    const [key, value] = arg.substring(2).split("=");
    args[key] = value !== undefined ? value : true; // Default to true if no value specified
  }
  return args;
};

/**
 * Read lines from stdin.
 * @returns {AsyncGenerator<string>}
 */
async function* readStdinLines() {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false,
  });

  for await (const line of rl) {
    yield line;
  }
}

/**
 * @param {string} code
 * @param {Record<string,unknown>} args
 */
const safeEval = (code, args) => {
  const func = new Function(...Object.keys(args), `return (${code})`);
  return func(...Object.values(args));
};

/** @type {import('./types.ts').Runtime} */
export const runtime = {
  getArgs,
  parseArgs,
  readStdinLines,
  safeEval,
};
