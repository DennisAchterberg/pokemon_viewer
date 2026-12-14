import { useRef } from 'react'
import { SPRITE_SETS, type SpriteSetId } from '../domain/sprites.ts'
import { useSettings } from '../settings/context.ts'
import { THEMES, type ThemeId } from '../settings/settings.ts'

/** Gear button plus a native <dialog>, which handles focus and the Escape key itself. */
export function SettingsDialog() {
  const dialog = useRef<HTMLDialogElement>(null)
  const { settings, updateSettings } = useSettings()

  return (
    <>
      <button
        type="button"
        className="button"
        aria-label="Settings"
        onClick={() => dialog.current?.showModal()}
      >
        ⚙
      </button>
      <dialog ref={dialog} className="settings" aria-label="Settings">
        <h2>Settings</h2>
        <label>
          Theme
          <select
            className="field"
            value={settings.theme}
            onChange={(event) => updateSettings({ theme: event.target.value as ThemeId })}
          >
            {Object.entries(THEMES).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sprites
          <select
            className="field"
            value={settings.spriteSet}
            onChange={(event) =>
              updateSettings({ spriteSet: event.target.value as SpriteSetId })
            }
          >
            {Object.entries(SPRITE_SETS).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p>Pokémon missing from a set are shown with Gen 3 or newer sprites.</p>
        <form method="dialog">
          <button className="button">Close</button>
        </form>
      </dialog>
    </>
  )
}
