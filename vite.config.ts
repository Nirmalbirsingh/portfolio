import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Vite's default CSS target (Safari 16.4+) rewrites `max-width: 720px`
    // as `width <= 720px`, which older iPhones (iOS 15 and early iOS 16)
    // don't understand, so they would get the desktop layout. An older CSS
    // target keeps the classic form that every phone understands.
    cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari14', 'ios14'],
  },
})
