// @vitest-environment jsdom

import { readdirSync, readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountCustomElements } from '@xhhao/content-widgets'

let cleanup: (() => void) | undefined

afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('nested widget live mounting and lifecycle', () => {
  it('keeps nested Copy interactive inside Tab and Folding without destroying event listeners', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    document.body.innerHTML = `
      <xhhao-com-tab tabs="安装,构建" active="1">
        <xhhao-com-tab-panel>
          <xhhao-com-copy prompt="$">pnpm install</xhhao-com-copy>
        </xhhao-com-tab-panel>
        <xhhao-com-tab-panel>
          <xhhao-com-folding title="构建命令" open>
            <xhhao-com-copy prompt="$">pnpm build</xhhao-com-copy>
          </xhhao-com-folding>
        </xhhao-com-tab-panel>
      </xhhao-com-tab>
    `

    cleanup = mountCustomElements(document.body)

    const copyButtons = document.querySelectorAll<HTMLButtonElement>('.xhhao-com-copy-btn')
    expect(copyButtons).toHaveLength(2)

    copyButtons[0].click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith('pnpm install')

    copyButtons[1].click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith('pnpm build')
  })

  it('preserves and mounts nested interactive widgets inside Admonition', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    document.body.innerHTML = `
      <xhhao-com-admonition type="tip" show-title>
        <xhhao-com-copy prompt="$">echo hello</xhhao-com-copy>
      </xhhao-com-admonition>
    `

    cleanup = mountCustomElements(document.body)

    const copyBtn = document.querySelector<HTMLButtonElement>('.xhhao-com-admonition .xhhao-com-copy-btn')
    expect(copyBtn).not.toBeNull()
    expect(copyBtn?.querySelector('svg')).not.toBeNull()

    copyBtn!.click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith('echo hello')
  })

  it('keeps nested same-type Tab panels isolated and independently switchable', async () => {
    document.body.innerHTML = `
      <xhhao-com-tab tabs="外1,外2" active="1">
        <xhhao-com-tab-panel>
          <xhhao-com-tab tabs="内A,内B" active="2">
            <xhhao-com-tab-panel>内部A</xhhao-com-tab-panel>
            <xhhao-com-tab-panel>内部B</xhhao-com-tab-panel>
          </xhhao-com-tab>
        </xhhao-com-tab-panel>
        <xhhao-com-tab-panel>外部2</xhhao-com-tab-panel>
      </xhhao-com-tab>
    `

    cleanup = mountCustomElements(document.body)
    await Promise.resolve()

    const wrappers = document.querySelectorAll('.xhhao-com-tab-wrapper')
    expect(wrappers).toHaveLength(2)

    const outerTabs = wrappers[0].querySelector(':scope > .xhhao-com-tabs')!.querySelectorAll('[role="tab"]')
    const outerPanels = wrappers[0]
      .querySelector(':scope > .xhhao-com-tab-content')!
      .querySelectorAll(':scope > [role="tabpanel"]')
    expect(outerTabs).toHaveLength(2)
    expect(outerPanels).toHaveLength(2)

    const innerTabs = wrappers[1].querySelector(':scope > .xhhao-com-tabs')!.querySelectorAll('[role="tab"]')
    const innerPanels = wrappers[1]
      .querySelector(':scope > .xhhao-com-tab-content')!
      .querySelectorAll(':scope > [role="tabpanel"]')
    expect(innerTabs).toHaveLength(2)
    expect(innerPanels).toHaveLength(2)
    expect(innerTabs[1].getAttribute('aria-selected')).toBe('true')
    expect((innerPanels[1] as HTMLElement).hidden).toBe(false)
  })

  it('unmounts nested EmojiClock intervals when parent cleanup runs', async () => {
    const setSpy = vi.spyOn(window, 'setInterval')
    const clearSpy = vi.spyOn(window, 'clearInterval')

    document.body.innerHTML = `
      <xhhao-com-folding title="时钟" open>
        <xhhao-com-emoji-clock></xhhao-com-emoji-clock>
      </xhhao-com-folding>
    `

    const dispose = mountCustomElements(document.body)
    await Promise.resolve()
    expect(setSpy).toHaveBeenCalled()

    dispose()
    expect(clearSpy).toHaveBeenCalled()
  })
})

describe('browser bundle chunk consolidation and lazy DOMPurify', () => {
  it('consolidates shared runtime/sanitizer/markdown chunks and avoids eager sanitizer imports in icon widgets', () => {
    const chunksDir = '../src/main/resources/static/chunks'
    const files = readdirSync(chunksDir)

    const runtimeChunk = files.find((file) => /^runtime-.*\.js$/.test(file))
    const sanitizerChunk = files.find((file) => /^sanitizer-.*\.js$/.test(file))
    const markdownChunk = files.find((file) => /^markdown-.*\.js$/.test(file))

    expect(runtimeChunk).toBeDefined()
    expect(sanitizerChunk).toBeDefined()
    expect(markdownChunk).toBeDefined()

    const jsChunks = files.filter((file) => file.endsWith('.js'))
    // 42 widget chunks + ~7 consolidated shared chunks (runtime/sanitizer/markdown/icons/clipboard)
    expect(jsChunks.length).toBeLessThanOrEqual(52)

    for (const prefix of ['alert-', 'button-', 'quote-', 'action-button-', 'link-card-']) {
      const chunkFile = files.find((file) => file.startsWith(prefix) && file.endsWith('.js'))
      expect(chunkFile).toBeDefined()
      const content = readFileSync(`${chunksDir}/${chunkFile}`, 'utf8')
      expect(content).not.toContain(`import"./${sanitizerChunk}"`)
      expect(content).not.toContain(`from"./${sanitizerChunk}"`)
    }
  })
})
