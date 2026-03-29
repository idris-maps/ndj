/** @type {(runtime: import('./types.ts').Runtime, keys: string[]) => (line: string) => void} */
export const omit = (runtime, keys) => {
  let i = 0;
  const _keys = keys.map((d) => `"${d}"`).join(",");
  return (line) => {
    try {
      const d = JSON.parse(line);
      const func = runtime.safeEval(
        `(d, i) => Object.keys(d)
          .filter(k => ![${_keys}].includes(k))
          .reduce((r, k) => ({ ...r, [k]: d[k] }), {})`,
        { d, i },
      );
      console.log(JSON.stringify(func(d, i)));
    } catch (err) {
      console.log(err);
    }
    i++;
  };
};
