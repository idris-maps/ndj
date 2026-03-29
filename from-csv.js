import { CsvParseStream } from "./vendor/csv/mod.js";
import { asyncGenToStream, isString, nestKeys } from "./utils.js";

/**
 * @param {import('./types.ts').Runtime} runtime
 * @param {Record<string,string|boolean>} options
 */
export const fromCSV = async (runtime, options) => {
  let separator = isString(options.delimiter) ? options.delimiter : ",";
  if (separator === "tab") {
    separator = "\t";
  }

  const lines = runtime.readStdinLines();
  const stream = asyncGenToStream(lines);

  const readable = stream
    .pipeThrough(
      new TransformStream({
        transform(chunk, controller) {
          controller.enqueue(chunk + "\n");
        },
      }),
    )
    .pipeThrough(new CsvParseStream({ separator, skipFirstRow: true }));

  for await (const record of readable) {
    if (options.nest) {
      console.log(JSON.stringify(nestKeys(Object.keys(record), record)));
    } else {
      console.log(JSON.stringify(record));
    }
  }
};
