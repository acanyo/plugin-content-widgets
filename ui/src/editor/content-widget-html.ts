import type { ContentWidgetDefinition, ContentWidgetNodeAttrs } from './content-widget-types'

const SAFE_TAG_NAME = /^[a-z][a-z0-9-]*$/i
const SAFE_ATTR_NAME = /^[a-z_:][a-z0-9_.:-]*$/i
const FORBIDDEN_PREVIEW_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'form',
  'link',
  'meta',
  'base',
])
const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'formaction', 'action'])
const DANGEROUS_URL_PROTOCOL = /^(?:javascript|vbscript|data:text\/html)/i

export function definitionToNodeAttrs(definition: ContentWidgetDefinition): ContentWidgetNodeAttrs {
  return {
    tagName: definition.tagName,
    attributes: { ...definition.attributes },
    innerHTML: definition.innerHTML || '',
    title: definition.title,
  }
}

export function elementToNodeAttrs(element: HTMLElement): ContentWidgetNodeAttrs {
  const attributes: Record<string, string> = {}

  for (const attr of Array.from(element.attributes)) {
    attributes[attr.name] = attr.value
  }

  return {
    tagName: element.tagName.toLowerCase(),
    attributes,
    innerHTML: element.innerHTML,
  }
}

export function createWidgetElement(attrs: ContentWidgetNodeAttrs): HTMLElement {
  const rawTagName = (attrs.tagName || '').trim().toLowerCase()
  const tagName = SAFE_TAG_NAME.test(rawTagName) ? rawTagName : 'xhhao-com-alert'
  const element = document.createElement(tagName)

  for (const [name, value] of Object.entries(attrs.attributes || {})) {
    if (value !== undefined && value !== null && SAFE_ATTR_NAME.test(name)) {
      element.setAttribute(name, String(value))
    }
  }

  element.innerHTML = attrs.innerHTML || ''
  return element
}

export function createWidgetHTML(attrs: ContentWidgetNodeAttrs): string {
  const wrapper = document.createElement('div')
  wrapper.append(createWidgetElement(attrs))
  return wrapper.innerHTML
}

function stripControlAndWhitespace(value: string) {
  let result = ''
  for (let index = 0; index < value.length; index += 1) {
    if (value.charCodeAt(index) > 0x20) {
      result += value[index]
    }
  }
  return result
}

function sanitizePreviewSubtree(root: ParentNode) {
  for (const element of Array.from(root.querySelectorAll('*'))) {
    const tag = element.tagName.toLowerCase()
    if (FORBIDDEN_PREVIEW_TAGS.has(tag)) {
      element.remove()
      continue
    }

    for (const attr of Array.from(element.attributes)) {
      const name = attr.name.toLowerCase()
      if (name.startsWith('on')) {
        element.removeAttribute(attr.name)
        continue
      }

      if (URL_ATTRS.has(name)) {
        const normalized = stripControlAndWhitespace(attr.value)
        if (DANGEROUS_URL_PROTOCOL.test(normalized)) {
          element.removeAttribute(attr.name)
        }
      }
    }
  }
}

export function createSanitizedPreviewFragment(attrs: ContentWidgetNodeAttrs): DocumentFragment {
  const doc = new DOMParser().parseFromString(createWidgetHTML(attrs), 'text/html')
  sanitizePreviewSubtree(doc.body)

  const fragment = document.createDocumentFragment()
  while (doc.body.firstChild) {
    fragment.append(doc.body.firstChild)
  }
  return fragment
}
