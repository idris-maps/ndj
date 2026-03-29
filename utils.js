/**
 * @param {unknown} val
 * @returns {val is string}
 */
const isString = (val) => typeof val === "string";

/**
 * @param {unknown} val
 * @returns {val is number}
 */
const isNumber = (val) => typeof val === "number";

/**
 * @param {unknown} val
 * @returns {val is Record<string,unknown>}
 */
const isRecord = (val) =>
  typeof val === "object" && val !== null && !Array.isArray(val);

/**
 * @param {string[]} keys
 * @param {Record<string, string>} record
 */
const nestKeys = (keys, record) => {
  const result = {};
  for (const key of keys) {
    const value = record[key];
    const parts = key.split(".");
    let current = result;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!(part in current)) {
        current[part] = {};
      }
      current = current[part];
    }
    current[parts[parts.length - 1]] = value;
  }
  return result;
};

/**
 * @param {Record<string, unknown>} record
 * @param {string} path
 */
const getPathValue = (path, record) => {
  const parts = path.split(".");
  let current = record;
  for (const part of parts) {
    if (current === undefined || current === null) {
      return undefined;
    }
    current = current[part];
  }
  return current;
};

/**
 * @param {Record<string, unknown>} record
 * @param {string[]} [prefix]
 */
const getFlattenedKeys = (record, prefix = []) => {
  /** @type {string[]} */
  const keys = [];
  for (const [key, value] of Object.entries(record)) {
    const currentPrefix = [...prefix, key];
    if (isRecord(value)) {
      keys.push(...getFlattenedKeys(value, currentPrefix));
    } else if (Array.isArray(value)) {
      value.forEach((_, i) => {
        keys.push([...currentPrefix, String(i)].join("."));
      });
    } else {
      keys.push(currentPrefix.join("."));
    }
  }
  return keys;
};

/**
 * @param {AsyncGenerator<string>} asyncGen
 * @returns {ReadableStream<string>}
 */
const asyncGenToStream = (asyncGen) => {
  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await asyncGen.next();
      if (done) {
        controller.close();
      } else {
        controller.enqueue(value);
      }
    },
  });
};

export {
  asyncGenToStream,
  getFlattenedKeys,
  getPathValue,
  isNumber,
  isRecord,
  isString,
  nestKeys,
};
