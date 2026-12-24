export interface LinkMetadata {
  url: string
  host: string
  platform: string
  siteName: string
  title: string
  description: string
  iconUrl: string
  imageUrl: string
  source: 'api' | 'page' | 'fallback'
}

const metadataPresetMap: Record<string, string> = {
  github: 'github',
  bilibili: 'bilibili',
  behance: 'behance',
  xiaohongshu: 'xiaohongshu',
  xinpianchang: 'xinpianchang',
  dribbble: 'dribbble',
  artstation: 'artstation',
  pinterest: 'pinterest',
}

const metadataIconMap: Record<string, string> = {
  github: 'code',
  bilibili: 'video',
  behance: 'image',
  xiaohongshu: 'image',
  xinpianchang: 'video',
  dribbble: 'image',
  artstation: 'image',
  pinterest: 'image',
}

function setMetadataAttribute(attributes: Record<string, string>, name: string, value: string | undefined) {
  const normalized = value?.trim() || ''
  if (normalized) attributes[name] = normalized
}

export function applyLinkMetadata(
  attributes: Record<string, string>,
  metadata: LinkMetadata,
  fallbackHref: string,
  autoField = 'auto-metadata',
) {
  const followsAutomaticPreset = attributes[autoField] === '' || attributes[autoField] === 'true'
  const next = followsAutomaticPreset
    ? clearAutomaticPresetAttributes(attributes)
    : { ...attributes }
  const platform = metadata.platform.toLowerCase()

  setMetadataAttribute(next, 'preset', metadataPresetMap[platform] || 'website')
  setMetadataAttribute(next, 'label', metadata.siteName)
  setMetadataAttribute(next, 'title', metadata.title)
  setMetadataAttribute(next, 'description', metadata.description)
  setMetadataAttribute(next, 'href', metadata.url || fallbackHref)
  setMetadataAttribute(next, 'icon-name', metadataIconMap[platform])

  if (metadata.iconUrl?.trim()) {
    setMetadataAttribute(next, 'icon', metadata.iconUrl)
  } else {
    delete next.icon
  }

  if (metadata.imageUrl?.trim()) {
    setMetadataAttribute(next, 'image', metadata.imageUrl)
    setMetadataAttribute(next, 'show-image', 'true')
  } else {
    delete next.image
    delete next['show-image']
  }

  if (followsAutomaticPreset) {
    setMetadataAttribute(next, autoField, 'true')
  }
  return next
}

function clearAutomaticPresetAttributes(attributes: Record<string, string>) {
  const next = { ...attributes }

  for (const name of [
    'label',
    'title',
    'description',
    'accent-color',
    'background-color',
    'text-color',
    'icon-name',
    'icon',
    'image',
    'show-image',
  ]) {
    delete next[name]
  }

  return next
}

const LINK_METADATA_ENDPOINT =
  '/apis/console.api.content-widgets.xhhao.com/v1alpha1/link-metadata'

function limitText(value: string, maxLength: number) {
  const normalized = value.replace(/\s+/g, ' ').trim()
  return normalized.length <= maxLength ? normalized : `${normalized.slice(0, maxLength - 1)}…`
}

function firstNonBlank(...values: Array<string | null | undefined>) {
  for (const value of values) {
    const trimmed = value?.trim()
    if (trimmed) return trimmed
  }
  return ''
}

function resolveSameSiteUrl(rawUrl: string): { fetchUrl: string; storedUrl: string } | null {
  if (typeof window === 'undefined' || !window.location?.origin || window.location.origin === 'null') {
    return null
  }

  const trimmed = rawUrl.trim()
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    try {
      const parsed = new URL(trimmed, window.location.origin)
      if (parsed.origin !== window.location.origin) return null
      return { fetchUrl: parsed.toString(), storedUrl: trimmed }
    } catch {
      return null
    }
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed)
      if (parsed.origin === window.location.origin) {
        return { fetchUrl: parsed.toString(), storedUrl: trimmed }
      }
    } catch {
      return null
    }
  }

  return null
}

