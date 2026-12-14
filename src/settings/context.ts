import { createContext, useContext } from 'react'
import { DEFAULT_SETTINGS, type Settings } from './settings.ts'

export interface SettingsContextValue {
  settings: Settings
  updateSettings: (changes: Partial<Settings>) => void
}

export const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  updateSettings: () => {},
})

/** Current settings and the function to change them. */
export const useSettings = () => useContext(SettingsContext)
