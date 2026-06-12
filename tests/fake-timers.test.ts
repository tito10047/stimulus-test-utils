/**
 * Demonstrates the correct pattern when a test needs vi.useFakeTimers().
 *
 * WRONG: calling vi.useFakeTimers() BEFORE render() hangs indefinitely because
 * nextTick() uses setTimeout(0) internally, and happy-dom's MutationObserver
 * also uses setTimeout(0). Both get swallowed by the fake-timer queue.
 *
 * RIGHT: render() first (real timers), then switch to fake timers.
 */
import { afterEach, describe, it, expect, vi } from 'vitest'
import { Controller } from '@hotwired/stimulus'
import { render, attr, cleanup } from '../src/index.js'

class DebounceController extends Controller {
  static targets = ['output']
  declare readonly outputTarget: HTMLElement
  #timer: ReturnType<typeof setTimeout> | null = null

  search(event: Event): void {
    const value = (event.target as HTMLInputElement).value
    if (this.#timer) clearTimeout(this.#timer)
    this.#timer = setTimeout(() => {
      this.outputTarget.textContent = `Result: ${value}`
    }, 300)
  }
}

afterEach(() => {
  vi.useRealTimers()
  cleanup()
})

describe('vi.useFakeTimers() — correct pattern', () => {
  it('render() first with real timers, then activate fake timers', async () => {
    // 1. Mount the controller while real timers are active.
    const { element, user } = await render(DebounceController, {
      identifier: 'debounce',
      html: `
        <div ${attr.controller('debounce')}>
          <input ${attr.action('debounce', 'search', 'input')} />
          <span ${attr.target('debounce', 'output')}></span>
        </div>
      `,
    })

    // 2. Switch to fake timers only after the controller is mounted.
    vi.useFakeTimers()

    const input = element.querySelector('input')!
    input.value = 'hello'
    input.dispatchEvent(new Event('input', { bubbles: true }))

    // The debounce timer hasn't fired yet.
    expect(element.querySelector('span')!.textContent).toBe('')

    // 3. Advance fake timers to trigger the debounced callback.
    vi.advanceTimersByTime(300)
    expect(element.querySelector('span')!.textContent).toBe('Result: hello')
  })
})
