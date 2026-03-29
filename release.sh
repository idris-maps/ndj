#!/bin/bash

current_version=$(cat VERSION)
IFS='.' read -r major minor patch <<< "$current_version"

case "$1" in
    major)
        major=$((major + 1))
        minor=0
        patch=0
        ;;
    minor)
        minor=$((minor + 1))
        patch=0
        ;;
    *)
        # Default: bump patch
        patch=$((patch + 1))
        ;;
esac

new_version="$major.$minor.$patch"
echo "$new_version" > VERSION

deno bundle ndj.deno.js > release/ndj.deno.js
deno bundle ndj.node.js > release/ndj.node.js

sed -i "2i // ndj v$new_version" release/ndj.deno.js
sed -i "2i // ndj v$new_version" release/ndj.node.js

echo "Released ndj v$new_version"
