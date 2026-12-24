// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountCustomElements } from '@xhhao/content-widgets'
import {
  getContentWidgetFieldValue,
  setContentWidgetFieldValue,
} from '../content-widget-field-values'
import { createSanitizedPreviewFragment, createWidgetHTML, elementToNodeAttrs } from '../content-widget-html'
import { getContentWidgetEditorFields } from '../content-widget-registry'
import { applyLinkMetadata } from '../link-metadata'

let cleanup: (() => void) | undefined

afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('parseProps and widget attribute handling', () => {
  it('does not crash or render literal "true" on empty string attributes', () => {
    document.body.innerHTML = `
      <xhhao-com-alert title="" icon="">正文</xhhao-com-alert>
      <xhhao-com-button href="https://example.com" icon="">按钮</xhhao-com-button>
      <xhhao-com-quote icon="">引用</xhhao-com-quote>
      <xhhao-com-link-card label="" title="" description="" icon="" image="" href="https://example.com"></xhhao-com-link-card>
      <xhhao-com-pic src="https://example.com/a.png" caption="" alt=""></xhhao-com-pic>
    `

    cleanup = mountCustomElements(document.body)

    expect(document.querySelector('.xhhao-com-alert-title')?.textContent).toContain('提醒')
    expect(document.querySelector('.xhhao-com-alert-title')?.textContent).not.toContain('true')
    expect(document.querySelector('.xhhao-com-button-icon')).toBeNull()
    expect(document.querySelector('.xhhao-com-quote-icon svg')).not.toBeNull()
    expect(document.querySelector('.xhhao-com-link-card-title')?.textContent).not.toBe('true')
    expect(document.querySelector('.xhhao-com-pic figcaption')).toBeNull()
  })

  it('preserves numeric strings like "0" and "2.0" and normalizes unitless sizes to px', () => {
    document.body.innerHTML = `
      <xhhao-com-key code="0"></xhhao-com-key>
      <xhhao-com-compare left="0" right="2.0"></xhhao-com-compare>
      <xhhao-com-chat>
        <xhhao-com-chat-item name="Bot" badge="2.0">hi</xhhao-com-chat-item>
      </xhhao-com-chat>
      <xhhao-com-pic src="https://example.com/a.png" width="320" height="180"></xhhao-com-pic>
      <xhhao-com-pdf src="https://example.com/doc.pdf" height="600"></xhhao-com-pdf>
      <xhhao-com-bilibili bvid="BV1xx411c7mD" width="640"></xhhao-com-bilibili>
    `

    cleanup = mountCustomElements(document.body)

    expect(document.querySelector('.xhhao-com-key')?.textContent).toBe('0')
    expect(document.querySelector('.xhhao-com-compare-before .xhhao-com-compare-body')?.textContent).toBe('0')
    expect(document.querySelector('.xhhao-com-compare-after .xhhao-com-compare-body')?.textContent).toBe('2.0')
    expect(document.querySelector('.xhhao-com-chat-badge')?.textContent).toBe('2.0')

    const img = document.querySelector<HTMLImageElement>('.xhhao-com-pic img')!
    expect(img.style.width).toBe('320px')
    expect(img.style.height).toBe('180px')

    const pdfBody = document.querySelector<HTMLElement>('.xhhao-com-pdf__body')!
    expect(pdfBody.style.height).toBe('600px')

    const bilibiliBody = document.querySelector<HTMLElement>('.xhhao-com-bilibili__body')!
    expect(bilibiliBody.style.width).toBe('640px')
  })

  it('respects explicit "false" boolean attributes and Copy/CommandGroup prompt hiding', () => {
    document.body.innerHTML = `
      <xhhao-com-task-list>
        <xhhao-com-task checked="false">未完成</xhhao-com-task>
        <xhhao-com-task checked>已完成</xhhao-com-task>
      </xhhao-com-task-list>
      <xhhao-com-chat>
        <xhhao-com-chat-item name="Alice" self="false" system="false">你好</xhhao-com-chat-item>
      </xhhao-com-chat>
      <xhhao-com-copy prompt="false">pnpm install</xhhao-com-copy>
      <xhhao-com-command-group>
        <xhhao-com-command prompt="">echo ok</xhhao-com-command>
      </xhhao-com-command-group>
      <xhhao-com-alert gradient="false">无渐变</xhhao-com-alert>
      <xhhao-com-progress value="50" show-percent="false"></xhhao-com-progress>
    `

    cleanup = mountCustomElements(document.body)

    const tasks = document.querySelectorAll('.xhhao-com-task-list li')
    expect(tasks[0].classList.contains('xhhao-com-task-checked')).toBe(false)
    expect(tasks[1].classList.contains('xhhao-com-task-checked')).toBe(true)

    const chatRow = document.querySelector('.xhhao-com-chat-row')!
    expect(chatRow.classList.contains('xhhao-com-chat-row-self')).toBe(false)
    expect(chatRow.classList.contains('xhhao-com-chat-row-system')).toBe(false)

    expect(document.querySelector('.xhhao-com-copy-prompt')).toBeNull()
    expect(document.querySelector('.xhhao-com-command-line > span')).toBeNull()
    expect(document.querySelector('.xhhao-com-alert-no-gradient')).not.toBeNull()
    expect(document.querySelector('.xhhao-com-progress-text')).toBeNull()
  })
})

