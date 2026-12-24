// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountCustomElements } from '@xhhao/content-widgets'
import { applyContentWidgetFieldValue } from '../content-widget-field-handlers'
import { getContentWidgetFieldValue } from '../content-widget-field-values'
import { getContentWidgetEditorFields } from '../content-widget-registry'
import { parseSameSiteMetadataHtml, readLinkMetadata } from '../link-metadata'

let cleanup: (() => void) | undefined

afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('ReadingTime word counting and article auto-detection', () => {
  it('auto-measures surrounding article CJK + English words and ignores HTML tags', () => {
    const englishWords = Array.from({ length: 200 }, () => 'word').join(' ')
    document.body.innerHTML = `
      <article>
        <xhhao-com-reading-time></xhhao-com-reading-time>
        <p><strong>你好世界</strong> ${englishWords}</p>
        <script>const ignored = "should not be counted";</script>
      </article>
    `

    cleanup = mountCustomElements(document.body)

    const widget = document.querySelector('.xhhao-com-reading-time')!
    // 4 CJK chars + 200 English words = 204 words, ceil(4/400 + 200/200) = 2 minutes
    expect(widget.querySelector('em')?.textContent).toBe('204 字')
    expect(widget.querySelector('strong')?.textContent).toBe('2 分钟')
  })

  it('counts plain text rather than HTML tags when inline content is provided', () => {
    document.body.innerHTML = `<xhhao-com-reading-time><span><strong>你好</strong></span></xhhao-com-reading-time>`

    cleanup = mountCustomElements(document.body)

    expect(document.querySelector('.xhhao-com-reading-time em')?.textContent).toBe('2 字')
  })
})

describe('Copy fallback and CommandGroup per-line copy', () => {
  it('falls back to execCommand when clipboard API fails and reports error if both fail', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    })
    const execSpy = vi.fn().mockReturnValue(true)
    document.execCommand = execSpy

    document.body.innerHTML = `<xhhao-com-copy prompt="$">pnpm build</xhhao-com-copy>`
    cleanup = mountCustomElements(document.body)

    const btn = document.querySelector<HTMLButtonElement>('.xhhao-com-copy-btn')!
    btn.click()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(execSpy).toHaveBeenCalledWith('copy')
    expect(document.querySelector('.xhhao-com-copy-status')?.textContent).toBe('已复制')

    execSpy.mockReturnValue(false)
    btn.click()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(document.querySelector('.xhhao-com-copy-status')?.textContent).toBe('复制失败')
  })

  it('supports copying individual command lines as well as the whole CommandGroup', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    document.body.innerHTML = `
      <xhhao-com-command-group title="部署">
        <xhhao-com-command prompt="$">pnpm install</xhhao-com-command>
        <xhhao-com-command prompt="$">pnpm build</xhhao-com-command>
      </xhhao-com-command-group>
    `
    cleanup = mountCustomElements(document.body)

    const lineButtons = document.querySelectorAll<HTMLButtonElement>('.xhhao-com-command-line-copy')
    expect(lineButtons).toHaveLength(2)

    lineButtons[1].click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith('pnpm build')

    document.querySelector<HTMLButtonElement>('.xhhao-com-command-group-copy-all')!.click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith('pnpm install\npnpm build')
  })
})

describe('broken image fallbacks and LinkCard preset href', () => {
  it('falls back gracefully on image error in Chat, Pic and LinkCard and uses preset href when omitted', async () => {
    document.body.innerHTML = `
      <xhhao-com-chat>
        <xhhao-com-chat-item name="Alice" avatar="https://example.com/broken.png">hi</xhhao-com-chat-item>
      </xhhao-com-chat>
      <xhhao-com-pic src="https://example.com/broken.png" caption="示例"></xhhao-com-pic>
      <xhhao-com-link-card
        preset="github"
        icon="https://example.com/broken-icon.png"
        image="https://example.com/broken-cover.png"
        show-image
      ></xhhao-com-link-card>
    `

    cleanup = mountCustomElements(document.body)

    const chatImg = document.querySelector<HTMLImageElement>('.xhhao-com-chat-avatar img')!
    chatImg.dispatchEvent(new Event('error'))
    await Promise.resolve()
    expect(document.querySelector('.xhhao-com-chat-avatar img')).toBeNull()
    expect(document.querySelector('.xhhao-com-chat-avatar span')?.textContent).toBe('A')

    const picImg = document.querySelector<HTMLImageElement>('.xhhao-com-pic img')!
    picImg.dispatchEvent(new Event('error'))
    await Promise.resolve()
    expect(document.querySelector('.xhhao-com-pic img')).toBeNull()
    expect(document.querySelector('.xhhao-com-pic-error')?.textContent).toContain('图片加载失败')

    const linkCard = document.querySelector<HTMLAnchorElement>('.xhhao-com-link-card')!
    expect(linkCard.getAttribute('href')).toBe('https://github.com/')

    const iconImg = linkCard.querySelector<HTMLImageElement>('.xhhao-com-link-card-icon img')!
    iconImg.dispatchEvent(new Event('error'))
    const mediaImg = linkCard.querySelector<HTMLImageElement>('.xhhao-com-link-card-media img')!
    mediaImg.dispatchEvent(new Event('error'))
    await Promise.resolve()

    expect(linkCard.querySelector('.xhhao-com-link-card-icon svg')).not.toBeNull()
    expect(linkCard.querySelector('.xhhao-com-link-card-media')).toBeNull()
  })
})

