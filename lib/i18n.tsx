'use client'

import { useEffect, useSyncExternalStore, type ReactNode } from 'react'

export type Lang = 'en' | 'bn'

const STORAGE_KEY = 'bsa-lang'
const listeners = new Set<() => void>()

function subscribe(callback: () => void) {
  listeners.add(callback)
  window.addEventListener('storage', callback)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', callback)
  }
}

function getSnapshot(): Lang {
  return window.localStorage.getItem(STORAGE_KEY) === 'bn' ? 'bn' : 'en'
}

function getServerSnapshot(): Lang {
  return 'en'
}

export function setLang(lang: Lang) {
  window.localStorage.setItem(STORAGE_KEY, lang)
  listeners.forEach((listener) => listener())
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function HtmlLangSync() {
  const lang = useLang()
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return null
}

export function T({ en, bn }: { en: ReactNode; bn: ReactNode }) {
  const lang = useLang()
  return <>{lang === 'bn' ? bn : en}</>
}
