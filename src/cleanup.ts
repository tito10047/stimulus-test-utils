import type { Application } from '@hotwired/stimulus'

/**
 * Module-level registry of everything `render()` has created so that
 * `cleanup()` (or an individual `unmount()`) can tear it all down between
 * tests, leaving the DOM and Stimulus registry pristine.
 */

export interface MountedFixture {
  application: Application
  /** DOM nodes that `render()` inserted into the container. */
  nodes: Element[]
  /** Identifiers `render()` registered on the application (main + options.controllers). */
  identifiers: string[]
  /** Was the Stimulus Application created by us (vs. BYO)? */
  ownsApplication: boolean
  /** Mark destroyed so double-unmount is a no-op. */
  destroyed: boolean
}

const registry = new Set<MountedFixture>()

export function registerFixture(fx: MountedFixture): void {
  registry.add(fx)
}

export function destroyFixture(fx: MountedFixture): void {
  if (fx.destroyed) return
  fx.destroyed = true
  // Disconnect controllers synchronously *before* touching the DOM.
  // happy-dom delivers MutationObserver callbacks via setTimeout, so relying on
  // node removal + application.stop() would drop the pending removal records
  // (ElementObserver.stop() calls takeRecords() + disconnect()) and
  // controller.disconnect() would never fire. unload() disconnects sync.
  try {
    fx.application.unload(...fx.identifiers)
  } catch (err) {
    // best-effort: keep cleanup going, but surface the error
    console.warn('[stimulus-test-utils] cleanup: application.unload() threw during teardown:', err)
  }
  for (const node of fx.nodes) {
    if (node.parentNode) node.parentNode.removeChild(node)
  }
  if (fx.ownsApplication) {
    try {
      fx.application.stop()
    } catch (err) {
      // best-effort: keep cleanup going, but surface the error
      console.warn('[stimulus-test-utils] cleanup: application.stop() threw during teardown:', err)
    }
  }
  registry.delete(fx)
}

/**
 * Tear down every fixture mounted by `render()` since the last cleanup.
 *
 * For each fixture this synchronously calls `disconnect()` on all controllers
 * `render()` registered (via `application.unload()`), removes the fixture's
 * DOM nodes, and stops the application if `render()` created it (a BYO
 * `options.application` keeps running). Disconnects are synchronous on
 * purpose: happy-dom delivers MutationObserver callbacks asynchronously, so
 * waiting for node-removal observation would let `disconnect()` (and any
 * resource cleanup inside it) silently never run.
 */
export function cleanup(): void {
  for (const fx of Array.from(registry)) {
    destroyFixture(fx)
  }
  registry.clear()
}

/** Test helper — internal only. */
export function _registrySize(): number {
  return registry.size
}
