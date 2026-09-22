# Function: nextTick()

> **nextTick**(): `Promise`\<`void`\>

Defined in: [wait-for.ts:7](https://github.com/tito10047/stimulus-test-utils/blob/926e9f999d4a16d7d40f1090c028fd77fcf21f3b/src/wait-for.ts#L7)

Flush microtasks + one macrotask tick so Stimulus' MutationObserver
observers and scheduled callbacks settle before the test continues.

## Returns

`Promise`\<`void`\>