describe('editor attachment and color field upgrades', () => {
  it('enables image attachment picker on Pic and Chat avatar and color picker on Badge/Status/Progress', () => {
    const picSrc = getContentWidgetEditorFields('xhhao-com-pic').find((f) => f.name === 'src')
    expect(picSrc?.type).toBe('attachment')
    expect(picSrc?.accepts).toEqual(['image/*'])

    const chatMessages = getContentWidgetEditorFields('xhhao-com-chat').find(
      (f) => f.name === 'messages',
    )
    const chatAvatar = chatMessages?.itemFields?.find((f) => f.name === 'avatar')
    expect(chatAvatar?.type).toBe('attachment')
    expect(chatAvatar?.accepts).toEqual(['image/*'])

    for (const tagName of ['xhhao-com-badge', 'xhhao-com-status', 'xhhao-com-progress']) {
      const colorField = getContentWidgetEditorFields(tagName).find((f) => f.name === 'color')
      expect(colorField?.type).toBe('color')
    }
  })

  it('supports defaultChecked checkboxes and clears stale Copy/Status attribute overrides', () => {
    const gradientField = getContentWidgetEditorFields('xhhao-com-alert').find(
      (f) => f.name === 'gradient',
    )!
    const baseAlert = { tagName: 'xhhao-com-alert', attributes: {}, innerHTML: 'hi' }
    expect(getContentWidgetFieldValue(baseAlert, gradientField)).toBe(true)

    const disabledGradient = applyContentWidgetFieldValue(baseAlert, gradientField, false)
    expect(disabledGradient.attributes.gradient).toBe('false')
    expect(getContentWidgetFieldValue(disabledGradient, gradientField)).toBe(false)

    const reenabledGradient = applyContentWidgetFieldValue(disabledGradient, gradientField, true)
    expect(reenabledGradient.attributes.gradient).toBeUndefined()

    const copyContentField = getContentWidgetEditorFields('xhhao-com-copy').find(
      (f) => f.name === 'innerHTML',
    )!
    const updatedCopy = applyContentWidgetFieldValue(
      { tagName: 'xhhao-com-copy', attributes: { code: 'old' }, innerHTML: '' },
      copyContentField,
      'new cmd',
    )
    expect(updatedCopy.attributes.code).toBeUndefined()
    expect(updatedCopy.innerHTML).toBe('new cmd')

    const statusContentField = getContentWidgetEditorFields('xhhao-com-status').find(
      (f) => f.name === 'innerHTML',
    )!
    const updatedStatus = applyContentWidgetFieldValue(
      { tagName: 'xhhao-com-status', attributes: { value: '旧值' }, innerHTML: '' },
      statusContentField,
      '正常',
    )
    expect(updatedStatus.attributes.value).toBeUndefined()
    expect(updatedStatus.innerHTML).toBe('正常')
  })
})

