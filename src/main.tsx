import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import './theme.css'
import App from './App.tsx'
import { inject } from '@vercel/analytics'

// Cookie-free page-view analytics (enable "Web Analytics" for the project in Vercel).
inject()

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// In production the HTML is pre-rendered at build time, so we hydrate it.
// In dev the root is empty, so we render from scratch.
if (root.hasChildNodes()) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
