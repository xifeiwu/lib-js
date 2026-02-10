## Intro

This component contains logic that can run on both browser and nodejs.

## Notice

1. As htmlparser.js is an js file, any project use this project as submodule should include `"allowJs": true` in it's tsconfig.json file. In order to avoid this change on all projects that depends on this project, rename htmlparser.js to htmlparser.ts and add // @ts-nocheck at first line of the file.

## Changelog

2025-09-02: avoid import function depends on runtime in common function(that can run on both nodejs and browser)
