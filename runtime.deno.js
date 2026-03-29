/** @type {() => string[]} */
const getArgs = () => Deno.args;

/** @returns {Record<string,string|boolean>} */
const parseArgs = () => {
  const args = {};
  for (const d of Deno.args) {
    if (!d.startsWith("--")) continue;
    const [key, value] = d.substring(2).split("=");
    args[key] = value || true;
  }
  return args;
};

/** @returns {Promise<Generator<string>>} */
const readStdinLines = async function* () {
  const decoder = new TextDecoder();
  let leftover = "";

  for await (const chunk of Deno.stdin.readable) {
    const text = decoder.decode(chunk);
    const input = leftover + text;
    const lines = input.split("\n");

    leftover = lines.pop();
    for (const line of lines) {
      yield line;
    }
  }

  if (leftover) {
    yield leftover;
  }
};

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
