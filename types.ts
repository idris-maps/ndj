export interface Runtime {
  getArgs: () => string[];
  parseArgs: () => Record<string, string | boolean>;
  readStdinLines: () => Promise<Generator<string>>;
  safeEval: (code: string, args: Record<string, unknown>) => unknown;
}
