import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pkg from './package.json' with { type: 'json' }

const { homepage } = pkg

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? new URL(homepage).pathname : '/',
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5180 },
  preview: { host: '127.0.0.1', port: 4180 },
}))
