import { CsvStringifyStream } from "./vendor/csv/mod.js";
import {
  asyncGenToStream,
  getFlattenedKeys,
  getPathValue,
  isNumber,
  isString,
} from "./utils.js";

/**
 * @param {Record<string, unknown>} record
 * @param {string[]} columns
 */
const flattenRecord = (record, columns) => {
  const result = {};
  for (const col of columns) {
    result[col] = getPathValue(col, record);
  }
  return result;
};

/**
 * @param {import('./types.ts').Runtime} runtime
 * @param {Record<string,string|boolean>} options
 */
export const toCSV = async (runtime, options) => {
  const flatten = Boolean(options.flat);
  let separator = isString(options.delimiter) ? options.delimiter : ",";
  if (separator === "tab") {
    separator = "\t";
  }

  const lines = runtime.readStdinLines();
  const stream = asyncGenToStream(lines);

  let columns = [];
  let firstRecordProcessed = false;

  for await (const line of stream) {
    try {
      const json = JSON.parse(line);

      if (!firstRecordProcessed) {
        const record = Array.isArray(json) ? {} : json;
        columns = flatten ? getFlattenedKeys(record) : Object.keys(record);

        const dataToStringify = flatten
          ? flattenRecord(record, columns)
          : record;

        const csvStream = ReadableStream.from([dataToStringify])
          .pipeThrough(new CsvStringifyStream({ columns, separator }));

        for await (const csvLine of csvStream) {
          console.log(csvLine.trimEnd());
        }

        firstRecordProcessed = true;
      } else {
        const record = Array.isArray(json) ? {} : json;
        const dataToStringify = flatten
          ? flattenRecord(record, columns)
          : record;

        const row = columns.map((col) => {
          const val = dataToStringify[col];
          if (isNumber(val) || val === undefined || val === null) {
            return val;
          }
          return String(val);
        });
        console.log(row.join(separator));
      }
    } catch (err) {
      console.log(err);
    }
  }
};
