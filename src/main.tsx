import '@fontsource/press-start-2p/latin-400.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { App } from './App.tsx'
import { createQueryClient } from './queryClient.ts'
import './styles/tokens.css'
import './styles/global.css'

const queryClient = createQueryClient()

// On the very first visit the service worker takes over only after the first
// requests are done. Fetch again so those responses end up in the offline cache.
if ('serviceWorker' in navigator && !navigator.serviceWorker.controller) {
  navigator.serviceWorker.addEventListener(
    'controllerchange',
    () => void queryClient.invalidateQueries(),
    { once: true },
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* HashRouter keeps the route after "#", so static hosts need no rewrite rules. */}
      <HashRouter>
        <App />
      </HashRouter>
    </QueryClientProvider>
  </StrictMode>,
)
