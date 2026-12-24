// @vitest-environment jsdom

import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { mountCustomElements } from '@xhhao/content-widgets'

let cleanup: (() => void) | undefined

afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.replaceChildren()
  document.head.replaceChildren()
})

describe('theme variables, dark mode and prose isolation', () => {
  it('allows :root theme overrides even when content-widgets.css loads later', () => {
    const themeStyle = document.createElement('style')
    themeStyle.textContent = ':root { --xhhao-com-primary: #e11d48; --xhhao-com-text-1: #123456; }'
    document.head.append(themeStyle)

    const widgetCss = readFileSync('../packages/content-widgets/dist/content-widgets.css', 'utf8')
    const widgetStyle = document.createElement('style')
    widgetStyle.textContent = widgetCss
    document.head.append(widgetStyle)

    expect(widgetCss).toContain(':where(:root)')
    expect(widgetCss).toMatch(/@media\s*\(prefers-color-scheme:\s*dark\)/)
    expect(widgetCss).not.toContain('--xhhao-com-base-text')
    expect(widgetCss).toMatch(/border:\s*1px solid var\(--xhhao-com-pdf-border\)/)
    expect(widgetCss).toContain('code.xhhao-com-copy:before')
    expect(widgetCss).toContain('code.xhhao-com-command-line:before')
    expect(widgetCss).toMatch(/content:\s*none\s*!important/)
  })
})

describe('touch, keyboard and accessibility improvements', () => {
  it('makes Tip and Blur toggleable via click and keyboard', async () => {
    document.body.innerHTML = `
      <xhhao-com-tip tip="详细说明">术语</xhhao-com-tip>
      <xhhao-com-blur>剧透内容</xhhao-com-blur>
    `

    cleanup = mountCustomElements(document.body)

    const tip = document.querySelector<HTMLElement>('.xhhao-com-tip')!
    expect(tip.getAttribute('tabindex')).toBe('0')
    expect(tip.getAttribute('aria-expanded')).toBe('false')
    expect(tip.hasAttribute('data-tip')).toBe(false)
    expect(tip.hasAttribute('title')).toBe(false)
    expect(tip.querySelector('.xhhao-com-tip-bubble[role="tooltip"]')?.textContent).toBe('详细说明')

    tip.click()
    await Promise.resolve()
    expect(tip.classList.contains('xhhao-com-tip-open')).toBe(true)
    expect(tip.getAttribute('aria-expanded')).toBe('true')

    tip.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await Promise.resolve()
    expect(tip.classList.contains('xhhao-com-tip-open')).toBe(false)

    const blur = document.querySelector<HTMLElement>('.xhhao-com-blur')!
    expect(blur.getAttribute('tabindex')).toBe('0')
    expect(blur.getAttribute('aria-pressed')).toBe('false')

    blur.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await Promise.resolve()
    expect(blur.classList.contains('xhhao-com-blur-revealed')).toBe(true)
    expect(blur.getAttribute('aria-pressed')).toBe('true')
  })

  it('clamps Split cols safely and exposes CSS variable for mobile collapse', () => {
    document.body.innerHTML = `
      <xhhao-com-split cols="0" gap="12px"><div>A</div><div>B</div></xhhao-com-split>
      <xhhao-com-split cols="3"><div>1</div><div>2</div><div>3</div></xhhao-com-split>
    `

    cleanup = mountCustomElements(document.body)

    const splits = document.querySelectorAll<HTMLElement>('.xhhao-com-split')
    expect(splits[0].style.getPropertyValue('--xhhao-com-split-cols')).toBe('repeat(1, minmax(0, 1fr))')
    expect(splits[0].style.gap).toBe('12px')
    expect(splits[1].style.getPropertyValue('--xhhao-com-split-cols')).toBe('repeat(3, minmax(0, 1fr))')
  })

  it('clamps out-of-range active Tab and supports WAI-ARIA + keyboard navigation', async () => {
    document.body.innerHTML = `
      <xhhao-com-tab tabs="一,二,三" active="99">
        <xhhao-com-tab-panel>内容1</xhhao-com-tab-panel>
        <xhhao-com-tab-panel>内容2</xhhao-com-tab-panel>
        <xhhao-com-tab-panel>内容3</xhhao-com-tab-panel>
      </xhhao-com-tab>
    `

    cleanup = mountCustomElements(document.body)
    await Promise.resolve()

    const tabs = document.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    const panels = document.querySelectorAll<HTMLElement>('[role="tabpanel"]')

    expect(tabs[2].getAttribute('aria-selected')).toBe('true')
    expect(tabs[2].getAttribute('tabindex')).toBe('0')
    expect(tabs[0].getAttribute('tabindex')).toBe('-1')
    expect(panels[2].hidden).toBe(false)
    expect(panels[0].hidden).toBe(true)
    expect(tabs[2].getAttribute('aria-controls')).toBe(panels[2].id)
    expect(panels[2].getAttribute('aria-labelledby')).toBe(tabs[2].id)

    tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await Promise.resolve()
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(panels[0].hidden).toBe(false)

    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    await Promise.resolve()
    expect(tabs[2].getAttribute('aria-selected')).toBe('true')
  })

  it('adds screen-reader status to TaskList and progressbar ARIA attributes to Progress', () => {
    document.body.innerHTML = `
      <xhhao-com-task-list>
        <xhhao-com-task checked>已完成项</xhhao-com-task>
        <xhhao-com-task>未完成项</xhhao-com-task>
      </xhhao-com-task-list>
      <xhhao-com-progress label="上传进度" value="75" max="100"></xhhao-com-progress>
    `

    cleanup = mountCustomElements(document.body)

    const srLabels = Array.from(document.querySelectorAll('.xhhao-com-task-list .xhhao-com-sr-only')).map(
      (el) => el.textContent,
    )
    expect(srLabels).toEqual(['已完成：', '未完成：'])

    const bar = document.querySelector<HTMLElement>('[role="progressbar"]')!
    expect(bar).not.toBeNull()
    expect(bar.getAttribute('aria-valuenow')).toBe('75')
    expect(bar.getAttribute('aria-valuemin')).toBe('0')
    expect(bar.getAttribute('aria-valuemax')).toBe('100')
    expect(bar.getAttribute('aria-label')).toBe('上传进度')
  })
})
