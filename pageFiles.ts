import { createServer } from 'vite'
import type { Plugin } from 'vite'

type Renderer = { renderFiles: (template: string) => { fileName: string; source: string }[] }

/** Writes an HTML file for every page, with that page's own metadata, and the sitemap. */
export function pageFiles(): Plugin {
  return {
    name: 'page-files',
    apply: 'build',
    enforce: 'post',
    async generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') throw new Error('The build has no index.html')
      // The metadata comes from the posts and project data, so load it the way the app does.
      const server = await createServer({
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: 'custom',
        optimizeDeps: { noDiscovery: true },
        logLevel: 'error',
      })
      try {
        const { renderFiles } = (await server.ssrLoadModule('/src/content/metadata.ts')) as Renderer
        for (const { fileName, source } of renderFiles(String(index.source))) {
          if (fileName === 'index.html') index.source = source
          else this.emitFile({ type: 'asset', fileName, source })
        }
      } finally {
        await server.close()
      }
    },
  }
}