function normalizeAssetUrl(raw: string | null | undefined, pageUrl: string): string {
  const trimmed = raw?.trim() || ''
  if (!trimmed) return ''
  try {
    const page = new URL(pageUrl)
    const resolved = new URL(trimmed, page)
    if (!['http:', 'https:'].includes(resolved.protocol)) return ''
    if (resolved.origin === page.origin) {
      return `${resolved.pathname}${resolved.search}${resolved.hash}`
    }
    return resolved.toString()
  } catch {
    return ''
  }
}

export function parseSameSiteMetadataHtml(
  html: string,
  pageUrl: string,
  storedUrl: string,
): LinkMetadata {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const parsedPage = new URL(pageUrl)
  const host = parsedPage.hostname.replace(/^www\./i, '')

  const metaContent = (selector: string) =>
    doc.querySelector(selector)?.getAttribute('content')?.trim() || ''

  const siteName = firstNonBlank(metaContent('meta[property="og:site_name"]'), host)
  const title = firstNonBlank(
    metaContent('meta[property="og:title"]'),
    metaContent('meta[name="twitter:title"]'),
    doc.querySelector('article h1, main h1, h1')?.textContent,
    doc.title,
    siteName,
  )
  const description = firstNonBlank(
    metaContent('meta[property="og:description"]'),
    metaContent('meta[name="description"]'),
    metaContent('meta[name="twitter:description"]'),
    doc.querySelector('article p, main p')?.textContent,
  )

  const iconHref =
    Array.from(doc.querySelectorAll('link[rel]'))
      .find((el) => (el.getAttribute('rel') || '').toLowerCase().includes('icon'))
      ?.getAttribute('href') || '/favicon.ico'
  const iconUrl = normalizeAssetUrl(iconHref, pageUrl)

  const rawImage = firstNonBlank(
    metaContent('meta[property="og:image"]'),
    metaContent('meta[name="twitter:image"]'),
    doc.querySelector('article img[src], main img[src]')?.getAttribute('src'),
  )
  const imageUrl = normalizeAssetUrl(rawImage, pageUrl)

  return {
    url: storedUrl,
    host,
    platform: 'website',
    siteName: limitText(siteName, 80),
    title: limitText(title, 160),
    description: limitText(description, 320),
    iconUrl,
    imageUrl,
    source: 'page',
  }
}

async function readSameSiteMetadata(
  target: { fetchUrl: string; storedUrl: string },
  signal?: AbortSignal,
): Promise<LinkMetadata> {
  const response = await fetch(target.fetchUrl, {
    credentials: 'same-origin',
    headers: { Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1' },
    signal,
  })

  if (!response.ok) {
    throw new Error(`站内页面返回 HTTP ${response.status}。`)
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase()
  if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
    throw new Error('目标站内地址不是可读取的网页。')
  }

  const html = await response.text()
  return parseSameSiteMetadataHtml(html, response.url || target.fetchUrl, target.storedUrl)
}

export async function readLinkMetadata(url: string, signal?: AbortSignal): Promise<LinkMetadata> {
  const sameSite = resolveSameSiteUrl(url)
  if (sameSite) {
    return readSameSiteMetadata(sameSite, signal)
  }

  const response = await fetch(`${LINK_METADATA_ENDPOINT}?url=${encodeURIComponent(url)}`, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    signal,
  })

  const contentType = response.headers.get('content-type') || ''
  if (!response.ok || !contentType.toLowerCase().includes('application/json')) {
    const payload = (await response.json().catch(() => undefined)) as
      | { message?: string }
      | undefined
    throw new Error(
      payload?.message
      || (response.status === 200 ? '请先登录 Halo 管理后台。' : `读取失败（HTTP ${response.status}）`),
    )
  }

  return response.json() as Promise<LinkMetadata>
}
