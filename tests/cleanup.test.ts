import { describe, expect, it } from 'vitest'
import { Application } from '@hotwired/stimulus'
import { render, cleanup } from '../src/index.js'
import { CounterController, IntervalController } from './fixtures/controllers.js'

describe('cleanup', () => {
  it('removes all mounted fixtures and stops owned applications', async () => {
    await render(CounterController, {
      html: `<div data-controller="counter" data-counter-count-value="0"><span data-counter-target="display"></span></div>`,
    })
    await render(CounterController, {
      html: `<div data-controller="counter" data-counter-count-value="1"><span data-counter-target="display"></span></div>`,
    })
    expect(document.querySelectorAll('[data-controller="counter"]')).toHaveLength(2)
    cleanup()
    expect(document.querySelectorAll('[data-controller="counter"]')).toHaveLength(0)
  })

  it('does not stop a BYO application', async () => {
    const app = Application.start()
    const { unmount } = await render(CounterController, {
      application: app,
      html: `<div data-controller="counter" data-counter-count-value="0"><span data-counter-target="display"></span></div>`,
    })
    unmount()
    // BYO app survives unmount — prove it by registering a new controller.
    expect(() => app.register('counter', CounterController)).not.toThrow()
    app.stop()
  })

  it('double cleanup is a no-op', () => {
    expect(() => {
      cleanup()
      cleanup()
    }).not.toThrow()
  })

  it('unmount() calls controller.disconnect() synchronously', async () => {
    const { controller, unmount } = await render(IntervalController, {
      html: `<div data-controller="interval"></div>`,
    })
    expect(controller.disconnected).toBe(false)
    expect(controller.intervalId).not.toBeNull()
    unmount()
    // No awaits: disconnect() must have fired before unmount() returned,
    // otherwise resources (intervals, editors…) leak and asserts on
    // teardown side-effects fail.
    expect(controller.disconnected).toBe(true)
    expect(controller.intervalId).toBeNull()
  })

  it('cleanup() calls disconnect() on controllers from options.controllers too', async () => {
    const { controller, application } = await render(IntervalController, {
      html: `
        <div data-controller="interval"></div>
        <div data-controller="extra"></div>
      `,
      controllers: { extra: IntervalController },
    })
    const extraElement = document.querySelector<HTMLElement>('[data-controller="extra"]')!
    const extra = application.getControllerForElementAndIdentifier(
      extraElement,
      'extra',
    ) as IntervalController
    expect(extra.disconnected).toBe(false)
    cleanup()
    expect(controller.disconnected).toBe(true)
    expect(extra.disconnected).toBe(true)
  })

  it('disconnects controllers synchronously even with a BYO application', async () => {
    const app = Application.start()
    const { controller, unmount } = await render(IntervalController, {
      application: app,
      html: `<div data-controller="interval"></div>`,
    })
    unmount()
    expect(controller.disconnected).toBe(true)
    app.stop()
  })
})
