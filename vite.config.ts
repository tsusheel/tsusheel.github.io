import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'dev-cdn-preload-proxy',
      apply: 'serve',
      transformIndexHtml(html) {
        return html.replace(
          'https://cdn.tsusheel.com/data/portfolio.json',
          '/cdn-proxy/data/portfolio.json'
        )
      },
    },
  ],
  // Only for development
  server: {
    host: true,
    allowedHosts: true,
    proxy: {
      '/cdn-proxy': {
        target: 'https://cdn.tsusheel.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/cdn-proxy/, ''),
      },
    },
  },
  base: '/'
})
