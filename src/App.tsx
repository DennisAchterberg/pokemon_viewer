import { PokedexPage } from './pages/PokedexPage.tsx'
import { SettingsProvider } from './settings/SettingsProvider.tsx'

export function App() {
  return (
    <SettingsProvider>
      <PokedexPage />
    </SettingsProvider>
  )
}
