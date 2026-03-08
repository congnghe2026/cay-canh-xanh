import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gasUrl = env.VITE_APP_GAS_URL || ''
  const proxyTarget = gasUrl ? new URL(gasUrl) : null

  return {
    plugins: [react()],
    server: proxyTarget
      ? {
          proxy: {
            '/api': {
              target: proxyTarget.origin,
              changeOrigin: true,
              rewrite: () => proxyTarget.pathname,
            },
          },
        }
      : undefined,
  }
})
