## Principle

1. Do not depends on any other third-party library.

2. Commonly used logic for front-end.

3. File common.ts export logic can run on both front-end and node.

## Notice

1. As htmlparser.js is an js file, any project use this project as submodule should include `"allowJs": true` in it's tsconfig.json file. In order to avoid this change on all projects that depends on this project, rename htmlparser.js to htmlparser.ts and add // @ts-nocheck at first line of the file.

## Changelog

2025-09-02: avoid import function depends on runtime in common function(that can run on both nodejs and browser)