// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest'
import {
  loadContentWidgetFavorites,
  parseContentWidgetFavorites,
  saveContentWidgetFavorites,
  toggleContentWidgetFavorite,
} from '../content-widget-favorites'

function ensureLocalStorage() {
  if (typeof window.localStorage?.clear === 'function') {
    return
  }

  const store = new Map<string, string>()
  const storage: Storage = {
    get length() {
      return store.size
    },
    clear() {
      store.clear()
    },
    getItem(key: string) {
      return store.get(key) ?? null
    },
    key(index: number) {
      return [...store.keys()][index] ?? null
    },
    removeItem(key: string) {
      store.delete(key)
    },
    setItem(key: string, value: string) {
      store.set(key, String(value))
    },
  }

  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: storage,
  })
}

describe('content widget favorites', () => {
  beforeEach(() => {
    ensureLocalStorage()
    window.localStorage.clear()
  })

  it('safely parses and normalizes stored component ids', () => {
    expect(parseContentWidgetFavorites('not-json')).toEqual([])
    expect(parseContentWidgetFavorites('["button", "button", 1, "admonition"]')).toEqual([
      'button',
      'admonition',
    ])
  })

  it('persists favorites without duplicating ids', () => {
    saveContentWidgetFavorites(['button', 'button', 'link-card'])
    expect(loadContentWidgetFavorites()).toEqual(['button', 'link-card'])
  })

  it('toggles an id without changing the rest of the collection', () => {
    expect(toggleContentWidgetFavorite(['button'], 'link-card')).toEqual(['button', 'link-card'])
    expect(toggleContentWidgetFavorite(['button', 'link-card'], 'button')).toEqual(['link-card'])
  })
})
