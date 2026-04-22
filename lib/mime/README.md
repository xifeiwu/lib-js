## Intro

mime-types.ts referred from index.js of [mime-types](https://github.com/jshttp/mime-types/blob/3.x/index.js)

## Notice

As db.json is very large and most of type are rarely used, in order to avoid bundle useless code to dist output, the raw mime data imported from db.ts other than db.json.
If some types are needed, you can copy the corresponding type from db.json to db.ts manually.