describe('widget security and validation', () => {
  it('sanitizes custom SVG icons and blocks unsafe URLs across Alert, Button, Quote, Pdf and Compare', () => {
    const svgPayload =
      '<svg viewBox="0 0 24 24" onload="alert(1)"><script>alert(1)</script><path d="M2 2h20v20H2z"/></svg>'

    const container = document.createElement('div')
    container.innerHTML = `
      <xhhao-com-alert>提示</xhhao-com-alert>
      <xhhao-com-button href="javascript:alert(1)">恶意按钮</xhhao-com-button>
      <xhhao-com-quote>引用</xhhao-com-quote>
      <xhhao-com-pdf src="javascript:alert(1)" title="恶意 PDF"></xhhao-com-pdf>
      <xhhao-com-pdf src="" title="空 PDF"></xhhao-com-pdf>
      <xhhao-com-pdf src="https://example.com/a.pdf" title="正常 PDF"></xhhao-com-pdf>
      <xhhao-com-compare></xhhao-com-compare>
      <xhhao-com-action-button href="//evil.example/phish">协议相对链接</xhhao-com-action-button>
      <xhhao-com-chat>
        <xhhao-com-chat-item name="Alice" avatar="javascript:alert(1)">hello</xhhao-com-chat-item>
      </xhhao-com-chat>
    `
    container.querySelector('xhhao-com-alert')!.setAttribute('icon', svgPayload)
    container.querySelector('xhhao-com-button')!.setAttribute('icon', svgPayload)
    container.querySelector('xhhao-com-quote')!.setAttribute('icon', svgPayload)
    container
      .querySelector('xhhao-com-compare')!
      .setAttribute('left', '<strong>安全</strong><img src="x" onerror="alert(1)"><script>alert(1)</script>')
    container
      .querySelector('xhhao-com-compare')!
      .setAttribute('right', '<iframe src="https://evil.example"></iframe>正常文本')

    document.body.replaceChildren(container)
    cleanup = mountCustomElements(document.body)

    for (const selector of [
      '.xhhao-com-alert-title-icon',
      '.xhhao-com-button-icon',
      '.xhhao-com-quote-icon',
    ]) {
      const iconHost = document.querySelector(selector)!
      expect(iconHost.querySelector('script')).toBeNull()
      expect(iconHost.querySelector('svg')?.hasAttribute('onload')).toBe(false)
      expect(iconHost.querySelector('path')).not.toBeNull()
    }

    // Button with javascript: href degrades to non-link span
    expect(document.querySelector('a.xhhao-com-button')).toBeNull()
    expect(document.querySelector('span.xhhao-com-button')).not.toBeNull()

    // Pdf blocks javascript: and empty src, and adds rel="noopener noreferrer" + loading="lazy" on valid src
    const pdfs = document.querySelectorAll('.xhhao-com-pdf')
    expect(pdfs[0].querySelector('iframe')).toBeNull()
    expect(pdfs[0].querySelector('.xhhao-com-pdf__empty')).not.toBeNull()
    expect(pdfs[1].querySelector('iframe')).toBeNull()
    expect(pdfs[1].querySelector('.xhhao-com-pdf__empty')).not.toBeNull()
    expect(pdfs[2].querySelector('iframe')?.getAttribute('loading')).toBe('lazy')
    expect(pdfs[2].querySelector('.xhhao-com-pdf__download')?.getAttribute('rel')).toBe('noopener noreferrer')
    expect(pdfs[2].querySelector('.xhhao-com-pdf__fallback')?.getAttribute('rel')).toBe('noopener noreferrer')

    // Compare sanitizes attribute HTML
    const compareBefore = document.querySelector('.xhhao-com-compare-before .xhhao-com-compare-body')!
    expect(compareBefore.querySelector('strong')?.textContent).toBe('安全')
    expect(compareBefore.querySelector('script')).toBeNull()
    expect(compareBefore.querySelector('img')?.hasAttribute('onerror')).toBe(false)
    const compareAfter = document.querySelector('.xhhao-com-compare-after .xhhao-com-compare-body')!
    expect(compareAfter.querySelector('iframe')).toBeNull()
    expect(compareAfter.textContent).toContain('正常文本')

    // Protocol-relative href is blocked
    expect(document.querySelector('.xhhao-com-action-button')?.getAttribute('href')).toBe('#')

    // Unsafe chat avatar falls back to initial
    expect(document.querySelector('.xhhao-com-chat-avatar img')).toBeNull()
    expect(document.querySelector('.xhhao-com-chat-avatar span')?.textContent).toBe('A')
  })

  it('clears EmojiClock interval when mountCustomElements cleanup is invoked', async () => {
    const setSpy = vi.spyOn(window, 'setInterval')
    const clearSpy = vi.spyOn(window, 'clearInterval')
    document.body.innerHTML = '<xhhao-com-emoji-clock></xhhao-com-emoji-clock>'

    const dispose = mountCustomElements(document.body)
    await Promise.resolve()
    expect(setSpy).toHaveBeenCalled()

    dispose()
    expect(clearSpy).toHaveBeenCalled()
  })
})

