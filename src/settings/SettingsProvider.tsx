import { useLayoutEffect, useState, type ReactNode } from 'react'
import { SettingsContext } from './context.ts'
import { loadSettings, saveSettings, THEMES, type Settings } from './settings.ts'

/** Makes the settings available to all components (React "context") and stores them. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(loadSettings)

  // A layout effect runs before the browser paints, so the theme does not flash.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEMES[settings.theme].browserColor)
  }, [settings.theme])

  const updateSettings = (changes: Partial<Settings>) => {
    const next = { ...settings, ...changes }
    setSettings(next)
    saveSettings(next)
  }

  return <SettingsContext value={{ settings, updateSettings }}>{children}</SettingsContext>
}
