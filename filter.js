/** @type {(runtime: import('./types.ts').Runtime, fn: string) => (line: string) => void} */
export const filter = (runtime, fn) => {
  let i = 0;
  return (line) => {
    try {
      const d = JSON.parse(line);
      const func = runtime.safeEval(`(d, i) => (fn)`, { d, i });
      if (func(d, i)) {
        console.log(line);
      }
    } catch (err) {
      console.log(err);
    }
    i++;
  };
};
