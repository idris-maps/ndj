import { filter } from "./filter.js";
import { fromCSV } from "./from-csv.js";
import { help } from "./help.js";
import { map } from "./map.js";
import { normaliseKeys } from "./normalise-keys.js";
import { omit } from "./omit.js";
import { pick } from "./pick.js";
import { reduce } from "./reduce.js";
import { toCSV } from "./to-csv.js";
import { toChart } from "./to-chart.js";

const VERSION = "0.0.1";

/**
 * @param {import('./types.ts').Runtime} runtime
 */
export const ndj = async (runtime) => {
  const args = runtime.getArgs();
  const op = args[0];
  const options = runtime.parseArgs();

  /** @type {(str?: string) => string[]} */
  const asArrayOfStrings = (str) =>
    (str || "")
      .split(",")
      .reduce((r, d) => {
        const _d = d.trim();
        if (_d !== "") r.push(d);
        return r;
      }, []);

  /** @type {() => (d: string) => void | Promise<void>} */
  const getTransformer = () => {
    switch (op) {
      case "from-csv": {
        return async () => await fromCSV(runtime, options);
      }
      case "to-csv": {
        return async () => await toCSV(runtime, options);
      }
      case "map": {
        return map(runtime, args[1]);
      }
      case "filter": {
        return filter(runtime, args[1]);
      }
      case "pick": {
        return pick(runtime, asArrayOfStrings(args[1]));
      }
      case "omit": {
        return omit(runtime, asArrayOfStrings(args[1]));
      }
      case "normalise-keys": {
        return normaliseKeys(runtime);
      }
      default: {
        return (d) => console.log(d);
      }
    }
  };

  const getReducer = () => {
    switch (op) {
      case "reduce": {
        return (lines) => reduce(runtime, lines, args[1], args[2]);
      }
      case "to-chart": {
        return (lines) => toChart(lines, args[1], options);
      }
      default: {
        return undefined;
      }
    }
  };

  const isAsyncCommand = () => {
    return ["from-csv", "to-csv"].includes(op);
  };

  const reducer = getReducer();

  if (!op || ["help", "-h", "--help"].includes(op)) {
    help(args[1]);
  } else if (["-v", "--version"].includes(op)) {
    console.log(VERSION);
  } else if (isAsyncCommand()) {
    const transformer = getTransformer();
    await transformer();
  } else if (reducer) {
    const lines = runtime.readStdinLines();
    await reducer(lines);
  } else {
    const onLine = getTransformer();
    const lines = await runtime.readStdinLines();
    for await (const line of lines) {
      onLine(line);
    }
  }
};
