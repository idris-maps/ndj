/** @type {(runtime: import('./types.ts').Runtime, lines: AsyncGenerator<string>, reducer: string, initialValue?: string) => Promise<void>} */
export const reduce = async (runtime, lines, reducer, initialValue) => {
  const getInitialValue = (val) => {
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  };

  let r = getInitialValue(initialValue);
  let i = 0;
  const f = reducer || "r.push(d)";

  for await (const line of lines) {
    try {
      const d = JSON.parse(line);
      const func = runtime.safeEval(
        `(r, d, i) => { ${f}; return r; }`,
        { r, d, i },
      );
      r = func(r, d, i);
      i++;
    } catch (err) {
      console.log(err);
    }
  }

  console.log(JSON.stringify(r));
};
