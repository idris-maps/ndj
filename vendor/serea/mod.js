import {
  areaChart,
  barChart,
  lineChart,
  multiLineChart,
  pieChart,
  stackedBarChart,
} from "./serea.js";

/**
 * @typedef {renderFromString: (d: string) => Promise<string>} SereaChart
 *
 * @typedef {object} Serea
 * @prop {SereaChart} areaChart
 * @prop {SereaChart} barChart
 * @prop {SereaChart} lineChart
 * @prop {SereaChart} multiLineChart
 * @prop {SereaChart} pieChart
 * @prop {SereaChart} stackedBarChart
 */

/** @type {Serea} */
export const serea = {
  areaChart,
  barChart,
  lineChart,
  multiLineChart,
  pieChart,
  stackedBarChart,
};