describe('editor field values, escaping, sanitization and metadata', () => {
  it('preserves trailing spaces and newlines while typing in attribute fields', () => {
    const titleField = getContentWidgetEditorFields('xhhao-com-alert').find(
      (field) => field.name === 'title',
    )!
    const next = setContentWidgetFieldValue(
      { tagName: 'xhhao-com-alert', attributes: {}, innerHTML: '' },
      titleField,
      'Hello ',
    )

    expect(next.attributes.title).toBe('Hello ')
  })

  it('round-trips shell commands containing <, >, & in Copy and CommandGroup without HTML corruption', () => {
    const command = 'docker run <image> && echo "a > b"'

    const copyField = getContentWidgetEditorFields('xhhao-com-copy').find(
      (field) => field.name === 'innerHTML',
    )!
    const copyWidget = setContentWidgetFieldValue(
      { tagName: 'xhhao-com-copy', attributes: { prompt: '$' }, innerHTML: '' },
      copyField,
      command,
    )
    const copyDoc = new DOMParser().parseFromString(createWidgetHTML(copyWidget), 'text/html')
    const reopenedCopy = elementToNodeAttrs(copyDoc.body.firstElementChild as HTMLElement)
    expect(getContentWidgetFieldValue(reopenedCopy, copyField)).toBe(command)

    const groupField = getContentWidgetEditorFields('xhhao-com-command-group').find(
      (field) => field.name === 'commands',
    )!
    const groupWidget = setContentWidgetFieldValue(
      { tagName: 'xhhao-com-command-group', attributes: {}, innerHTML: '' },
      groupField,
      [{ attributes: { prompt: '$' }, content: command }],
    )
    const groupDoc = new DOMParser().parseFromString(createWidgetHTML(groupWidget), 'text/html')
    const reopenedGroup = elementToNodeAttrs(groupDoc.body.firstElementChild as HTMLElement)
    expect(getContentWidgetFieldValue(reopenedGroup, groupField)).toEqual([
      { attributes: { prompt: '$' }, content: command },
    ])
  })

  it('sanitizes editor preview fragments while keeping custom widget tags intact', () => {
    const fragment = createSanitizedPreviewFragment({
      tagName: 'xhhao-com-alert',
      attributes: { title: '测试' },
      innerHTML: '<p onclick="alert(1)">正文</p><script>alert(1)</script><a href="javascript:alert(1)">link</a>',
    })
    const host = document.createElement('div')
    host.append(fragment)

    const widgetEl = host.querySelector('xhhao-com-alert')!
    expect(widgetEl).not.toBeNull()
    expect(widgetEl.querySelector('script')).toBeNull()
    expect(widgetEl.querySelector('p')?.hasAttribute('onclick')).toBe(false)
    expect(widgetEl.querySelector('a')?.hasAttribute('href')).toBe(false)
  })

  it('does not silently re-enable auto-metadata on manual metadata fetch', () => {
    const attributes = applyLinkMetadata(
      { href: 'https://example.com', 'accent-color': '#123456' },
      {
        url: 'https://github.com/acanyo/plugin-content-widgets',
        host: 'github.com',
        platform: 'github',
        siteName: 'GitHub',
        title: 'Repo',
        description: 'Desc',
        iconUrl: '',
        imageUrl: '',
        source: 'page',
      },
      'https://example.com',
    )

    expect(attributes['auto-metadata']).toBeUndefined()
    expect(attributes['accent-color']).toBe('#123456')
  })

  it('includes default option in badge and status type selectors', () => {
    for (const tagName of ['xhhao-com-badge', 'xhhao-com-status']) {
      const typeField = getContentWidgetEditorFields(tagName).find((field) => field.name === 'type')
      expect(typeField?.options?.map((option) => option.value)).toEqual([
        'default',
        'info',
        'success',
        'warning',
        'error',
      ])
    }
  })
})