describe('final sweep widget refinements', () => {
  it('supports Tab panel title attribute with commas, Bilibili full URL + danmaku, Admonition/LinkCard icon hiding, Key text fallback, EmojiClock title, Folding/Stepper/Pic/Pdf polish', async () => {
    document.body.innerHTML = `
      <xhhao-com-tab tabs="旧1,旧2">
        <xhhao-com-tab-panel title="安装, 配置">内容A</xhhao-com-tab-panel>
        <xhhao-com-tab-panel>内容B</xhhao-com-tab-panel>
      </xhhao-com-tab>
      <xhhao-com-bilibili bvid="https://www.bilibili.com/video/BV1xx411c7mD?p=3" danmaku></xhhao-com-bilibili>
      <xhhao-com-admonition title="自动显示标题" icon-name="none">正文</xhhao-com-admonition>
      <xhhao-com-link-card preset="github" icon-name="none" href="https://github.com"></xhhao-com-link-card>
      <xhhao-com-key>Esc</xhhao-com-key>
      <xhhao-com-emoji-clock></xhhao-com-emoji-clock>
      <xhhao-com-folding>隐藏细节</xhhao-com-folding>
      <xhhao-com-stepper><xhhao-com-step>无标题步骤</xhhao-com-step></xhhao-com-stepper>
      <xhhao-com-pic src="" caption="空图片"></xhhao-com-pic>
      <xhhao-com-pdf src="https://example.com/doc.pdf"></xhhao-com-pdf>
    `

    cleanup = mountCustomElements(document.body)
    await Promise.resolve()

    const tabButtons = document.querySelectorAll('.xhhao-com-tab-button')
    expect(tabButtons[0].textContent?.trim()).toBe('安装, 配置')
    expect(tabButtons[1].textContent?.trim()).toBe('旧2')

    const biliIframe = document.querySelector<HTMLIFrameElement>('.xhhao-com-bilibili iframe')!
    expect(biliIframe.src).toContain('bvid=BV1xx411c7mD')
    expect(biliIframe.src).toContain('page=3')
    expect(biliIframe.src).toContain('danmaku=1')

    expect(document.querySelector('.xhhao-com-admonition-title')?.textContent).toContain('自动显示标题')
    expect(document.querySelector('.xhhao-com-admonition-icon')).toBeNull()
    expect(document.querySelector('.xhhao-com-link-card-icon')).toBeNull()

    expect(document.querySelector('.xhhao-com-key')?.textContent).toBe('Esc')
    expect(document.querySelector('.xhhao-com-emoji-clock')?.getAttribute('title')).toMatch(
      /^当前时间 \d{2}:\d{2}$/,
    )
    expect(document.querySelector('.xhhao-com-folding summary')?.textContent).toBe('点击展开')
    expect(document.querySelector('.xhhao-com-stepper-title')).toBeNull()
    expect(document.querySelector('.xhhao-com-pic-empty')).not.toBeNull()

    const pdfActions = document.querySelectorAll('.xhhao-com-pdf__actions a')
    expect(pdfActions).toHaveLength(2)
  })

  it('renders LinkCard regular, compact, vertical and inline popover layouts cleanly', () => {
    document.body.innerHTML = `
      <xhhao-com-link-card layout="regular" preset="github" href="https://github.com/acanyo/plugin-content-widgets" title="常规"></xhhao-com-link-card>
      <xhhao-com-link-card layout="compact" preset="docs" href="/archives/demo" title="紧凑"></xhhao-com-link-card>
      <xhhao-com-link-card layout="vertical" preset="bilibili" href="https://www.bilibili.com" title="竖版" image="https://example.com/cover.png" show-image></xhhao-com-link-card>
      <p>正文 <xhhao-com-link-card layout="popover" preset="github" href="https://github.com" title="浮卡触发"></xhhao-com-link-card> 结尾</p>
    `

    cleanup = mountCustomElements(document.body)

    expect(document.querySelector('.xhhao-com-link-card-layout-regular')).not.toBeNull()
    expect(document.querySelector('.xhhao-com-link-card-layout-compact')).not.toBeNull()
    expect(document.querySelector('.xhhao-com-link-card-layout-vertical .xhhao-com-link-card-media img')).not.toBeNull()

    const popoverWrap = document.querySelector('p > span.xhhao-com-widget > .xhhao-com-link-popover')
    expect(popoverWrap).not.toBeNull()
    expect(popoverWrap?.querySelector('.xhhao-com-link-popover-trigger-text')?.textContent).toBe('浮卡触发')
    expect(popoverWrap?.querySelector('.xhhao-com-link-popover-panel .xhhao-com-link-card-layout-vertical')).not.toBeNull()

    const layoutField = getContentWidgetEditorFields('xhhao-com-link-card').find((f) => f.name === 'layout')
    expect(layoutField?.options?.map((opt) => opt.value)).toEqual([
      'regular',
      'compact',
      'vertical',
      'popover',
    ])
  })

  it('parses and fetches same-site relative links without hitting external SSRF endpoint', async () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <title>旧标题</title>
          <meta property="og:site_name" content="我的博客" />
          <meta property="og:title" content="Halo 文章组件发布" />
          <meta property="og:description" content="一篇站内文章摘要" />
          <meta property="og:image" content="/upload/cover.png" />
          <link rel="icon" href="/upload/favicon.ico" />
        </head>
        <body><article><h1>Halo 文章组件发布</h1></article></body>
      </html>
    `

    const parsed = parseSameSiteMetadataHtml(
      html,
      'https://blog.example.com/archives/hello-halo',
      '/archives/hello-halo',
    )
    expect(parsed).toEqual({
      url: '/archives/hello-halo',
      host: 'blog.example.com',
      platform: 'website',
      siteName: '我的博客',
      title: 'Halo 文章组件发布',
      description: '一篇站内文章摘要',
      iconUrl: '/upload/favicon.ico',
      imageUrl: '/upload/cover.png',
      source: 'page',
    })

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(html, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      }),
    )

    const fetched = await readLinkMetadata('/archives/hello-halo')
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/archives/hello-halo'),
      expect.objectContaining({ credentials: 'same-origin' }),
    )
    expect(fetchSpy.mock.calls[0][0]).not.toContain('link-metadata')
    expect(fetched.url).toBe('/archives/hello-halo')
    expect(fetched.title).toBe('Halo 文章组件发布')
    expect(fetched.imageUrl).toBe('/upload/cover.png')
  })
})
