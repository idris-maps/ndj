// @ts-check

import { serea } from "./vendor/serea/mod.js";
import { isRecord, isString } from "./utils.js";

const commonOptions = [
  "background",
  "color",
  "height",
  "legendColor",
  "temporal",
  "width",
  "xLabelAngle",
  "yLabelAngle",
];

/** @type {Record<string,string[]>} */
const allowedOptions = {
  area: [
    ...commonOptions,
    "temporal",
  ],
  bar: commonOptions,
  line: [
    ...commonOptions,
    "temporal",
  ],
  multiline: [
    ...commonOptions,
    "temporal",
    "colors",
  ],
  pie: [
    ...commonOptions,
    "colors",
  ],
  stackedbar: [
    ...commonOptions,
    "colors",
  ],
};

const typesWithCategory = ["multiline", "stackedbar"];

/**
 * @param {string} type
 * @param {Record<string,unknown>} options
 * @returns {string|undefined}
 */
const getConfig = (type, options) => {
  const keys = allowedOptions[type];
  if (!keys) {
    throw `Unknown chart type "${type}"`;
  }
  let result = "";
  for (const key of keys) {
    const val = options[key];
    if (val) {
      result = result + `${key}: ${val}\n`;
    }
  }
  return result === "" ? undefined : result;
};

/**
 * @param {string} type
 * @param {Record<string,unknown>} options
 * @returns {string[]}
 */
const getHead = (type, options) => {
  if (!isString(options.label)) {
    throw 'Missing "label"';
  }
  if (!isString(options.value)) {
    throw 'Missing "value"';
  }
  if (!typesWithCategory.includes(type)) {
    return [options.label, options.value];
  }
  if (!isString(options.category)) {
    throw 'Missing "category"';
  }
  return [options.label, options.value, options.category];
};

/**
 * @param {string} type
 * @param {string} def
 * @returns {Promise<string>}
 */
const render = (type, def) => {
  switch (type) {
    case "area": {
      return serea.areaChart.renderFromString(def);
    }
    case "bar": {
      return serea.barChart.renderFromString(def);
    }
    case "line": {
      return serea.lineChart.renderFromString(def);
    }
    case "multiline": {
      return serea.multiLineChart.renderFromString(def);
    }
    case "pie": {
      return serea.pieChart.renderFromString(def);
    }
    case "stackedbar": {
      return serea.stackedBarChart.renderFromString(def);
    }
    default: {
      throw `Unknown chart type "${type}"`;
    }
  }
};

/**
 * @param {string[]} head
 * @param {string} line
 * @returns
 */
const getLineValues = (head, line) => {
  try {
    const json = JSON.parse(line);
    if (!isRecord(json)) return undefined;
    /** @type {string[]} */
    const result = [];
    for (const key of head) {
      result.push(json[key] ? String(json[key]) : "");
    }
    return result.join(",");
  } catch {
    return undefined;
  }
};

const defaultOptions = {
  width: 640,
  height: 360,
};

/**
 * @param {Generator<string>} lines
 * @param {string} type
 * @param {Record<string,unknown>} [options={}]
 */
export const toChart = async (lines, type, options = {}) => {
  try {
    const config = getConfig(type, { ...defaultOptions, ...options });
    const head = getHead(type, options);
    let def = (config ? config + "\n" : "") + head.join(",") + "\n";
    for await (const line of lines) {
      const values = getLineValues(head, line);
      if (values) {
        def = def + values + "\n";
      }
    }
    console.log(await render(type, def));
  } catch (err) {
    console.log("ERROR: " + err);
  }
};
