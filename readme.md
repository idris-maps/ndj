
```

 .  . ................_...._..... .  .
 .  . ................| |..(_)... .  .
  .  . ...._.._......_| |..| |.... .  .
 .  . ....| '_ \.../ _  |..| |... .  .
  .  . ...| |.| |.| (_| |..| |.... .  .
 .  . ....|_|.|_|..\__,_|.,/ |... .  .
  .  . ...................|__/.... .  .

```

# ndj

Process newline-delimited JSON in Unix pipes and combine streaming JSON data with standard shell tools.

An example script to generate a chart from a JSON API:

```sh
curl 'https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=IBM&apikey=demo'   | jq -c .   | ndj reduce 'r = Object.entries(d["Time Series (Daily)"]).map(([k,v]) => [k, v["4. close"]])' , '[]'   | jq -c '.[]'   | ndj map '{ day: d[0], price: Number(d[1]) }'   | ndj to-chart line --label=day --value=price --temporal   > my-chart.svg
```

* [usage](#usage)
* [map](#map)
* [filter](#filter)
* [reduce](#reduce)
* [to-csv](#to-csv)
* [from-csv](#from-csv)
* [to-chart](#to-chart)
* [pick](#pick)
* [omit](#omit)
* [normalise-keys](#normalise-keys)

## usage


Download the script from [releases](https://github.com/idris-maps/ndj/releases) depending on the javascript runtime you have installed.

### [deno](https://deno.com)

```sh
chmod u+x ./ndj.deno.js
echo '{"price":10}' | ./ndj.deno.js map '{ double_price: d.price * 2 }'
```

### [node](https://nodejs.org)

```sh
chmod u+x ./ndj.node.js
echo '{"price":10}' | ./ndj.node.js map '{ double_price: d.price * 2 }'
```

In the examples we assume you have aliased `ndj.deno.js` or `ndj.node.js` as `ndj` in your `.bashrc` or whatever equivalent on your machine.

For the [quickjs runtime](https://bellard.org/quickjs), see https://github.com/idris-maps/qjs-utils/tree/master/ndj



## map


arguments:

* `d` is the current json
* `i` is the index
    
example usage:
    
```
cat my-file.ndjson | ndj map "{ name: d['User name'], age: Number(d['User age']) }"
```



## filter


arguments:

* `d` is the current json
* `i` is the index

```
cat my-file.ndjson | ndj filter "Number(d['User age']) >= 18"
```



## reduce


arguments:

* `r` is the accumulator
* `d` is the current json
* `i` is the index

```
cat my-file.ndjson | ndj reduce "r.push(d)" "[]"
```

will log a json array with all rows

this is the default behaviour of *reduce*, the following does the same:

```
cat my-file.ndjson | ndj reduce
```

to calculate the sum of a numeric field

```
cat my-file.ndjson | ndj reduce "r = r + d.price" "0"
```
    



## to-csv


options:

* `delimiter` (defaults to `,`, use `--delimiter=tab` for tsv)
* `flat` flatten keys

with a ndjson like:

```
{"name":"A","address":{"street":"Some St.","city":"Town"},"friends":["C","D"]}
{"name":"B","address":{"street":"Another St.","city":"Small city"},"friends":["E","F"]}
```

```
cat my-file.ndjson | ndj to-csv
```

will log:

```
name,address,friends
A,"{""street"":""Some St."",""city"":""Town""}","[""C"",""D""]"
B,"{""street"":""Another St."",""city"":""Small city""}","[""E"",""F""]"
```

`address` and `friends` are stringified json

```
cat my-file.ndjson | ndj to-csv --flat
```

will log:

```
name,address.street,address.city,friends.0,friends.1
A,Some St.,Town,C,D
B,Another St.,Small City,E,F
```



## from-csv


options:

* `delimiter` (defaults to `,`, use `--delimiter=tab` for tsv)
* `nest` nest flattened keys

with a csv like: 

```
name,address.street,address.city,friends.0,friends.1
A,Some St.,Town,C,D
B,Another St.,Small city,E,F
```

```
cat my-file.csv | ndj from-csv
```

will log:

```
{"name":"A","address.street":"Some St.","address.city":"Town","friends.0":"C","friends.1":"D"}
{"name":"B","address.street":"Another St.","address.city":"Small city","friends.0":"E","friends.1":"F"}
```

```
cat my-file.csv | ndj from-csv --nest
```

will log:

```
{"name":"A","address":{"street":"Some St.","city":"Town"},"friends":["C","D"]}
{"name":"B","address":{"street":"Another St.","city":"Small city"},"friends":["E","F"]}
```



## to-chart


chart types:

* area
* bar
* line
* pie
* multiline
* stackedbar

arguments:

* `label` a json key
* `value` a json key (must be numeric)
* `category` a json key (only for "multiline" and "stackedbar")
* `temporal` when "label" is a date (for "line" and "multiline")

see https://serea-site.anders.deno.net for more options by chart type

with a ndjson like:

```
{"date":"2000-01-01","price": 12}
{"date":"2000-01-02","price": 11.5}
{"date":"2000-01-03","price": 12.3}
{"date":"2000-01-04","price": 12.8}
{"date":"2000-01-05","price": 13.1}
```


```
cat my-file.ndjson | ndj to-chart line --label=date --value=price --temporal
```

logs an svg with a line chart



## pick


arguments:

* `keys` a comma separated list of keys to pick

```
cat my-file.ndjson | ndj pick "Customer Id,Customer name"
```
    



## omit


arguments:

* `keys` a comma separated list of keys to omit

```
cat my-file.ndjson | ndj omit "Customer Id,Customer name"
```
    



## normalise-keys


ensures keys are lower case and replaces spaces with underscores

example

```
echo '{"Customer Id":1,"Customer name":"John Doe"}' | ndj normalise-keys
```

returns

```
{"customer_id":1,"customer_name":"John Doe"}
```
    




