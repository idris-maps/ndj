import { commands, logo, usage } from "./help.js";

console.log(`
\`\`\`
${logo}
\`\`\`

# ndj

Process newline-delimited JSON in Unix pipes and combine streaming JSON data with standard shell tools.

An example script to generate a chart from a JSON API:

\`\`\`sh
curl 'https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=IBM&apikey=demo' \
  | jq -c . \
  | ndj reduce 'r = Object.entries(d["Time Series (Daily)"]).map(([k,v]) => [k, v["4. close"]])' , '[]' \
  | jq -c '.[]' \
  | ndj map '{ day: d[0], price: Number(d[1]) }' \
  | ndj to-chart line --label=day --value=price --temporal \
  > my-chart.svg
\`\`\`

${
  ["usage", ...commands.map((d) => d.name)].map((d) => `* [${d}](#${d})`)
    .join("\n")
}

## usage

${usage}

${
  commands.map((d) => `
## ${d.name}

${d.info}

`).join("\n")
}

`);
