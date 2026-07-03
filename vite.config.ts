import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: '이겨내야지 — 나의 건강 증상 일지',
        short_name: '이겨내야지',
        description: '증상·약물·수면·환경·식사를 하루 30초 안에 기록하는 건강 증상 일지',
        lang: 'ko',
        start_url: '/',
        display: 'standalone',
        background_color: '#FBF6EF',
        theme_color: '#C77B4E',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        // 조회 데이터만 캐시. 입력(쓰기)은 온라인 필수 — PRD §6 오프라인 요건
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'document',
            handler: 'NetworkFirst',
            options: { cacheName: 'app-shell' },
          },
        ],
      },
    }),
  ],
})
