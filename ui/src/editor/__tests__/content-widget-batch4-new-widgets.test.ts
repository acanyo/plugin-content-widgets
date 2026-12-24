// @vitest-environment jsdom

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { mountCustomElements } from '@xhhao/content-widgets'
import { contentWidgetDefinitions, getContentWidgetEditorFields } from '../content-widget-registry'

const NEW_TAGS = [
  'xhhao-com-file-tree',
  'xhhao-com-download-card',
  'xhhao-com-image-compare',
  'xhhao-com-repo-card',
  'xhhao-com-review-card',
  'xhhao-com-changelog',
  'xhhao-com-audio-card',
  'xhhao-com-video-card',
  'xhhao-com-api-card',
  'xhhao-com-countdown',
  'xhhao-com-qr-card',
] as const

describe('new 11 widgets batch (31 -> 42)', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('registers all 42 widgets consistently across editor, runtime, and lazy loader', () => {
    expect(contentWidgetDefinitions).toHaveLength(42)

    const registrySource = readFileSync(
      resolve(__dirname, '../../../../packages/content-widgets/src/loader/registry.ts'),
      'utf-8',
    )
    const loaderTags = new Set(
      Array.from(registrySource.matchAll(/"(xhhao-com-[a-z-]+)"\s*:/g), (m) => m[1]),
    )
    expect(loaderTags.size).toBe(42)

    const editorTags = new Set(contentWidgetDefinitions.map((w) => w.tagName))

    for (const tag of NEW_TAGS) {
      expect(editorTags.has(tag)).toBe(true)
      expect(loaderTags.has(tag)).toBe(true)
      expect(getContentWidgetEditorFields(tag).length).toBeGreaterThan(0)
    }
  })

  it('mounts FileTree with folding, status highlights, and comments', async () => {
    document.body.innerHTML = `
      <xhhao-com-file-tree title="工程目录" default-open="true">
src/
  + FileTree.svelte # 新增组件
  ! index.ts # 已更新
      </xhhao-com-file-tree>
    `
    const unmount = mountCustomElements(document.body)

    expect(document.querySelector('.xhhao-com-file-tree-title')?.textContent).toBe('工程目录')
    expect(document.querySelectorAll('.xhhao-com-file-tree-row')).toHaveLength(3)
    expect(document.querySelector('.xhhao-com-file-tree-row-added')?.textContent).toContain(
      'FileTree.svelte',
    )
    expect(document.querySelector('.xhhao-com-file-tree-row-modified')?.textContent).toContain(
      'index.ts',
    )

    const folderBtn = document.querySelector<HTMLButtonElement>('.xhhao-com-file-tree-folder')!
    folderBtn.click()
    await Promise.resolve()
    expect(document.querySelectorAll('.xhhao-com-file-tree-row')).toHaveLength(1)

    unmount()
  })

  it('mounts DownloadCard and blocks unsafe javascript: URLs', () => {
    document.body.innerHTML = `
      <xhhao-com-download-card title="测试包" version="v1.2.0" size="4MB" code="ab12">
        <xhhao-com-download-item label="安全下载" href="https://example.com/app.zip" primary></xhhao-com-download-item>
        <xhhao-com-download-item label="危险链接" href="javascript:alert(1)"></xhhao-com-download-item>
      </xhhao-com-download-card>
    `
    const unmount = mountCustomElements(document.body)

    const links = document.querySelectorAll<HTMLAnchorElement>('.xhhao-com-download-card-btn[href]')
    expect(links).toHaveLength(1)
    expect(links[0].getAttribute('href')).toBe('https://example.com/app.zip')
    expect(document.querySelector('.xhhao-com-download-card-btn.is-disabled')?.textContent).toContain(
      '危险链接',
    )
    expect(document.querySelector('.xhhao-com-download-card-code')?.textContent).toBe('ab12')

    unmount()
  })

  it('mounts ImageCompare with slider bounds', () => {
    document.body.innerHTML = `
      <xhhao-com-image-compare
        before="https://example.com/before.jpg"
        after="https://example.com/after.jpg"
        initial="65"
        before-label="旧版"
        after-label="新版"
      ></xhhao-com-image-compare>
    `
    const unmount = mountCustomElements(document.body)

    const slider = document.querySelector<HTMLInputElement>('.xhhao-com-image-compare-range')!
    expect(slider.value).toBe('65')

    unmount()
  })

  it('mounts RepoCard, ReviewCard, Changelog, and AudioCard cleanly', () => {
    document.body.innerHTML = `
      <xhhao-com-repo-card repo="https://gitee.com/xhhao/demo" language="TypeScript" stars="88" version="v2.0"></xhhao-com-repo-card>
      <xhhao-com-review-card title="体验评测" score="4.5" max-score="5" verdict="推荐">
        <xhhao-com-review-item type="pro">加载很快</xhhao-com-review-item>
        <xhhao-com-review-item type="con">配置偏多</xhhao-com-review-item>
      </xhhao-com-review-card>
      <xhhao-com-changelog version="v1.2.0" date="2026-12-24">
        <xhhao-com-changelog-item type="added">新增组件</xhhao-com-changelog-item>
        <xhhao-com-changelog-item type="fixed">修复问题</xhhao-com-changelog-item>
      </xhhao-com-changelog>
      <xhhao-com-audio-card title="播客" artist="作者" duration="05:00"></xhhao-com-audio-card>
    `
    const unmount = mountCustomElements(document.body)

    const repoCard = document.querySelector<HTMLAnchorElement>('.xhhao-com-repo-card')!
    expect(repoCard.getAttribute('href')).toBe('https://gitee.com/xhhao/demo')
    expect(repoCard.textContent).toContain('Gitee')
    expect(repoCard.textContent).toContain('v2.0')

    expect(document.querySelectorAll('.xhhao-com-review-card-col.is-pros li')).toHaveLength(1)
    expect(document.querySelectorAll('.xhhao-com-review-card-col.is-cons li')).toHaveLength(1)

    expect(document.querySelector('.xhhao-com-changelog-badge.is-added')?.textContent?.trim()).toBe('新增')
    expect(document.querySelector('.xhhao-com-changelog-badge.is-fixed')?.textContent?.trim()).toBe('修复')

    expect(document.querySelector('.xhhao-com-audio-card-hint')?.textContent).toContain('有效音频地址')

    unmount()
  })

  it('mounts VideoCard (YouTube & security), ApiCard, Countdown, and QrCard cleanly', () => {
    document.body.innerHTML = `
      <xhhao-com-video-card src="https://youtu.be/dQw4w9WgXcQ" title="演示视频"></xhhao-com-video-card>
      <xhhao-com-video-card src="javascript:alert(1)" title="非法视频"></xhhao-com-video-card>
      <xhhao-com-api-card method="post" path="/apis/v1/items" status="201">
        <xhhao-com-api-param name="title" in="body" type="string" required>标题</xhhao-com-api-param>
      </xhhao-com-api-card>
      <xhhao-com-countdown title="新年" target="2099-01-01 00:00" mode="countdown"></xhhao-com-countdown>
      <xhhao-com-qr-card title="联系我">
        <xhhao-com-qr-item label="微信" tip="扫一扫" badge="推荐"></xhhao-com-qr-item>
      </xhhao-com-qr-card>
    `
    const unmount = mountCustomElements(document.body)

    const iframes = document.querySelectorAll<HTMLIFrameElement>('.xhhao-com-video-card-frame')
    expect(iframes).toHaveLength(1)
    expect(iframes[0].getAttribute('src')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
    expect(document.querySelectorAll('.xhhao-com-video-card-empty')).toHaveLength(1)

    expect(document.querySelector('.xhhao-com-api-card-method.is-post')?.textContent).toBe('POST')
    expect(document.querySelector('.xhhao-com-api-card-required')?.textContent).toBe('*')

    expect(document.querySelectorAll('.xhhao-com-countdown-cell')).toHaveLength(4)
    expect(document.querySelector('.xhhao-com-qr-card-frame')).not.toBeNull()
    expect(document.querySelector('.xhhao-com-qr-card-badge')?.textContent).toBe('推荐')

    unmount()
  })
})
