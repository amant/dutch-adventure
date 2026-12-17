import { parallelPractice } from './app/data/parallelPractice';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: false,
  ignore: ['**/__tests__/**'],
  nitro: {
    prerender: { routes: parallelPractice.map(chapter => '/chapter/' + chapter.slug) },
  },
  devtools: { enabled: true },
  css: [
    '~/assets/scss/main.scss',
  ],
  compatibilityDate: '2025-07-15',
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/assets/scss/_variables.scss" as *; @use "~/assets/scss/_mixins.scss" as *;',
        },
      },
    },
  },
});
