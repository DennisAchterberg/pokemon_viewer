import type { ReactNode } from 'react'
import { SettingsDialog } from './SettingsDialog.tsx'

/** The CSS-drawn Pokédex casing around the two screens. */
export function DeviceShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <header className="shell__top">
        <span className="lens" aria-hidden="true" />
        <span className="led led--red" aria-hidden="true" />
        <span className="led led--yellow" aria-hidden="true" />
        <span className="led led--green" aria-hidden="true" />
        <h1 className="shell__title">Pokédex</h1>
        <SettingsDialog />
      </header>
      <main className="shell__body">{children}</main>
    </div>
  )
}
