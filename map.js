/** @type {(runtime: import('./types.ts').Runtime, fn: string) => (line: string) => void} */
export const map = (runtime, fn) => {
  let i = 0;
  return (line) => {
    try {
      const d = JSON.parse(line);
      const func = runtime.safeEval(`(d, i) => (${fn})`, { d, i });
      console.log(JSON.stringify(func(d, i)));
    } catch (err) {
      console.log(err);
    }
    i++;
  };
};
