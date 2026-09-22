# Function: inferIdentifier()

> **inferIdentifier**(`ctor`): `string`

Defined in: [render.ts:20](https://github.com/tito10047/stimulus-test-utils/blob/926e9f999d4a16d7d40f1090c028fd77fcf21f3b/src/render.ts#L20)

Infer a Stimulus identifier from a controller class name.
  HelloController       → "hello"
  HelloWorldController  → "helloworld"
  APIController         → "api"
  Anonymous / minified  → throws (caller must pass options.identifier)

The rule mirrors Symfony UX / Asset Mapper behaviour: the class name is
lowercased as a whole (CamelCase is NOT split with dashes). If you want a
hyphenated identifier, pass `options.identifier` explicitly.

## Parameters

### ctor

[`ControllerConstructor`](../type-aliases/ControllerConstructor.md)

## Returns

`string`
