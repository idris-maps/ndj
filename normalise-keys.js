/** @type {(runtime: import('./types.ts').Runtime) => (line: string) => void} */
export const normaliseKeys = (runtime) => {
  const fn = `Object.entries(d).reduce((r, [key, value]) => ({
    ...r,
    [key.toLowerCase().replaceAll(' ', '_')]: value,
  }), {})`;
  return (line) => {
    try {
      const d = JSON.parse(line);
      const func = runtime.safeEval("d => " + fn, { d });
      console.log(JSON.stringify(func(d)));
    } catch (err) {
      console.log(err);
    }
  };
};
