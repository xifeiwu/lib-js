## Principle

1. Do not depends on any other third-party library.

2. Commonly used logic for front-end.

3. File common.ts export logic can run on both front-end and node.

## Notice

1. As htmlparser.js is an js file, any project use this project as submodule should include `"allowJs": true` in it's tsconfig.json file.