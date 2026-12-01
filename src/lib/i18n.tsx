'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Lang, Messages, HeroSlide, HeroData } from './types'

import uz from '../../messages/uz.json'
import ru from '../../messages/ru.json'
import en from '../../messages/en.json'
import heroDataAll from '../../data/hero-slides.json'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'
const staticMsgs: Record<Lang, Messages> = { uz, ru, en }
const heroData = heroDataAll as HeroData

interface LangContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: string) => string
  heroSlides: HeroSlide[]
}

const LangContext = createContext<LangContextValue>({
  lang: 'uz',
  setLang: () => {},
  t: (k) => (uz as Messages)[k] ?? k,
  heroSlides: heroData.uz,
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('uz')
  const [apiMsgs, setApiMsgs] = useState<Record<Lang, Messages>>({ uz: {}, ru: {}, en: {} })

  useEffect(() => {
    try {
      const saved = localStorage.getItem('rt-lang')
      if (saved === 'ru' || saved === 'en' || saved === 'uz') {
        setLangState(saved)
        document.documentElement.lang = saved
      }
    } catch {}
  }, [])

  useEffect(() => {
    Promise.all(
      (['uz', 'ru', 'en'] as Lang[]).map(l =>
        fetch(`${API_URL}/translations/${l}`)
          .then(r => r.ok ? r.json() : {})
          .catch(() => ({}))
          .then(data => [l, data] as [Lang, Messages])
      )
    ).then(results => {
      const merged: Record<Lang, Messages> = { uz: {}, ru: {}, en: {} }
      for (const [l, data] of results) {
        if (data && Object.keys(data).length > 0) merged[l] = data
      }
      setApiMsgs(merged)
    })
  }, [])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try {
      localStorage.setItem('rt-lang', l)
    } catch {}
    document.documentElement.lang = l
  }, [])

  const t = useCallback(
    (key: string): string => {
      return apiMsgs[lang]?.[key] ?? staticMsgs[lang]?.[key] ?? apiMsgs.uz?.[key] ?? staticMsgs.uz[key] ?? key
    },
    [lang, apiMsgs],
  )

  const heroSlides = heroData[lang] ?? heroData.uz

  return (
    <LangContext.Provider value={{ lang, setLang, t, heroSlides }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
