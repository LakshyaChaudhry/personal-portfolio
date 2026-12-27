// vite.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mdx from '@mdx-js/rollup'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import remarkGfm from 'remark-gfm'
import { pageFiles } from './pageFiles'

export default defineConfig({
  plugins: [
    mdx({
      remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter],
    }),
    react(),
    tailwindcss(),
    pageFiles(),
  ],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  server: {
    hmr: {
      overlay: false
    }
  },
  test: {
    environment: 'node',
  },
})